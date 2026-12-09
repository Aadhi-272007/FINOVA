import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const USER_ID = "local-user";

async function getDb() {
  const module = await import("./server/db.js");
  return module.default;
}

export const saveBudget = createServerFn({ method: "POST" })
  .validator(z.object({
    id: z.string().optional(),
    category: z.string().min(1),
    monthly_limit_cents: z.number().int().positive(),
    month: z.string().regex(/^\d{4}-\d{2}$/),
  }))
  .handler(async ({ data }) => {
    const db = await getDb();

    if (data.id) {
      const result = db.prepare(`
        UPDATE budgets
        SET monthly_limit_cents = ?
        WHERE id = ? AND user_id = ?
      `).run(data.monthly_limit_cents, data.id, USER_ID);

      if (!result.changes) throw new Error("Budget not found");
      return { success: true, id: data.id };
    }

    const existing = db.prepare(`
      SELECT id FROM budgets
      WHERE user_id = ? AND category = ? AND month = ?
    `).get(USER_ID, data.category, data.month);

    if (existing) throw new Error("A budget already exists for this category and month");

    const id = crypto.randomUUID();

    db.prepare(`
      INSERT INTO budgets
      (id, user_id, category, monthly_limit_cents, month, notes)
      VALUES (?, ?, ?, ?, ?, '')
    `).run(id, USER_ID, data.category, data.monthly_limit_cents, data.month);

    return { success: true, id };
  });

export const deleteBudget = createServerFn({ method: "POST" })
  .validator(z.string().min(1))
  .handler(async ({ data: id }) => {
    const db = await getDb();
    const result = db.prepare(`
      DELETE FROM budgets WHERE id = ? AND user_id = ?
    `).run(id, USER_ID);

    if (!result.changes) throw new Error("Budget not found");
    return { success: true };
  });
