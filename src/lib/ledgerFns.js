import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const USER_ID = "local-user";

function genRef() {
  return "TXN-" + Date.now().toString(36).toUpperCase() + "-" +
    Math.random().toString(36).slice(2, 6).toUpperCase();
}

async function getDb() {
  const module = await import("./server/db.js");
  return module.default;
}

function insertActivity(db, data) {
  db.prepare(`
    INSERT INTO activities
    (id,user_id,type,title,description,date,category,amount_cents,account_id,reference_id,goal_id)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    crypto.randomUUID(), USER_ID, data.type, data.title, data.description,
    data.date, data.category, data.amount_cents || 0,
    data.account_id || null, data.reference_id || null, data.goal_id || null
  );
}

function insertTransaction(db, data) {
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO transactions
    (id,user_id,account_id,description,amount_cents,category,type,reference_id,date,currency,account_name,related_account_id,related_account_name,goal_id)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    id, USER_ID, data.account_id, data.description, data.amount_cents,
    data.category, data.type, data.reference_id, data.date, data.currency,
    data.account_name || null, data.related_account_id || null,
    data.related_account_name || null, data.goal_id || null
  );
  return { id };
}

function insertLedger(db, data) {
  db.prepare(`
    INSERT INTO ledger_entries
    (id,user_id,account_id,transaction_id,reference_id,debit_cents,credit_cents,balance_after_cents,type,description,date)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    crypto.randomUUID(), USER_ID, data.account_id, data.transaction_id,
    data.reference_id, data.debit_cents, data.credit_cents,
    data.balance_after_cents, data.type, data.description, data.date
  );
}

export const recordTransaction = createServerFn({ method: "POST" })
.validator(z.object({
  type: z.enum(["Income", "Expense", "Deposit", "Withdrawal", "Transfer"]),
  account_id: z.string().min(1),
  amount_cents: z.number().int().positive(),
  description: z.string().min(1).max(200),
  category: z.string().min(1),
  date: z.string(),
  related_account_id: z.string().optional(),
}))
.handler(async ({ data }) => {
  const db = await getDb();
  const { type, account_id, amount_cents, description, category, date, related_account_id } = data;
  const isCredit = type === "Income" || type === "Deposit";
  const isDebit = type === "Expense" || type === "Withdrawal";
  const isTransfer = type === "Transfer";
  const txDate = date || new Date().toISOString();

  return db.transaction(() => {
    const account = db.prepare(
      "SELECT * FROM accounts WHERE id=? AND user_id=?"
    ).get(account_id, USER_ID);

    if (!account) throw new Error("Account not found");
    if (account.status === "Closed") throw new Error("This account is closed");

    let destination;
    if (isTransfer) {
      if (!related_account_id) throw new Error("Destination account is required");
      if (related_account_id === account_id) throw new Error("Cannot transfer to the same account");
      destination = db.prepare(
        "SELECT * FROM accounts WHERE id=? AND user_id=?"
      ).get(related_account_id, USER_ID);
      if (!destination) throw new Error("Destination account not found");
      if (destination.status === "Closed") throw new Error("Destination account is closed");
    }

    if ((isDebit || isTransfer) && account.balance_cents < amount_cents) {
      throw new Error("Insufficient funds in " + account.name);
    }

    const reference_id = genRef();
    const newFrom = account.balance_cents - amount_cents;

    if (isTransfer) {
      const newTo = destination.balance_cents + amount_cents;

      const fromTx = insertTransaction(db, {
        description, amount_cents: -amount_cents, category, type, reference_id,
        date: txDate, account_id, account_name: account.name,
        currency: account.currency, related_account_id: destination.id,
        related_account_name: destination.name,
      });

      const toTx = insertTransaction(db, {
        description, amount_cents, category, type, reference_id,
        date: txDate, account_id: destination.id, account_name: destination.name,
        currency: destination.currency, related_account_id: account.id,
        related_account_name: account.name,
      });

      insertLedger(db, {
        account_id, transaction_id: fromTx.id, reference_id,
        debit_cents: amount_cents, credit_cents: 0,
        balance_after_cents: newFrom, type, description, date: txDate,
      });
      insertLedger(db, {
        account_id: destination.id, transaction_id: toTx.id, reference_id,
        debit_cents: 0, credit_cents: amount_cents,
        balance_after_cents: newTo, type, description, date: txDate,
      });

      db.prepare("UPDATE accounts SET balance_cents=? WHERE id=?").run(newFrom, account_id);
      db.prepare("UPDATE accounts SET balance_cents=? WHERE id=?").run(newTo, destination.id);

      insertActivity(db, {
        type: "Transfer", title: "Transfer",
        description: `${description} · ${account.name} → ${destination.name}`,
        date: txDate, category, amount_cents: -amount_cents,
        account_id, reference_id,
      });
      return { reference_id };
    }

    const signedAmount = isCredit ? amount_cents : -amount_cents;
    const newBalance = account.balance_cents + signedAmount;

    const tx = insertTransaction(db, {
      description, amount_cents: signedAmount, category, type,
      reference_id, date: txDate, account_id,
      account_name: account.name, currency: account.currency,
    });

    insertLedger(db, {
      account_id, transaction_id: tx.id, reference_id,
      debit_cents: isDebit ? amount_cents : 0,
      credit_cents: isCredit ? amount_cents : 0,
      balance_after_cents: newBalance, type, description, date: txDate,
    });

    db.prepare("UPDATE accounts SET balance_cents=? WHERE id=?").run(newBalance, account_id);

    insertActivity(db, {
      type, title: type, description: `${description} · ${account.name}`,
      date: txDate, category, amount_cents: signedAmount, account_id, reference_id,
    });

    return { reference_id };
  })();
});

