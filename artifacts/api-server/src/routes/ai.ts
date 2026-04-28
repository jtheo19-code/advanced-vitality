import { Router, type Request, type Response } from "express";
import { getOpenAIClient } from "../openaiClient.js";

const router = Router();

router.post("/ai/workout", async (req: Request, res: Response) => {
  try {
    const { age, sex, weightLbs, bodyFatPercent, goal, activityLevel, daysPerWeek, equipment } = req.body;
    const client = getOpenAIClient();

    const goalMap: Record<string, string> = {
      lose_fat: "lose body fat while preserving muscle",
      build_muscle: "build muscle mass and strength",
      maintain: "maintain current physique and fitness",
      recomp: "body recomposition (lose fat and build muscle simultaneously)",
    };

    const equipMap: Record<string, string> = {
      full_gym: "full commercial gym with all equipment",
      home_gym: "home gym with dumbbells, barbell, and basic equipment",
      bodyweight: "bodyweight only, no equipment",
    };

    const prompt = `Create a detailed ${daysPerWeek}-day workout program for:
- Age: ${age}, Sex: ${sex}
- Weight: ${weightLbs} lbs, Body Fat: ${bodyFatPercent}%
- Goal: ${goalMap[goal] || goal}
- Activity Level: ${activityLevel}
- Equipment: ${equipMap[equipment] || equipment}

Return a JSON object with this exact structure:
{
  "name": "Program Name",
  "description": "Brief description",
  "daysPerWeek": ${daysPerWeek},
  "durationWeeks": 8,
  "days": [
    {
      "day": "Day 1",
      "name": "Workout Name",
      "focus": "muscle groups",
      "exercises": [
        { "name": "Exercise", "sets": 3, "reps": "8-12", "rest": "60s", "notes": "form tip" }
      ]
    }
  ],
  "tips": ["tip1", "tip2", "tip3"]
}
Return ONLY valid JSON, no markdown, no explanation.`;

    const response = await client.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const program = JSON.parse(response.choices[0].message.content || "{}");
    return res.json(program);
  } catch (err: any) {
    req.log?.error({ err }, "AI workout generation failed");
    return res.status(500).json({ error: "Failed to generate workout" });
  }
});

router.post("/ai/nutrition", async (req: Request, res: Response) => {
  try {
    const { age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel } = req.body;
    const client = getOpenAIClient();

    const heightInches = (heightFt * 12) + heightIn;
    const heightCm = heightInches * 2.54;
    const weightKg = weightLbs * 0.453592;

    const prompt = `Calculate and create a detailed nutrition plan for:
- Age: ${age}, Sex: ${sex}
- Weight: ${weightLbs} lbs (${weightKg.toFixed(1)} kg), Height: ${heightFt}'${heightIn}" (${heightCm.toFixed(0)} cm)
- Body Fat: ${bodyFatPercent}%
- Goal: ${goal}, Activity Level: ${activityLevel}

Use Mifflin-St Jeor formula for BMR, apply activity multiplier for TDEE, then adjust for goal.

Return a JSON object:
{
  "calories": 2400,
  "protein": 180,
  "carbs": 240,
  "fat": 80,
  "tdee": 2800,
  "deficit": -400,
  "meals": [
    {
      "name": "Breakfast",
      "time": "7:00 AM",
      "calories": 600,
      "protein": 40,
      "carbs": 60,
      "fat": 20,
      "foods": ["food1", "food2"]
    }
  ],
  "notes": ["important note 1", "important note 2"]
}
Return ONLY valid JSON.`;

    const response = await client.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const plan = JSON.parse(response.choices[0].message.content || "{}");
    return res.json(plan);
  } catch (err: any) {
    req.log?.error({ err }, "AI nutrition generation failed");
    return res.status(500).json({ error: "Failed to generate nutrition plan" });
  }
});

router.post("/ai/supplements", async (req: Request, res: Response) => {
  try {
    const { goal, sex, age, bodyFatPercent, activityLevel } = req.body;
    const client = getOpenAIClient();

    const prompt = `Recommend evidence-based supplements for:
- Goal: ${goal}, Sex: ${sex}, Age: ${age}
- Body Fat: ${bodyFatPercent}%, Activity Level: ${activityLevel}

Return JSON:
{
  "supplements": [
    {
      "name": "Creatine Monohydrate",
      "dosage": "5g/day",
      "timing": "Post-workout or anytime",
      "benefit": "Increases strength and muscle mass",
      "priority": "essential"
    }
  ],
  "notes": ["always consult a doctor", "note2"],
  "disclaimer": "These are general recommendations. Always consult a healthcare professional."
}
Priority levels: "essential", "recommended", "optional"
Return ONLY valid JSON.`;

    const response = await client.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const recs = JSON.parse(response.choices[0].message.content || "{}");
    return res.json(recs);
  } catch (err: any) {
    req.log?.error({ err }, "AI supplement generation failed");
    return res.status(500).json({ error: "Failed to generate supplements" });
  }
});

router.post("/ai/analyze-labs", async (req: Request, res: Response) => {
  try {
    const { labText, labType, goal, age, sex } = req.body;
    const client = getOpenAIClient();

    const prompt = `You are an expert medical lab analyzer. Analyze these ${labType} lab results for:
- Patient: ${sex}, age ${age}, fitness goal: ${goal}
- Lab text: ${labText}

Extract all lab markers and provide analysis. Return JSON:
{
  "markers": [
    {
      "name": "Testosterone",
      "value": "650",
      "unit": "ng/dL",
      "referenceRange": "300-1000 ng/dL",
      "status": "normal",
      "interpretation": "Within optimal range for a male"
    }
  ],
  "summary": "Overall health summary",
  "recommendations": ["recommendation1", "recommendation2"],
  "urgentFlags": ["any critical values that need immediate attention"],
  "disclaimer": "This analysis is for informational purposes only and not medical advice."
}
Status options: "normal", "low", "high", "critical_low", "critical_high"
Return ONLY valid JSON.`;

    const response = await client.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const analysis = JSON.parse(response.choices[0].message.content || "{}");
    return res.json(analysis);
  } catch (err: any) {
    req.log?.error({ err }, "AI lab analysis failed");
    return res.status(500).json({ error: "Failed to analyze labs" });
  }
});

export default router;
