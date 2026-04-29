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

    const goalMap: Record<string, string> = {
      lose_fat: "lose body fat — use a moderate calorie deficit",
      build_muscle: "build muscle — use a slight calorie surplus",
      maintain: "maintain weight — eat at TDEE",
      recomp: "body recomposition — eat at or slightly below TDEE",
    };

    const prompt = `Calculate and create a precise nutrition plan + 5-meal day plan for:
- Age: ${age}, Sex: ${sex}
- Weight: ${weightLbs} lbs (${weightKg.toFixed(1)} kg), Height: ${heightFt}'${heightIn}" (${heightCm.toFixed(0)} cm)
- Body Fat: ${bodyFatPercent}%
- Goal: ${goalMap[goal] || goal}, Activity Level: ${activityLevel}

Use Mifflin-St Jeor formula for BMR, apply activity multiplier for TDEE, then adjust for goal.

Create EXACTLY 5 meals (Breakfast, Mid-Morning Snack, Lunch, Afternoon Snack, Dinner) that hit the daily macro targets precisely.
Each meal must list specific real foods with exact portions (e.g. "6 oz grilled chicken breast", "1 cup cooked quinoa").
For microbiome health, include diverse whole foods, fermented foods, and high-fiber options across the meals.

Return a JSON object with this exact structure:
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
      "calories": 480,
      "protein": 36,
      "carbs": 48,
      "fat": 16,
      "foods": [
        { "item": "Greek yogurt (plain, full-fat)", "portion": "1 cup (227g)", "calories": 150, "protein": 17, "carbs": 9, "fat": 8 },
        { "item": "Rolled oats", "portion": "1/2 cup dry", "calories": 150, "protein": 5, "carbs": 27, "fat": 3 },
        { "item": "Blueberries", "portion": "1/2 cup", "calories": 42, "protein": 0, "carbs": 11, "fat": 0 },
        { "item": "Almond butter", "portion": "1 tbsp", "calories": 98, "protein": 3, "carbs": 3, "fat": 9 }
      ],
      "microbiomeTip": "Greek yogurt provides probiotics for gut health"
    }
  ],
  "notes": ["Drink at least 3L of water daily", "Space meals 3-4 hours apart"]
}
Ensure the 5 meals add up to the daily calories exactly. Return ONLY valid JSON.`;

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

router.post("/ai/nutrition/refresh-meals", async (req: Request, res: Response) => {
  try {
    const { calories, protein, carbs, fat, goal, avoidFoods = [], preferFoods = [], age, sex } = req.body;
    const client = getOpenAIClient();

    const avoidSection = avoidFoods.length > 0
      ? `\n- AVOID these foods used recently (for variety): ${avoidFoods.join(", ")}`
      : "";
    const preferSection = preferFoods.length > 0
      ? `\n- Prioritize these preferred foods: ${preferFoods.join(", ")}`
      : "";

    const prompt = `Create a FRESH 5-meal daily plan that hits these exact macro targets:
- Daily Calories: ${calories} kcal
- Protein: ${protein}g, Carbs: ${carbs}g, Fat: ${fat}g
- Goal: ${goal}${age ? `, Age: ${age}, Sex: ${sex}` : ""}
${avoidSection}${preferSection}

Rules for microbiome diversity:
- Use DIFFERENT whole foods than recently consumed
- Include at least one fermented food (kefir, kimchi, sauerkraut, miso, tempeh, yogurt, kombucha)
- Include at least one high-fiber food (legumes, cruciferous veg, whole grains, seeds)
- Include colorful vegetables for polyphenols
- Vary protein sources (fish, eggs, legumes, lean meats, dairy)

Create EXACTLY 5 meals: Breakfast, Mid-Morning Snack, Lunch, Afternoon Snack, Dinner.
Each food item must have an exact portion with grams or volume.

Return JSON:
{
  "meals": [
    {
      "name": "Breakfast",
      "time": "7:00 AM",
      "calories": 450,
      "protein": 35,
      "carbs": 45,
      "fat": 14,
      "foods": [
        { "item": "Scrambled eggs", "portion": "3 large eggs", "calories": 210, "protein": 18, "carbs": 2, "fat": 14 },
        { "item": "Whole grain toast", "portion": "2 slices (60g)", "calories": 160, "protein": 6, "carbs": 30, "fat": 2 },
        { "item": "Sliced avocado", "portion": "1/4 avocado (40g)", "calories": 64, "protein": 1, "carbs": 3, "fat": 6 }
      ],
      "microbiomeTip": "Avocado feeds beneficial gut bacteria with prebiotic fiber"
    }
  ],
  "totalCalories": ${calories},
  "totalProtein": ${protein},
  "totalCarbs": ${carbs},
  "totalFat": ${fat},
  "varietyNote": "Brief note about why today's variety benefits the gut microbiome"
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
    req.log?.error({ err }, "AI meal refresh failed");
    return res.status(500).json({ error: "Failed to refresh meal plan" });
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
