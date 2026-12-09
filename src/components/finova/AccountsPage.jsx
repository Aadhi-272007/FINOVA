import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Pencil, Star, Ban, Wallet } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useAsync } from "@/lib/useAsync";
import { fetchAccounts, fetchTransactions } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { transactionsForAccount } from "@/lib/analytics";
import { setDefaultAccount, closeAccount } from "@/lib/ledgerFns";
import { Panel } from "./Panel";
import { EmptyState } from "./EmptyState";
import { MoneyDialog } from "./MoneyDialog";
import { AccountDialog } from "./AccountDialog";
import { AccountDetailDialog } from "./AccountDetailDialog";

export function AccountsPage() {
  const accounts = useAsync(() => fetchAccounts(), []);
  const transactions = useAsync(() => fetchTransactions(500), []);
  const [money, setMoney] = useState(null);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState(null);
  const [confirmClose, setConfirmClose] = useState(null);

  const accs = accounts.data || [];
  const txns = transactions.data || [];
  const openAccs = accs.filter((a) => a.status !== "Closed");

  const refreshAll = () => { accounts.refetch(); transactions.refetch(); };
  const handleSetDefault = async (a) => {
    try { await setDefaultAccount({ data: { id: a.id } }); toast.success("Default account updated"); accounts.refetch(); }
    catch (e) { toast.error(e.message); }
  };
  const handleClose = async () => {
    const a = confirmClose;
    try { await closeAccount({ data: { id: a.id } }); toast.success("Account closed"); setConfirmClose(null); refreshAll(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{openAccs.length} active account{openAccs.length === 1 ? "" : "s"}</p>
        <Button onClick={() => setCreating(true)} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />New Account</Button>
      </div>

      {accounts.loading && !accs.length ? (
        <Panel><EmptyState icon={Wallet} title="Loading accounts…" /></Panel>
      ) : openAccs.length === 0 && !accs.length ? (
        <Panel><EmptyState icon={Wallet} title="No accounts yet" description="Create your first account to start tracking balances." action={<Button onClick={() => setCreating(true)} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />New Account</Button>} /></Panel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {accs.map((a) => {
            const recent = transactionsForAccount(txns, a.id).slice(0, 3);
            const closed = a.status === "Closed";
            return (
              <Panel key={a.id} className="flex flex-col">
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{a.name}</h3>
                      {a.is_default && <Star className="h-3.5 w-3.5 text-primary fill-primary" />}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-muted-foreground">{a.type}</Badge>
                      {closed && <Badge variant="outline" className="text-muted-foreground">Closed</Badge>}
                    </div>
                  </div>
                  <p className="text-xl font-semibold">{formatCurrency(a.balance_cents, a.currency)}</p>
                </div>
                {a.identifier && <p className="text-xs text-muted-foreground mt-2">{a.identifier}</p>}
                <div className="mt-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5">Recent activity</p>
                  {recent.length === 0 ? <p className="text-xs text-muted-foreground">No transactions yet</p> : (
                    <ul className="space-y-1.5">
                      {recent.map((t) => {
                        const credit = t.type === "Income" || t.type === "Deposit" || t.related_account_id === a.id && t.type === "Transfer";
                        return (
                          <li key={t.id} className="flex items-center justify-between text-xs">
                            <span className="truncate pr-2">{t.description}</span>
                            <span className={credit ? "text-primary" : "text-danger"}>{credit ? "+" : "−"}{formatCurrency(Math.abs(t.amount_cents), a.currency)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-border/60">
                  <Button size="sm" variant="outline" onClick={() => setMoney({ type: "deposit", accountId: a.id })}><ArrowDownLeft className="h-3.5 w-3.5 mr-1" />Deposit</Button>
                  <Button size="sm" variant="outline" onClick={() => setMoney({ type: "withdraw", accountId: a.id })}><ArrowUpRight className="h-3.5 w-3.5 mr-1" />Withdraw</Button>
                  <Button size="sm" variant="outline" onClick={() => setMoney({ type: "transfer", accountId: a.id })}><ArrowLeftRight className="h-3.5 w-3.5 mr-1" />Transfer</Button>
                  <Button size="sm" variant="ghost" onClick={() => setDetail(a)}>Details</Button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <Button size="sm" variant="ghost" onClick={() => setEditing(a)}><Pencil className="h-3.5 w-3.5 mr-1" />Edit</Button>
                  {!a.is_default && !closed && <Button size="sm" variant="ghost" onClick={() => handleSetDefault(a)}><Star className="h-3.5 w-3.5 mr-1" />Set default</Button>}
                  {!closed && <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmClose(a)}><Ban className="h-3.5 w-3.5 mr-1" />Close</Button>}
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      {money && <MoneyDialog open={!!money} onClose={() => setMoney(null)} type={money.type} accounts={accs} presetAccountId={money.accountId} onDone={refreshAll} />}
      <AccountDialog open={creating} onClose={() => setCreating(false)} onDone={refreshAll} />
      <AccountDialog open={!!editing} account={editing} onClose={() => setEditing(null)} onDone={refreshAll} />
      <AccountDetailDialog open={!!detail} onClose={() => setDetail(null)} account={detail} />

      <AlertDialog open={!!confirmClose} onOpenChange={(o) => !o && setConfirmClose(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Close {confirmClose?.name}?</AlertDialogTitle>
            <AlertDialogDescription>The account must have a zero balance. This cannot be undone from the app.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleClose} className="bg-destructive text-destructive-foreground">Close account</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}