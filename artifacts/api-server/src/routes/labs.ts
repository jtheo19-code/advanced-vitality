import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { labResultsTable } from "@workspace/db";

const router = Router();

router.get("/labs", async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as { userId: string };
    const results = await db.select().from(labResultsTable).where(eq(labResultsTable.userId, userId));
    return res.json(results.map(r => ({ ...r, id: String(r.id) })));
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get lab results");
    return res.status(500).json({ error: "Failed to get lab results" });
  }
});

router.post("/labs", async (req: Request, res: Response) => {
  try {
    const [result] = await db.insert(labResultsTable).values(req.body).returning();
    return res.status(201).json({ ...result, id: String(result.id) });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to save lab result");
    return res.status(500).json({ error: "Failed to save lab result" });
  }
});

export default router;
