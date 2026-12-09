import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const USER_ID = "local-user";

async function getDb() {
  const module = await import("./server/db.js");
  return module.default;
}

export function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

// Server-side database readers
const fetchAccountsServer = createServerFn({ method: "GET" })
  .handler(async () => {
    const db = await getDb();
    return db.prepare(`
      SELECT * FROM accounts
      WHERE user_id = ?
      ORDER BY is_default DESC, rowid DESC
    `).all(USER_ID);
  });

const fetchTransactionsServer = createServerFn({ method: "GET" })
  .validator(z.number().int().positive().max(5000))
  .handler(async ({ data: limit }) => {
    const db = await getDb();
    return db.prepare(`
      SELECT * FROM transactions
      WHERE user_id = ?
      ORDER BY date DESC, rowid DESC
      LIMIT ?
    `).all(USER_ID, limit);
  });

const fetchBudgetsServer = createServerFn({ method: "GET" })
  .validator(z.string().optional())
  .handler(async ({ data: month }) => {
    const db = await getDb();

    if (month) {
      return db.prepare(`
        SELECT * FROM budgets
        WHERE user_id = ? AND month = ?
        ORDER BY rowid DESC
      `).all(USER_ID, month);
    }

    return db.prepare(`
      SELECT * FROM budgets
      WHERE user_id = ?
      ORDER BY rowid DESC
    `).all(USER_ID);
  });

const fetchGoalsServer = createServerFn({ method: "GET" })
  .handler(async () => {
    const db = await getDb();
    return db.prepare(`
      SELECT * FROM goals
      WHERE user_id = ?
      ORDER BY rowid DESC
    `).all(USER_ID);
  });

const fetchContributionsServer = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: goalId }) => {
    const db = await getDb();
    return db.prepare(`
      SELECT * FROM goal_contributions
      WHERE user_id = ? AND goal_id = ?
      ORDER BY date DESC
    `).all(USER_ID, goalId);
  });

const fetchActivitiesServer = createServerFn({ method: "GET" })
  .validator(z.number().int().positive().max(5000))
  .handler(async ({ data: limit }) => {
    const db = await getDb();
    return db.prepare(`
      SELECT * FROM activities
      WHERE user_id = ?
      ORDER BY date DESC, rowid DESC
      LIMIT ?
    `).all(USER_ID, limit);
  });

const fetchLedgerServer = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: accountId }) => {
    const db = await getDb();
    return db.prepare(`
      SELECT * FROM ledger_entries
      WHERE user_id = ? AND account_id = ?
      ORDER BY date DESC, rowid DESC
      LIMIT 100
    `).all(USER_ID, accountId);
  });

// Keep the existing frontend function signatures unchanged.
export async function fetchAccounts() {
  return fetchAccountsServer();
}

export async function fetchTransactions(limit = 1000) {
  return fetchTransactionsServer({ data: limit });
}

export async function fetchBudgets(month) {
  return fetchBudgetsServer({ data: month });
}

export async function fetchGoals() {
  return fetchGoalsServer();
}

export async function fetchContributions(goalId) {
  return fetchContributionsServer({ data: goalId });
}

export async function fetchActivities(limit = 200) {
  return fetchActivitiesServer({ data: limit });
}

export async function fetchLedger(accountId) {
  return fetchLedgerServer({ data: accountId });
}