export const createAccount = createServerFn({ method: "POST" })
.validator(z.object({
  name: z.string().min(1).max(80),
  type: z.enum(["Savings", "Current", "Cash", "Digital wallet", "Other"]),
  identifier: z.string().max(60).optional().default(""),
  currency: z.string().min(2).max(4).default("INR"),
  opening_balance_cents: z.number().int().min(0).default(0),
}))
.handler(async ({ data }) => {
  const db = await getDb();
  return db.transaction(() => {
    const { name, type, identifier, currency, opening_balance_cents } = data;
    const count = db.prepare(
      "SELECT COUNT(*) AS count FROM accounts WHERE user_id=?"
    ).get(USER_ID).count;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO accounts
      (id,user_id,name,type,identifier,currency,balance_cents,status,is_default)
      VALUES (?,?,?,?,?,?,?,'Active',?)
    `).run(id, USER_ID, name, type, identifier || "", currency, opening_balance_cents, count === 0 ? 1 : 0);

    if (opening_balance_cents > 0) {
      const ref = genRef();
      const tx = insertTransaction(db, {
        description: "Opening balance", amount_cents: opening_balance_cents,
        category: "Income", type: "Income", reference_id: ref,
        date: now, account_id: id, account_name: name, currency,
      });
      insertLedger(db, {
        account_id: id, transaction_id: tx.id, reference_id: ref,
        debit_cents: 0, credit_cents: opening_balance_cents,
        balance_after_cents: opening_balance_cents,
        type: "Income", description: "Opening balance", date: now,
      });
    }

    insertActivity(db, {
      type: "Account", title: "Account created",
      description: `${name} (${type})`, date: now,
      category: "Account", amount_cents: opening_balance_cents,
      account_id: id, reference_id: genRef(),
    });

    return db.prepare("SELECT * FROM accounts WHERE id=?").get(id);
  })();
});

export const updateAccount = createServerFn({ method: "POST" })
.validator(z.object({
  id: z.string(), name: z.string().min(1).max(80),
  type: z.enum(["Savings", "Current", "Cash", "Digital wallet", "Other"]),
  identifier: z.string().max(60).optional().default(""),
  currency: z.string().min(2).max(4).default("INR"),
}))
.handler(async ({ data }) => {
  const db = await getDb();
  const result = db.prepare(`
    UPDATE accounts SET name=?,type=?,identifier=?,currency=?
    WHERE id=? AND user_id=?
  `).run(data.name, data.type, data.identifier || "", data.currency, data.id, USER_ID);
  if (!result.changes) throw new Error("Account not found");
  return { ok: true };
});

export const setDefaultAccount = createServerFn({ method: "POST" })
.validator(z.object({ id: z.string() }))
.handler(async ({ data }) => {
  const db = await getDb();
  return db.transaction(() => {
    const account = db.prepare("SELECT id FROM accounts WHERE id=? AND user_id=? AND status='Active'").get(data.id, USER_ID);
    if (!account) throw new Error("Active account not found");
    db.prepare("UPDATE accounts SET is_default=0 WHERE user_id=?").run(USER_ID);
    db.prepare("UPDATE accounts SET is_default=1 WHERE id=? AND user_id=?").run(data.id, USER_ID);
    return { ok: true };
  })();
});

export const closeAccount = createServerFn({ method: "POST" })
.validator(z.object({ id: z.string() }))
.handler(async ({ data }) => {
  const db = await getDb();
  return db.transaction(() => {
    const account = db.prepare("SELECT * FROM accounts WHERE id=? AND user_id=?").get(data.id, USER_ID);
    if (!account) throw new Error("Account not found");
    if (account.balance_cents !== 0) throw new Error("Withdraw or transfer the remaining balance before closing");

    db.prepare("UPDATE accounts SET status='Closed',is_default=0 WHERE id=?").run(data.id);

    if (account.is_default) {
      const next = db.prepare("SELECT id FROM accounts WHERE user_id=? AND status='Active' LIMIT 1").get(USER_ID);
      if (next) db.prepare("UPDATE accounts SET is_default=1 WHERE id=?").run(next.id);
    }

    insertActivity(db, {
      type: "Account", title: "Account closed", description: account.name,
      date: new Date().toISOString(), category: "Account",
      amount_cents: 0, account_id: data.id, reference_id: genRef(),
    });
    return { ok: true };
  })();
});

export const contributeToGoal = createServerFn({ method: "POST" })
.validator(z.object({
  goal_id: z.string(), account_id: z.string(),
  amount_cents: z.number().int().positive(), date: z.string().optional(),
}))
.handler(async ({ data }) => {
  const db = await getDb();
  return db.transaction(() => {
    const { goal_id, account_id, amount_cents } = data;
    const goal = db.prepare("SELECT * FROM goals WHERE id=? AND user_id=?").get(goal_id, USER_ID);
    if (!goal) throw new Error("Goal not found");
    if (goal.status !== "active") throw new Error("Goal is not active");

    const account = db.prepare("SELECT * FROM accounts WHERE id=? AND user_id=?").get(account_id, USER_ID);
    if (!account) throw new Error("Account not found");
    if (account.status === "Closed") throw new Error("Account is closed");
    if (account.balance_cents < amount_cents) throw new Error("Insufficient funds in " + account.name);

    const ref = genRef();
    const txDate = data.date || new Date().toISOString();
    const newBalance = account.balance_cents - amount_cents;
    const description = `Contribution to ${goal.name}`;

    const tx = insertTransaction(db, {
      description, amount_cents: -amount_cents, category: "Goals",
      type: "Withdrawal", reference_id: ref, date: txDate,
      account_id, account_name: account.name, currency: account.currency, goal_id,
    });

    insertLedger(db, {
      account_id, transaction_id: tx.id, reference_id: ref,
      debit_cents: amount_cents, credit_cents: 0,
      balance_after_cents: newBalance, type: "Withdrawal", description, date: txDate,
    });

    db.prepare("UPDATE accounts SET balance_cents=? WHERE id=?").run(newBalance, account_id);

    const saved = (goal.current_amount_cents || 0) + amount_cents;
    const completed = saved >= goal.target_amount_cents;
    db.prepare("UPDATE goals SET current_amount_cents=?,status=? WHERE id=? AND user_id=?")
      .run(saved, completed ? "completed" : "active", goal_id, USER_ID);

    db.prepare(`
      INSERT INTO goal_contributions
      (id,user_id,goal_id,goal_name,amount_cents,account_id,account_name,date,reference_id)
      VALUES (?,?,?,?,?,?,?,?,?)
    `).run(crypto.randomUUID(), USER_ID, goal_id, goal.name, amount_cents, account_id, account.name, txDate, ref);

    insertActivity(db, {
      type: "Goal", title: completed ? "Goal milestone" : "Goal contribution",
      description: `${goal.name} · ${account.name}`, date: txDate,
      category: "Goals", amount_cents: -amount_cents,
      account_id, reference_id: ref, goal_id,
    });

    return { current_amount_cents: saved, completed };
  })();
});

export const editTransaction = createServerFn({ method: "POST" })
.validator(z.object({
  id: z.string(), description: z.string().min(1).max(200),
  category: z.string().min(1), date: z.string(),
}))
.handler(async ({ data }) => {
  const db = await getDb();
  const result = db.prepare(`
    UPDATE transactions SET description=?,category=?,date=?
    WHERE id=? AND user_id=?
  `).run(data.description, data.category, data.date, data.id, USER_ID);
  if (!result.changes) throw new Error("Transaction not found");
  return { ok: true };
});
