import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Plus, Search, ArrowRightLeft, ArrowUpRight, ArrowDownLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useAsync } from "@/lib/useAsync";
import { fetchTransactions, fetchAccounts } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { Panel } from "./Panel";
import { EmptyState } from "./EmptyState";
import { MoneyDialog } from "./MoneyDialog";
import { TransactionDetailDialog } from "./TransactionDetailDialog";

const TYPES = ["Income", "Expense", "Deposit", "Withdrawal", "Transfer"];
const PAGE_SIZE = 10;

export function TransactionsPage() {
  const transactions = useAsync(() => fetchTransactions(1000), []);
  const accounts = useAsync(() => fetchAccounts(), []);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [accountFilter, setAccountFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [page, setPage] = useState(0);
  const [money, setMoney] = useState(null);
  const [detail, setDetail] = useState(null);

  const accs = accounts.data || [];
  const all = transactions.data || [];
  const categories = useMemo(() => Array.from(new Set(all.map((t) => t.category))).sort(), [all]);

  const filtered = useMemo(() => {
    let list = [...all];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((t) => (t.description || "").toLowerCase().includes(q) || (t.reference_id || "").toLowerCase().includes(q));
    }
    if (typeFilter !== "all") list = list.filter((t) => t.type === typeFilter);
    if (accountFilter !== "all") list = list.filter((t) => t.account_id === accountFilter || t.related_account_id === accountFilter);
    if (categoryFilter !== "all") list = list.filter((t) => t.category === categoryFilter);
    if (from) { const d = new Date(from); list = list.filter((t) => new Date(t.date) >= d); }
    if (to) { const d = new Date(to); d.setHours(23, 59, 59); list = list.filter((t) => new Date(t.date) <= d); }
    list.sort((a, b) => sortBy === "amount" ? Math.abs(b.amount_cents) - Math.abs(a.amount_cents) : new Date(b.date) - new Date(a.date));
    return list;
  }, [all, search, typeFilter, accountFilter, categoryFilter, from, to, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const reset = () => setPage(0);
  const refresh = () => { transactions.refetch(); accounts.refetch(); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{filtered.length} transaction{filtered.length === 1 ? "" : "s"}</p>
        <Button onClick={() => setMoney({ type: null })} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />Add Transaction</Button>
      </div>

      <Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search description or ref" value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} />
          </div>
          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); reset(); }}>
            <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All types</SelectItem>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={accountFilter} onValueChange={(v) => { setAccountFilter(v); reset(); }}>
            <SelectTrigger><SelectValue placeholder="Account" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All accounts</SelectItem>{accs.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); reset(); }}>
            <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All categories</SelectItem>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); reset(); }} />
          <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); reset(); }} />
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="date">Sort: Date</SelectItem><SelectItem value="amount">Sort: Amount</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" onClick={() => { setSearch(""); setTypeFilter("all"); setAccountFilter("all"); setCategoryFilter("all"); setFrom(""); setTo(""); setSortBy("date"); reset(); }}>Reset</Button>
        </div>
      </Panel>

      <Panel>
        {transactions.loading && !all.length ? <EmptyState icon={ArrowRightLeft} title="Loading transactions…" /> :
         filtered.length === 0 ? (
          <EmptyState icon={ArrowRightLeft} title="No transactions found" description="Try adjusting filters or add a new transaction." action={<Button onClick={() => setMoney({ type: null })} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />Add Transaction</Button>} />
        ) : (
          <>
            <ul className="divide-y divide-border/60">
              {pageItems.map((t) => {
                const credit = t.type === "Income" || t.type === "Deposit";
                const Icon = t.type === "Transfer" ? ArrowRightLeft : credit ? ArrowDownLeft : ArrowUpRight;
                return (
                  <li key={t.id} className="flex items-center gap-3 py-3 cursor-pointer hover:bg-muted/30 -mx-2 px-2 rounded-lg" onClick={() => setDetail(t)}>
                    <div className="h-9 w-9 rounded-lg bg-muted/50 border border-border flex items-center justify-center shrink-0"><Icon className={`h-4 w-4 ${credit ? "text-primary" : "text-danger"}`} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{t.description}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        <Badge variant="outline" className="text-muted-foreground mr-1.5">{t.type}</Badge>
                        {t.category} · {t.account_name}{t.related_account_name ? ` → ${t.related_account_name}` : ""} · {formatDate(t.date)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-semibold ${credit ? "text-primary" : "text-danger"}`}>{credit ? "+" : "−"}{formatCurrency(Math.abs(t.amount_cents))}</p>
                      <p className="text-[0.65rem] text-muted-foreground">{t.reference_id}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center justify-between pt-3">
              <p className="text-xs text-muted-foreground">Page {safePage + 1} of {totalPages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                <Button size="sm" variant="outline" disabled={safePage >= totalPages - 1} onClick={() => setPage(safePage + 1)}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </>
        )}
      </Panel>

      {money && <MoneyDialog open={!!money} onClose={() => setMoney(null)} type={money.type} accounts={accs} onDone={refresh} />}
      <TransactionDetailDialog open={!!detail} onClose={() => setDetail(null)} transaction={detail} onDone={refresh} />
    </div>
  );
}