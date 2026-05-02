import { desc, eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import { db, weeklyCheckInsTable, usersTable } from "@workspace/db";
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

router.post("/check-in/apply-adjustment", async (req: Request, res: Response) => {
  try {
    const { adjustmentType, userId, currentCalories, calorieDelta, currentProtein, currentCarbs, currentFat,
      cardioSessionsDelta, currentSessionsPerWeek, goal, sex, age, weightLbs, activityLevel, cardioType = "mixed" } = req.body;

    if (adjustmentType === "nutrition") {
      const newCalories = Math.max(1000, Math.round(Number(currentCalories) + Number(calorieDelta)));
      const protein = Math.round(Number(currentProtein));
      const proteinCals = protein * 4;
      const remaining = newCalories - proteinCals;
      const fatRatio = Number(currentFat) * 9 / (Number(currentCalories) - proteinCals);
      const fat = Math.max(20, Math.round((remaining * fatRatio) / 9));
      const carbs = Math.max(0, Math.round((remaining - fat * 9) / 4));
      await db.update(usersTable).set({ nutritionPlan: { calories: newCalories, protein, carbs, fat } as any }).where(eq(usersTable.id, userId));
      return res.json({ calories: newCalories, protein, carbs, fat });
    }

    if (adjustmentType === "cardio") {
      const { getOpenAIClient } = await import("../lib/openai.js");
      const client = getOpenAIClient();
      const newSessions = Math.min(6, Math.max(1, Number(currentSessionsPerWeek || 3) + Number(cardioSessionsDelta)));
      const typeDescriptions: Record<string, string> = {
        steps: "This is a STEPS / NEAT-focused plan. Do NOT include Zone 2, HIIT, or structured cardio sessions. Focus on daily step goals and light movement only.",
        zone2: "This is a Zone 2 cardio plan. All sessions should be true Zone 2 (60–70% max HR, conversational pace, nasal breathing). Sessions 30–60 min. Longer duration sessions are better than short intense ones. Include a step goal for daily NEAT on top of sessions",
        liss: "This is a LISS (Low Intensity Steady State) plan. All sessions are low intensity, longer duration. No HIIT, no sprints, no high-intensity intervals. 30–60 minute sessions at comfortable pace",
        mixed: "This is a MIXED HIIT + LISS plan. Alternate HIIT and LISS sessions across the week. HIIT sessions: 2x/week max. LISS sessions: steady low-intensity cardio. Include a step goal for daily NEAT movement on top of sessions",
      };
      const typeDesc = typeDescriptions[cardioType] ?? typeDescriptions.mixed;
      const prompt = `Create a ${newSessions}-day/week cardio plan. ${typeDesc}. Person: ${age}yo ${sex}, ${weightLbs}lbs, goal: ${goal}, activity: ${activityLevel}. Return JSON: {"type":"${cardioType}","daysPerWeek":${newSessions},"weeklyPlan":[{"day":"...","sessionType":"...","duration":"...","intensity":"...","description":"..."}],"weeklyCaloriesBurned":0,"notes":"..."}. Return ONLY valid JSON.`;
      const response = await client.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });
      const plan = JSON.parse(response.choices[0].message.content || "{}");
      await db.update(usersTable).set({ cardioPlan: plan as any }).where(eq(usersTable.id, userId));
      return res.json(plan);
    }

    return res.status(400).json({ error: "Invalid adjustmentType" });
  } catch (err: any) {
    req.log?.error({ err }, "Apply adjustment failed");
    return res.status(500).json({ error: "Failed to apply adjustment" });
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
