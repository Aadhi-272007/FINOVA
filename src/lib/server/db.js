import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";

mkdirSync("data", { recursive: true });

const db = new Database("data/finova.db");
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  identifier TEXT DEFAULT '',
  currency TEXT DEFAULT 'INR',
  balance_cents INTEGER DEFAULT 0,
  status TEXT DEFAULT 'Active',
  is_default INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  description TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  reference_id TEXT,
  date TEXT NOT NULL,
  currency TEXT DEFAULT 'INR'
);
CREATE TABLE IF NOT EXISTS budgets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  category TEXT NOT NULL,
  monthly_limit_cents INTEGER NOT NULL,
  month TEXT NOT NULL,
  notes TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  target_amount_cents INTEGER NOT NULL,
  current_amount_cents INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active'
);
CREATE TABLE IF NOT EXISTS goal_contributions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  goal_id TEXT NOT NULL,
  goal_name TEXT,
  amount_cents INTEGER NOT NULL,
  account_id TEXT,
  account_name TEXT,
  date TEXT NOT NULL,
  reference_id TEXT
);
CREATE TABLE IF NOT EXISTS ledger_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  transaction_id TEXT,
  reference_id TEXT,
  debit_cents INTEGER DEFAULT 0,
  credit_cents INTEGER DEFAULT 0,
  balance_after_cents INTEGER NOT NULL,
  type TEXT,
  description TEXT,
  date TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT,
  title TEXT,
  description TEXT,
  date TEXT NOT NULL,
  category TEXT,
  amount_cents INTEGER DEFAULT 0,
  account_id TEXT,
  reference_id TEXT,
  goal_id TEXT
);
`);

export default db;

// Safe schema upgrades for existing databases
function addColumn(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((item) => item.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

addColumn("transactions", "account_name", "TEXT");
addColumn("transactions", "related_account_id", "TEXT");
addColumn("transactions", "related_account_name", "TEXT");
addColumn("transactions", "goal_id", "TEXT");
addColumn("goals", "target_date", "TEXT");
addColumn("goals", "notes", "TEXT DEFAULT ''");
