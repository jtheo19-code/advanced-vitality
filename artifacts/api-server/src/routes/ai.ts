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

const MEAL_NAMES: Record<number, string[]> = {
  3: ["Breakfast", "Lunch", "Dinner"],
  4: ["Breakfast", "Lunch", "Afternoon Snack", "Dinner"],
  5: ["Breakfast", "Mid-Morning Snack", "Lunch", "Afternoon Snack", "Dinner"],
};

function calcMacros(
  age: number, sex: string, weightLbs: number,
  heightFt: number, heightIn: number, bodyFatPercent: number,
  goal: string, activityLevel: string,
) {
  const heightInches = heightFt * 12 + heightIn;
  const heightCm = heightInches * 2.54;
  const weightKg = weightLbs * 0.453592;

  // Mifflin-St Jeor BMR
  const bmr = sex === "male"
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const activityMultipliers: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  const tdee = Math.round(bmr * (activityMultipliers[activityLevel] ?? 1.55));

  const lbm = weightLbs * (1 - (bodyFatPercent ?? 15) / 100);

  let calories: number;
  let protein: number;
  let fatCalPct: number;

  switch (goal) {
    case "lose_fat":
      calories = Math.round(tdee * 0.80);        // 20% deficit
      protein  = Math.round(lbm * 1.1);          // 1.1 g/lb LBM – preserve muscle
      fatCalPct = 0.25;
      break;
    case "build_muscle":
      calories = Math.round(tdee * 1.10);        // 10% surplus
      protein  = Math.round(lbm * 0.9);          // 0.9 g/lb LBM
      fatCalPct = 0.28;
      break;
    case "recomp":
      calories = Math.round(tdee * 0.95);        // small deficit
      protein  = Math.round(lbm * 1.2);          // highest protein
      fatCalPct = 0.25;
      break;
    default: // maintain
      calories = tdee;
      protein  = Math.round(lbm * 0.85);
      fatCalPct = 0.30;
  }

  const fat   = Math.round((calories * fatCalPct) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  const deficit = calories - tdee;

  return { calories, protein, carbs, fat, tdee, deficit };
}

router.post("/ai/nutrition", async (req: Request, res: Response) => {
  try {
    const { age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel, mealsPerDay,
      customCalories, customProtein, customCarbs, customFat } = req.body;
    const client = getOpenAIClient();
    const numMeals: number = [3, 4, 5].includes(mealsPerDay) ? mealsPerDay : 5;
    const mealNames = MEAL_NAMES[numMeals].join(", ");

    // Use custom macros if provided, otherwise calculate from profile stats
    const hasCustom = customCalories && customProtein && customCarbs && customFat;
    const auto = hasCustom ? null : calcMacros(age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel);
    const calories = hasCustom ? Number(customCalories) : auto!.calories;
    const protein  = hasCustom ? Number(customProtein)  : auto!.protein;
    const carbs    = hasCustom ? Number(customCarbs)    : auto!.carbs;
    const fat      = hasCustom ? Number(customFat)      : auto!.fat;
    const tdee     = auto?.tdee ?? calories;
    const deficit  = hasCustom ? 0 : auto!.deficit;

    const goalDescriptions: Record<string, string> = {
      lose_fat: "fat loss (calorie deficit, high protein to preserve muscle)",
      build_muscle: "muscle building (calorie surplus, moderate protein, higher carbs)",
      maintain: "maintenance (balanced macros at TDEE)",
      recomp: "body recomposition (slight deficit, very high protein)",
    };

    const prompt = `Create a ${numMeals}-meal daily plan that hits EXACTLY these pre-calculated macro targets:
- Calories: ${calories} kcal/day
- Protein: ${protein}g | Carbs: ${carbs}g | Fat: ${fat}g
- Goal: ${goalDescriptions[goal] || goal}
- Person: ${age}yo ${sex}, ${weightLbs} lbs, ${bodyFatPercent}% body fat

STRICT RULES:
1. Use EXACTLY ${numMeals} meals named: ${mealNames}
2. Each food must list item, portion (with grams/oz), calories, protein, carbs, fat
3. The ${numMeals} meals MUST sum to exactly ${calories} kcal, ${protein}g protein, ${carbs}g carbs, ${fat}g fat
4. Include diverse whole foods, fermented foods for gut health
5. Vary protein sources across meals

Return this JSON with NO deviation on the top-level calorie/macro numbers:
{
  "calories": ${calories},
  "protein": ${protein},
  "carbs": ${carbs},
  "fat": ${fat},
  "tdee": ${tdee},
  "deficit": ${deficit},
  "meals": [
    {
      "name": "${MEAL_NAMES[numMeals][0]}",
      "time": "7:00 AM",
      "calories": <number>,
      "protein": <number>,
      "carbs": <number>,
      "fat": <number>,
      "foods": [
        { "item": "Greek yogurt", "portion": "1 cup (227g)", "calories": 150, "protein": 17, "carbs": 9, "fat": 8 }
      ],
      "microbiomeTip": "<gut health note>"
    }
  ],
  "notes": ["<tip1>", "<tip2>"]
}
Return ONLY valid JSON.`;

    const response = await client.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const plan = JSON.parse(response.choices[0].message.content || "{}");
    // Always use server-calculated macros — never trust the AI's numbers
    return res.json({ ...plan, calories, protein, carbs, fat, tdee, deficit });
  } catch (err: any) {
    req.log?.error({ err }, "AI nutrition generation failed");
    return res.status(500).json({ error: "Failed to generate nutrition plan" });
  }
});

router.post("/ai/nutrition/refresh-meals", async (req: Request, res: Response) => {
  try {
    const { calories, protein, carbs, fat, goal, avoidFoods = [], preferFoods = [], age, sex, mealsPerDay } = req.body;
    const client = getOpenAIClient();
    const numMeals: number = [3, 4, 5].includes(mealsPerDay) ? mealsPerDay : 5;
    const mealNames = MEAL_NAMES[numMeals].join(", ");

    const avoidSection = avoidFoods.length > 0
      ? `\n- AVOID these foods used recently (for variety): ${avoidFoods.join(", ")}`
      : "";
    const preferSection = preferFoods.length > 0
      ? `\n- Prioritize these preferred foods: ${preferFoods.join(", ")}`
      : "";

    const prompt = `Create a FRESH ${numMeals}-meal daily plan that hits these exact macro targets:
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

Create EXACTLY ${numMeals} meals: ${mealNames}.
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

    const prompt = `You are an expert supplement advisor for Advanced Vitality, a clinic specializing in HRT and GLP-1 weight-loss patients. Recommend evidence-based supplements for:
- Goal: ${goal}, Sex: ${sex}, Age: ${age}
- Body Fat: ${bodyFatPercent}%, Activity Level: ${activityLevel}

IMPORTANT: Always prioritize NuEthix Formulations products (available at nuethix.com) where they fit the patient's needs. NuEthix products to consider:
- TyroBoost: Thyroid support supplement — highly recommended for fat loss, metabolic support, and GLP-1 patients. Boosts metabolism and thyroid function.
- Liposomal L-Carnitine: Superior bioavailable L-Carnitine for fat burning, energy, and mitochondrial support. Essential for fat loss goals and GLP-1 patients.
- GDA Max Pro: Glucose Disposal Agent — critical for carb management, insulin sensitivity. Ideal for metabolic syndrome, high body fat, or muscle gain.
- DHEA Capsules: Hormone support — consider for patients over 35, HRT patients, or those with low energy/libido.
- Estro-Cort: Estrogen and cortisol management — helpful for females, those with stress-related fat gain, or HRT patients managing estrogen.

For fat loss goals: ALWAYS include TyroBoost + Liposomal L-Carnitine as essential.
For muscle building: include GDA Max Pro, Creatine Monohydrate.
For HRT/hormonal goals: consider DHEA Capsules and Estro-Cort.
For GLP-1 patients: TyroBoost + Liposomal L-Carnitine are critical additions.

Include 5-8 total supplements mixing NuEthix products with proven essentials (Vitamin D3, Magnesium Glycinate, Omega-3, Creatine, etc.).

Return JSON:
{
  "supplements": [
    {
      "name": "TyroBoost by NuEthix",
      "dosage": "2 capsules/day",
      "timing": "Morning with food",
      "benefit": "Thyroid support, boosts metabolism and fat burning",
      "priority": "essential",
      "brand": "NuEthix",
      "url": "https://nuethix.com/products/tyroboost"
    }
  ],
  "notes": ["nuethix_note1"],
  "disclaimer": "These are general recommendations. Always consult your healthcare provider. NuEthix products are recommended based on your goals."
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

router.post("/ai/cardio", async (req: Request, res: Response) => {
  try {
    const { goal, sex, age, weightLbs, activityLevel, daysPerWeek, cardioType } = req.body;
    const client = getOpenAIClient();

    const prompt = `Create a detailed cardio plan for Advanced Vitality member:
- Goal: ${goal}, Sex: ${sex}, Age: ${age}, Weight: ${weightLbs}lbs
- Activity Level: ${activityLevel}, Available Days: ${daysPerWeek} per week
- Preferred Cardio Type: ${cardioType || "mixed"}

Cardio types to consider: LISS (Low Intensity Steady State), HIIT (High Intensity Interval Training), Zone 2 (aerobic base building), NEAT (steps/daily movement), or a mix.

For fat loss goals: combine Zone 2 + HIIT + NEAT step goals.
For muscle building: minimal cardio (Zone 2 only, NEAT), protect muscle.
For maintenance: mix of all types, moderate volume.
For GLP-1 patients: Zone 2 and walking are ideal, protect lean mass.

Return JSON:
{
  "weeklyPlan": [
    {
      "day": "Monday",
      "type": "Zone 2",
      "duration": "45 minutes",
      "intensity": "65-75% max HR",
      "description": "Steady state incline treadmill walk or outdoor walk",
      "caloriesBurned": 280
    }
  ],
  "stepGoal": 10000,
  "weeklyCardioMinutes": 180,
  "estimatedWeeklyCaloriesBurned": 1200,
  "hiitProtocol": {
    "work": "30 seconds",
    "rest": "90 seconds",
    "rounds": 8,
    "exercises": ["Sprint", "Bike sprint", "Jump rope"]
  },
  "tips": ["tip1", "tip2"],
  "notes": "Personalized note about their specific plan"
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
    req.log?.error({ err }, "AI cardio generation failed");
    return res.status(500).json({ error: "Failed to generate cardio plan" });
  }
});

export default router;
