import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { workoutsTable } from "@workspace/db";

const router = Router();

router.get("/workouts", async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as { userId: string };
    const workouts = await db.select().from(workoutsTable).where(eq(workoutsTable.userId, userId));
    return res.json(workouts.map(w => ({
      ...w,
      id: String(w.id),
    })));
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get workouts");
    return res.status(500).json({ error: "Failed to get workouts" });
  }
});

router.post("/workouts", async (req: Request, res: Response) => {
  try {
    await db.update(workoutsTable).set({ isActive: false }).where(eq(workoutsTable.userId, req.body.userId));
    const [workout] = await db.insert(workoutsTable).values({
      userId: req.body.userId,
      program: req.body.program,
      isActive: true,
    }).returning();
    return res.status(201).json({ ...workout, id: String(workout.id) });
  } catch (err: any) {
    req.log?.error({ err }, "Failed to save workout");
    return res.status(500).json({ error: "Failed to save workout" });
  }
});

export default router;
