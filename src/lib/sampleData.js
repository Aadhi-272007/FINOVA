// Local sample data for the first render of the FINOVA Overview screen.
// Replaced by live database records once the ledger backend is wired in.

export const sampleAccounts = [
  { id: "a1", name: "Main Savings", type: "Savings", identifier: "SB-4821", balance_cents: 18450000, currency: "INR", status: "Active", is_default: true },
  { id: "a2", name: "Everyday Current", type: "Current", identifier: "CA-1190", balance_cents: 3205000, currency: "INR", status: "Active", is_default: false },
  { id: "a3", name: "Cash Wallet", type: "Cash", identifier: "", balance_cents: 185000, currency: "INR", status: "Active", is_default: false },
  { id: "a4", name: "Paytm Wallet", type: "Digital wallet", identifier: "9876543210", balance_cents: 420000, currency: "INR", status: "Active", is_default: false },
];

export const sampleTransactions = [
  { id: "t1", description: "Salary — December", amount_cents: 9500000, category: "Income", account: "Main Savings", type: "Income", date: "2026-12-01", reference_id: "TXN-0001" },
  { id: "t2", description: "Groceries — BigBasket", amount_cents: -42000, category: "Food", account: "Everyday Current", type: "Expense", date: "2026-12-03", reference_id: "TXN-0002" },
  { id: "t3", description: "Uber ride", amount_cents: -3200, category: "Transport", account: "Paytm Wallet", type: "Expense", date: "2026-12-03", reference_id: "TXN-0003" },
  { id: "t4", description: "Transfer to Savings", amount_cents: -500000, category: "Transfer", account: "Everyday Current", type: "Transfer", date: "2026-12-02", reference_id: "TXN-0004" },
  { id: "t5", description: "Netflix subscription", amount_cents: -6490, category: "Entertainment", account: "Everyday Current", type: "Expense", date: "2026-12-02", reference_id: "TXN-0005" },
  { id: "t6", description: "Freelance project", amount_cents: 350000, category: "Income", account: "Main Savings", type: "Income", date: "2026-11-28", reference_id: "TXN-0006" },
  { id: "t7", description: "Electricity bill", amount_cents: -21000, category: "Bills", account: "Everyday Current", type: "Expense", date: "2026-12-04", reference_id: "TXN-0007" },
];

export const sampleCashflow = [
  { label: "Jul", income: 9800000, expense: 6100000, net: 3700000 },
  { label: "Aug", income: 10100000, expense: 7200000, net: 2900000 },
  { label: "Sep", income: 9900000, expense: 6800000, net: 3100000 },
  { label: "Oct", income: 11200000, expense: 7600000, net: 3600000 },
  { label: "Nov", income: 10500000, expense: 8300000, net: 2200000 },
  { label: "Dec", income: 9850000, expense: 5400000, net: 4450000 },
];

export const sampleCategorySpending = [
  { name: "Food", value: 184000 },
  { name: "Shopping", value: 123000 },
  { name: "Transport", value: 68000 },
  { name: "Bills", value: 92000 },
  { name: "Entertainment", value: 42000 },
  { name: "Health", value: 31000 },
];

export const sampleBudgets = [
  { category: "Food", limit_cents: 250000, spent_cents: 184000 },
  { category: "Shopping", limit_cents: 150000, spent_cents: 123000 },
  { category: "Transport", limit_cents: 80000, spent_cents: 68000 },
  { category: "Bills", limit_cents: 100000, spent_cents: 92000 },
  { category: "Entertainment", limit_cents: 60000, spent_cents: 61000 },
];

export const sampleGoals = [
  { id: "g1", name: "Emergency Fund", target_cents: 30000000, saved_cents: 18500000, target_date: "2027-06-30" },
  { id: "g2", name: "New Laptop", target_cents: 15000000, saved_cents: 9200000, target_date: "2027-03-15" },
  { id: "g3", name: "Goa Trip", target_cents: 8000000, saved_cents: 2400000, target_date: "2027-02-10" },
];