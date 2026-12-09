import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Plus, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Target, Wallet, PiggyBank, Bell } from "lucide-react";
import { useAsync } from "@/lib/useAsync";
import { fetchActivities } from "@/lib/api";
import { formatCurrency, formatDateTime, relativeTime } from "@/lib/format";
import { Panel } from "./Panel";
import { EmptyState } from "./EmptyState";

const TYPE_META = {
  Income: { icon: Plus, tone: "text-primary" },
  Expense: { icon: ArrowUpRight, tone: "text-danger" },
  Deposit: { icon: ArrowDownLeft, tone: "text-primary" },
  Withdrawal: { icon: ArrowUpRight, tone: "text-danger" },
  Transfer: { icon: ArrowLeftRight, tone: "text-muted-foreground" },
  Goal: { icon: Target, tone: "text-primary" },
  Account: { icon: Wallet, tone: "text-muted-foreground" },
  Budget: { icon: PiggyBank, tone: "text-warning" },
};

export function ActivityPage() {
  const activities = useAsync(() => fetchActivities(300), []);
  const [type, setType] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const all = activities.data || [];
  const types = useMemo(() => Array.from(new Set(all.map((a) => a.type))).filter(Boolean).sort(), [all]);

  const filtered = useMemo(() => {
    let list = [...all];
    if (type !== "all") list = list.filter((a) => a.type === type);
    if (from) { const d = new Date(from); list = list.filter((a) => new Date(a.date) >= d); }
    if (to) { const d = new Date(to); d.setHours(23, 59, 59); list = list.filter((a) => new Date(a.date) <= d); }
    return list;
  }, [all, type, from, to]);

  return (
    <div className="space-y-4">
      <Panel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All activities</SelectItem>{types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </Panel>

      <Panel title="Activity stream" icon={Bell} desc={`${filtered.length} record${filtered.length === 1 ? "" : "s"}`}>
        {activities.loading && !all.length ? <EmptyState icon={Bell} title="Loading activity…" /> :
         filtered.length === 0 ? <EmptyState icon={Bell} title="No activity found" description="Money movements and milestones will appear here." /> : (
          <ul className="divide-y divide-border/60">
            {filtered.map((a) => {
              const meta = TYPE_META[a.type] || { icon: Bell, tone: "text-muted-foreground" };
              const Icon = meta.icon;
              const credit = a.amount_cents > 0;
              return (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  <div className="h-9 w-9 rounded-lg bg-muted/50 border border-border flex items-center justify-center shrink-0"><Icon className={`h-4 w-4 ${meta.tone}`} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{a.title}: <span className="font-normal text-muted-foreground">{a.description}</span></p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(a.date)} · {relativeTime(a.date)}</p>
                  </div>
                  {a.amount_cents ? <p className={`text-sm font-semibold ${credit ? "text-primary" : "text-danger"}`}>{credit ? "+" : "−"}{formatCurrency(Math.abs(a.amount_cents))}</p> : null}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}