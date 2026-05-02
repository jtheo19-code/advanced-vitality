import { desc, eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db, weeklyCheckInsTable } from "@workspace/db";
import { weightEntriesTable } from "@workspace/db";
import { calcWeightTrend, generateWeeklyAdjustment } from "../lib/checkInEngine.js";

const router = Router();

router.post("/check-in", async (req: Request, res: Response) => {
  try {
    const {
      userId, goal,
      mealAdherence, cardioAdherence, trainingAdherence, stepsAdherence,
      clothesFit, lookLeaner, waistTrend,
      hunger, energy, sleepQuality, stress, digestion,
      bloating, waterRetention, trainingPerformance, symptomsReported,
    } = req.body;

    // Fetch weight entries to compute trend
    const weightEntries = await db
      .select()
      .from(weightEntriesTable)
      .where(eq(weightEntriesTable.userId, userId))
      .orderBy(desc(weightEntriesTable.date))
      .limit(20);

    const weightTrend = calcWeightTrend(
      weightEntries.map(e => ({ date: e.date, weightLbs: e.weightLbs })),
    );

    const checkInInput = {
      mealAdherence: Number(mealAdherence),
      cardioAdherence: Number(cardioAdherence),
      trainingAdherence: Number(trainingAdherence),
      stepsAdherence: Number(stepsAdherence),
      clothesFit, lookLeaner, waistTrend,
      hunger, energy, sleepQuality, stress, digestion,
      bloating, waterRetention, trainingPerformance, symptomsReported,
    };

    const result = generateWeeklyAdjustment(goal, weightTrend, checkInInput);

    const [saved] = await db.insert(weeklyCheckInsTable).values({
      userId,
      date: new Date().toISOString().split("T")[0],
      mealAdherence: String(mealAdherence),
      cardioAdherence: String(cardioAdherence),
      trainingAdherence: String(trainingAdherence),
      stepsAdherence: String(stepsAdherence),
      clothesFit, lookLeaner, waistTrend,
      hunger, energy, sleepQuality, stress, digestion,
      bloating, waterRetention, trainingPerformance, symptomsReported,
      action: result.action,
      reason: result.reason,
      recommendation: result.recommendation,
      coachReviewNeeded: result.coachReviewNeeded,
    }).returning();

    return res.status(201).json({
      ...result,
      weightTrend,
      checkInId: saved.id,
      date: saved.date,
    });
  } catch (err: any) {
    req.log?.error({ err }, "Weekly check-in failed");
    return res.status(500).json({ error: "Check-in failed" });
  }
});

router.get("/check-in/history", async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as { userId: string };
    const history = await db
      .select()
      .from(weeklyCheckInsTable)
      .where(eq(weeklyCheckInsTable.userId, userId))
      .orderBy(desc(weeklyCheckInsTable.createdAt))
      .limit(12);
    return res.json(history);
  } catch (err: any) {
    req.log?.error({ err }, "Failed to get check-in history");
    return res.status(500).json({ error: "Failed to get history" });
  }
});

export default router;
