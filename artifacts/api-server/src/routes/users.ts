import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";

const router = Router();

router.post("/users", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const existing = await db.select().from(usersTable).where(eq(usersTable.id, body.id)).limit(1);
    if (existing.length > 0) {
      const [updated] = await db.update(usersTable).set({
        ...body,
        updatedAt: new Date(),
      }).where(eq(usersTable.id, body.id)).returning();
      return res.json(updated);
    }
    const [user] = await db.insert(usersTable).values(body).returning();
    return res.json(user);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to create/upsert user");
    return res.status(500).json({ error: "Failed to save user" });
  }
});

router.get("/users/:userId", async (req: Request, res: Response) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.params['userId'] as string)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json(user);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get user");
    return res.status(500).json({ error: "Failed to get user" });
  }
});

router.put("/users/:userId", async (req: Request, res: Response) => {
  try {
    const [user] = await db.update(usersTable).set({
      ...req.body,
      updatedAt: new Date(),
    }).where(eq(usersTable.id, req.params['userId'] as string)).returning();
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json(user);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to update user");
    return res.status(500).json({ error: "Failed to update user" });
  }
});

export default router;
