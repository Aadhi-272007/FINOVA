
import { useState } from "react";

import { formatCurrency, formatPercent } from "@/lib/format";
import { lastNMonths, monthLabel, sumExpense } from "@/lib/analytics";

import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Plus, PiggyBank, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { useAsync } from "@/lib/useAsync";
import { fetchBudgets, fetchTransactions, currentMonthKey } from "@/lib/api";
import { deleteBudget } from "@/lib/budgetFns";
import { Panel } from "./Panel";
import { EmptyState } from "./EmptyState";
import { BudgetDialog } from "./BudgetDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";


function calcBudgetStatus(budgets, transactions) {
  return budgets.map((budget) => {
    const spent = transactions
      .filter((tx) =>
        tx.type === "expense" &&
        tx.category === budget.category &&
        String(tx.date || "").startsWith(budget.month)
      )
      .reduce((total, tx) => total + Math.abs(Number(tx.amount_cents) || 0), 0);

    return {
      ...budget,
      limit_cents: Number(budget.monthly_limit_cents) || 0,
      spent_cents: spent,
    };
  });
}

function utilColor(u) {
  if (u >= 1) return "bg-danger";
  if (u >= 0.85) return "bg-orange-500";
  if (u >= 0.7) return "bg-warning";
  return "bg-primary";
}
function alertText(u) {
  if (u >= 1) return "Exceeded";
  if (u >= 0.85) return "Near limit";
  if (u >= 0.7) return "Watch";
  return "On track";
}

export function BudgetsPage() {
  const month = currentMonthKey();
  const budgets = useAsync(() => fetchBudgets(month), []);
  const transactions = useAsync(() => fetchTransactions(1000), []);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const bud = budgets.data || [];
  const txns = transactions.data || [];
  const statuses = calcBudgetStatus(bud, txns);
  const alerts = statuses.filter((b) => b.limit_cents > 0 && b.spent_cents / b.limit_cents >= 0.7);

  const lastMonth = lastNMonths(2)[0];
  const comparison = (b) => {
    const thisM = sumExpense(txns, b.month);
    const lastM = sumExpense(txns, lastMonth);
    return { thisM, lastM };
  };

  const refresh = () => { budgets.refetch(); transactions.refetch(); };
  const handleDelete = async () => {
    const b = confirmDelete;
    try { await deleteBudget({ data: b.id }); toast.success("Budget deleted"); setConfirmDelete(null); budgets.refetch(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{monthLabel(month)} · {bud.length} budget{bud.length === 1 ? "" : "s"}</p>
        <Button onClick={() => setCreating(true)} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />New Budget</Button>
      </div>

      {alerts.length > 0 && (
        <Panel title="Budget alerts" icon={AlertTriangle} desc="Categories at or above 70% utilization">
          <ul className="space-y-2">
            {alerts.map((b) => {
              const u = b.limit_cents > 0 ? b.spent_cents / b.limit_cents : 0;
              return (
                <li key={b.id} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${utilColor(u)}`} />{b.category} — {alertText(u)}</span>
                  <span className={u >= 0.85 ? "text-danger" : "text-warning"}>{formatPercent(u)} used · {formatCurrency(b.spent_cents)} / {formatCurrency(b.limit_cents)}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      {budgets.loading && !bud.length ? (
        <Panel><EmptyState icon={PiggyBank} title="Loading budgets…" /></Panel>
      ) : bud.length === 0 ? (
        <Panel><EmptyState icon={PiggyBank} title="No budgets for this month" description="Set monthly limits to track spending by category." action={<Button onClick={() => setCreating(true)} className="glow-emerald"><Plus className="h-4 w-4 mr-1.5" />New Budget</Button>} /></Panel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {statuses.map((b) => {
            const u = b.limit_cents > 0 ? b.spent_cents / b.limit_cents : 0;
            const remaining = b.limit_cents - b.spent_cents;
            const cmp = comparison(b);
            return (
              <Panel key={b.id}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{b.category}</h3>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => setEditing(b)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmDelete(b)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm mt-2 mb-1.5">
                  <span className="text-muted-foreground">{formatCurrency(b.spent_cents)} of {formatCurrency(b.limit_cents)}</span>
                  <span className={u >= 0.85 ? "text-danger" : u >= 0.7 ? "text-warning" : "text-primary"}>{formatPercent(u)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-muted/60 overflow-hidden">
                  <div className={`h-full rounded-full ${utilColor(u)}`} style={{ width: `${Math.min(u, 1) * 100}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs mt-1.5">
                  <span className={u >= 0.85 ? "text-danger" : u >= 0.7 ? "text-warning" : "text-muted-foreground"}>{alertText(u)}</span>
                  <span className="text-muted-foreground">{remaining > 0 ? `${formatCurrency(remaining)} left` : `${formatCurrency(-remaining)} over`}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mt-3 pt-3 border-t border-border/60">
                  <span>This month: {formatCurrency(cmp.thisM)}</span>
                  <span>Last month: {formatCurrency(cmp.lastM)}</span>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      <BudgetDialog open={creating} onClose={() => setCreating(false)} onDone={refresh} />
      <BudgetDialog open={!!editing} budget={editing} onClose={() => setEditing(null)} onDone={refresh} />
      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete budget for {confirmDelete?.category}?</AlertDialogTitle><AlertDialogDescription>Spending for this category will no longer be tracked against a limit.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}