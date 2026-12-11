import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight, ArrowUpRight, ArrowDownLeft, Plus, Wallet, PiggyBank, Target } from "lucide-react";
import { formatCurrency, formatPercent, formatDate } from "@/lib/format";
import { EmptyState } from "./EmptyState";

const txIcon = { Income: Plus, Expense: ArrowUpRight, Deposit: ArrowDownLeft, Withdrawal: ArrowUpRight, Transfer: ArrowLeftRight };
const txTone = { Income: "text-primary", Deposit: "text-primary", Expense: "text-danger", Withdrawal: "text-danger", Transfer: "text-muted-foreground" };
const txCredit = { Income: true, Deposit: true };

export function AccountOverviewList({ accounts, onTransfer }) {
  if (!accounts?.length) {
    return <EmptyState icon={Wallet} title="No accounts yet" description="Create your first account to start tracking balances." />;
  }
  return (
    <ul className="space-y-2">
      {accounts.map((a) => (
        <li key={a.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/40 px-3 py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium truncate">{a.name}</p>
              {a.is_default && <span className="text-[0.6rem] uppercase tracking-wide text-primary">Default</span>}
            </div>
            <p className="text-xs text-muted-foreground truncate">{a.type}{a.identifier ? ` · ${a.identifier}` : ""}</p>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold">{formatCurrency(a.balance_cents, a.currency)}</p>
            <button
              onClick={() => onTransfer?.(a)}
              className="h-7 w-7 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40"
              title="Quick transfer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function RecentTransactionsList({ transactions }) {
  if (!transactions?.length) {
    return <EmptyState icon={ArrowLeftRight} title="No transactions yet" description="Add income, expenses or move money between accounts." />;
  }
  return (
    <ul className="divide-y divide-border/60">
      {transactions.map((t) => {
        const Icon = txIcon[t.type] ?? ArrowUpRight;
        const credit = txCredit[t.type];
        return (
          <li key={t.id} className="flex items-center gap-3 py-3">
            <div className="h-9 w-9 rounded-lg bg-muted/50 border border-border flex items-center justify-center shrink-0">
              <Icon className={`h-4 w-4 ${txTone[t.type] ?? "text-muted-foreground"}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{t.description}</p>
              <p className="text-xs text-muted-foreground truncate">{t.category} · {t.account} · {formatDate(t.date)}</p>
            </div>
            <p className={`text-sm font-semibold ${credit ? "text-primary" : "text-danger"}`}>
              {credit ? "+" : "−"}{formatCurrency(Math.abs(t.amount_cents))}
            </p>
          </li>
        );
      })}
    </ul>
  );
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

export function BudgetBars({ budgets }) {
  if (!budgets?.length) {
    return <EmptyState icon={PiggyBank} title="No budgets set" description="Create a monthly budget to track spending limits." />;
  }
  return (
    <div className="space-y-4">
      {budgets.map((b) => {
        const u = b.limit_cents > 0 ? b.spent_cents / b.limit_cents : 0;
        const remaining = b.limit_cents - b.spent_cents;
        return (
          <div key={b.category}>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-medium">{b.category}</span>
              <span className="text-muted-foreground">{formatCurrency(b.spent_cents)} / {formatCurrency(b.limit_cents)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-muted/60 overflow-hidden">
              <div className={`h-full rounded-full ${utilColor(u)}`} style={{ width: `${Math.min(u, 1) * 100}%` }} />
            </div>
            <div className="flex items-center justify-between text-xs mt-1">
              <span className={u >= 0.85 ? "text-danger" : u >= 0.7 ? "text-warning" : "text-muted-foreground"}>
                {alertText(u)} · {formatPercent(u)} used
              </span>
              <span className="text-muted-foreground">{remaining > 0 ? `${formatCurrency(remaining)} left` : `${formatCurrency(-remaining)} over`}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function GoalsProgress({ goals, onContribute }) {
  if (!goals?.length) {
    return <EmptyState icon={Target} title="No goals yet" description="Set a savings goal and track your progress." />;
  }
  return (
    <div className="space-y-4">
      {goals.map((g) => {
        const target = Number(g.target_amount_cents) || 0;
        const saved = Number(g.current_amount_cents) || 0;
        const p = target > 0 ? saved / target : 0;
        const remaining = target - saved;
        return (
          <div key={g.id} className="rounded-xl border border-border/60 bg-background/40 p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{g.name}</p>
              <p className="text-sm font-semibold text-primary">{formatPercent(p)}</p>
            </div>
            <div className="h-2.5 rounded-full bg-muted/60 overflow-hidden mt-2">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(p, 1) * 100}%` }} />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
              <span>{formatCurrency(saved)} of {formatCurrency(target)}</span>
              <span>by {formatDate(g.target_date, { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-muted-foreground">{target <= 0 ? "Target not set" : remaining > 0 ? `${formatCurrency(remaining)} to go` : "Target reached"}</span>
              <Button size="sm" variant="outline" onClick={() => onContribute?.(g)}>Contribute</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export { Link };