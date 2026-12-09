import { useState } from "react";
import { Panel } from "./Panel";
import { StatChip } from "./StatChip";
import { QuickActions } from "./QuickActions";
import { CashFlowArea, IncomeExpenseBar, CategoryDonut } from "./OverviewCharts";
import { AccountOverviewList, RecentTransactionsList, BudgetBars, GoalsProgress } from "./OverviewLists";
import { MoneyDialog } from "./MoneyDialog";
import { GoalContributeDialog } from "./GoalContributeDialog";
import { useAsync } from "@/lib/useAsync";
import { fetchAccounts, fetchTransactions, fetchBudgets, fetchGoals } from "@/lib/api";
import { cashflowSeries, categoryBreakdown, budgetStatus, currentMonthKey, lastNMonths } from "@/lib/analytics";
import { formatCurrency, formatPercent } from "@/lib/format";
import { TrendingUp, Wallet, PiggyBank, Target, PieChart as PieIcon, BarChart3, ArrowRightLeft } from "lucide-react";

export function OverviewPage() {
  const accounts = useAsync(() => fetchAccounts(), []);
  const transactions = useAsync(() => fetchTransactions(1000), []);
  const budgets = useAsync(() => fetchBudgets(currentMonthKey()), []);
  const goals = useAsync(() => fetchGoals(), []);

  const [chartTab, setChartTab] = useState("cashflow");
  const [money, setMoney] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);

  const acc = accounts.data || [];
  const txns = transactions.data || [];
  const bud = budgets.data || [];
  const gls = (goals.data || []).filter((g) => g.status !== "archived");
  const loading = accounts.loading && !acc.length;

  const totalBalance = acc.reduce((s, a) => s + (a.balance_cents || 0), 0);
  const months = lastNMonths(6);
  const cf = cashflowSeries(txns, months);
  const current = cf[cf.length - 1] || { income: 0, expense: 0, net: 0 };
  const prev = cf[cf.length - 2];
  const monthlyIncome = current.income;
  const monthlyExpense = current.expense;
  const savingsRate = current.income > 0 ? (current.income - current.expense) / current.income : 0;
  const delta = prev ? current.net - prev.net : current.net;
  const deltaPct = prev && prev.net !== 0 ? delta / Math.abs(prev.net) : 0;
  const catSpend = categoryBreakdown(txns, currentMonthKey());
  const budgetStatuses = budgetStatus(bud, txns);
  const recent = txns.slice(0, 6);

  const refreshAll = () => { accounts.refetch(); transactions.refetch(); budgets.refetch(); goals.refetch(); };
  const handleAction = (type) => setMoney({ type });

  if (loading) {
    return <div className="grid place-items-center py-24 text-sm text-muted-foreground">Loading your finances…</div>;
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        <Panel className="xl:col-span-2">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground font-medium">Total Balance</p>
              <p className="mt-1 font-display font-bold tracking-[-0.03em] leading-none" style={{ fontSize: "clamp(2.5rem,4vw,3.5rem)" }}>{formatCurrency(totalBalance)}</p>
              <p className="mt-2 text-sm text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-4 w-4 text-primary" />
                {formatCurrency(current.net)} this month{prev ? ` · ${delta >= 0 ? "+" : ""}${formatPercent(Math.abs(deltaPct))} vs last month` : ""}
              </p>
            </div>
            <QuickActions onAction={handleAction} />
          </div>
          <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatChip label="Monthly Income" value={formatCurrency(monthlyIncome)} sub={`${formatPercent(savingsRate)} saved`} trend={1} />
            <StatChip label="Monthly Expenses" value={formatCurrency(monthlyExpense)} sub="this month" trend={-1} />
            <StatChip label="Savings Rate" value={formatPercent(savingsRate)} sub="of income" trend={1} />
            <StatChip label="Net This Month" value={formatCurrency(current.net)} sub="cash flow" trend={current.net >= 0 ? 1 : -1} />
          </div>
        </Panel>

        <Panel title="Account Overview" icon={Wallet} desc="Your funded accounts">
          <AccountOverviewList accounts={acc} onTransfer={() => setMoney({ type: "transfer" })} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        <Panel className="xl:col-span-2" title="Cash Flow" icon={BarChart3} desc="Income and expenses over time" action={<ChartTabs tab={chartTab} setTab={setChartTab} />}>
          {chartTab === "cashflow" ? <CashFlowArea data={cf} /> : <IncomeExpenseBar data={cf} />}
        </Panel>
        <Panel title="Spending by Category" icon={PieIcon} desc="This month">
          <CategoryDonut data={catSpend} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        <Panel title="Budget Status" icon={PiggyBank} desc="Monthly limits & utilization">
          <BudgetBars budgets={budgetStatuses} />
        </Panel>
        <Panel title="Savings Goals" icon={Target} desc="Progress toward targets">
          <GoalsProgress goals={gls} onContribute={setContributeGoal} />
        </Panel>
      </div>

      <Panel title="Recent Transactions" icon={ArrowRightLeft} desc="Latest ledger activity">
        <RecentTransactionsList transactions={recent} />
      </Panel>

      {money && <MoneyDialog open={!!money} onClose={() => setMoney(null)} type={money.type} accounts={acc} onDone={refreshAll} />}
      {contributeGoal && <GoalContributeDialog open={!!contributeGoal} onClose={() => setContributeGoal(null)} goal={contributeGoal} accounts={acc} onDone={refreshAll} />}
    </div>
  );
}

function ChartTabs({ tab, setTab }) {
  const tabs = [{ k: "cashflow", l: "Cash Flow" }, { k: "incomeexpense", l: "Income vs Expense" }];
  return (
    <div className="flex gap-1 rounded-lg bg-muted/40 p-1">
      {tabs.map((t) => (
        <button key={t.k} onClick={() => setChartTab(t.k)} className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${tab === t.k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t.l}</button>
      ))}
    </div>
  );
}