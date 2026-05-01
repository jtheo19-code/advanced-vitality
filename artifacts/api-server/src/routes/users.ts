import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { usersTable, weightEntriesTable } from "@workspace/db";

const router = Router();

router.get("/users/:userId", async (req: Request, res: Response) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.params['userId'] as string)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });
    const { passwordHash, ...safe } = user;
    return res.json(safe);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get user");
    return res.status(500).json({ error: "Failed to get user" });
  }
});

router.put("/users/:userId", async (req: Request, res: Response) => {
  try {
    const { passwordHash, username, ...updateData } = req.body;
    const [user] = await db.update(usersTable).set({
      ...updateData,
      updatedAt: new Date(),
    }).where(eq(usersTable.id, req.params['userId'] as string)).returning();
    if (!user) return res.status(404).json({ error: "User not found" });
    const { passwordHash: ph, ...safe } = user;
    return res.json(safe);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to update user");
    return res.status(500).json({ error: "Failed to update user" });
  }
});

router.get("/users/:userId/weight-entries", async (req: Request, res: Response) => {
  try {
    const entries = await db.select()
      .from(weightEntriesTable)
      .where(eq(weightEntriesTable.userId, req.params['userId'] as string))
      .orderBy(weightEntriesTable.createdAt);
    return res.json(entries);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get weight entries");
    return res.status(500).json({ error: "Failed to get weight entries" });
  }
});

router.post("/users/:userId/weight-entries", async (req: Request, res: Response) => {
  try {
    const [entry] = await db.insert(weightEntriesTable).values({
      userId: req.params['userId'] as string,
      date: req.body.date,
      weightLbs: String(req.body.weightLbs),
      notes: req.body.notes,
    }).returning();
    return res.json(entry);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to add weight entry");
    return res.status(500).json({ error: "Failed to add weight entry" });
  }
});

router.delete("/users/:userId/weight-entries/:entryId", async (req: Request, res: Response) => {
  try {
    await db.delete(weightEntriesTable)
      .where(eq(weightEntriesTable.id, parseInt(req.params['entryId'] as string)));
    return res.json({ ok: true });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to delete weight entry");
    return res.status(500).json({ error: "Failed to delete weight entry" });
  }
});

export default router;
