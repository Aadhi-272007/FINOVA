import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const USER_ID = "local-user";

async function getDb() {
  const module = await import("./server/db.js");
  return module.default;
}

const goalSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(100),
  target_amount_cents: z.number().int().positive(),
  target_date: z.string().min(1),
  notes: z.string().max(500).default(""),
});

export const saveGoal = createServerFn({ method: "POST" })
  .validator(goalSchema)
  .handler(async ({ data }) => {
    const db = await getDb();

    if (data.id) {
      const result = db.prepare(`
        UPDATE goals
        SET name = ?, target_amount_cents = ?, target_date = ?, notes = ?
        WHERE id = ? AND user_id = ?
      `).run(
        data.name,
        data.target_amount_cents,
        data.target_date,
        data.notes,
        data.id,
        USER_ID
      );

      if (!result.changes) throw new Error("Goal not found");
      return { success: true, id: data.id };
    }

    const id = crypto.randomUUID();

    db.prepare(`
      INSERT INTO goals
      (id, user_id, name, target_amount_cents, current_amount_cents, status, target_date, notes)
      VALUES (?, ?, ?, ?, 0, 'active', ?, ?)
    `).run(
      id,
      USER_ID,
      data.name,
      data.target_amount_cents,
      data.target_date,
      data.notes
    );

    return { success: true, id };
  });

export const updateGoalStatus = createServerFn({ method: "POST" })
  .validator(z.object({
    id: z.string().min(1),
    status: z.enum(["active", "completed", "archived"]),
  }))
  .handler(async ({ data }) => {
    const db = await getDb();

    const result = db.prepare(`
      UPDATE goals SET status = ?
      WHERE id = ? AND user_id = ?
    `).run(data.status, data.id, USER_ID);

    if (!result.changes) throw new Error("Goal not found");
    return { success: true };
  });
