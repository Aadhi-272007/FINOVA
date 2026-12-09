export function txMonth(t) {
  return (t?.date || "").slice(0, 7);
}

export function currentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function lastNMonths(n) {
  const arr = [];
  const d = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    arr.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`);
  }
  return arr;
}

export function monthLabel(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short" });
}

export function sumIncome(transactions, month) {
  return transactions.filter((t) => t.type === "Income" && txMonth(t) === month).reduce((s, t) => s + (t.amount_cents || 0), 0);
}

export function sumExpense(transactions, month) {
  return transactions.filter((t) => t.type === "Expense" && txMonth(t) === month).reduce((s, t) => s + Math.abs(t.amount_cents || 0), 0);
}

export function cashflowSeries(transactions, months) {
  return months.map((m) => {
    const income = sumIncome(transactions, m);
    const expense = sumExpense(transactions, m);
    return { label: monthLabel(m), income, expense, net: income - expense };
  });
}

export function categoryBreakdown(transactions, month) {
  const map = {};
  transactions.filter((t) => t.type === "Expense" && txMonth(t) === month).forEach((t) => {
    const c = t.category || "Other";
    map[c] = (map[c] || 0) + Math.abs(t.amount_cents || 0);
  });
  return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function budgetStatus(budgets, transactions) {
  return budgets.map((b) => ({
    ...b,
    spent_cents: transactions
      .filter((t) => t.type === "Expense" && t.category === b.category && txMonth(t) === b.month)
      .reduce((s, t) => s + Math.abs(t.amount_cents || 0), 0),
  }));
}

export function transactionsForAccount(transactions, accountId) {
  return transactions.filter((t) => t.account_id === accountId || t.related_account_id === accountId);
}