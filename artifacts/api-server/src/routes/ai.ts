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

const SHAKE_BRAND = "New Ethics ISO Perfect Protein";
const SHAKE_CAL = 120;
const SHAKE_PRO = 25;
const SHAKE_CARB = 2;
const SHAKE_FAT_G = 2;

router.post("/ai/nutrition", async (req: Request, res: Response) => {
  try {
    const { age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel, mealsPerDay,
      customCalories, customProtein, customCarbs, customFat,
      includeShakes, shakesPerDay } = req.body;
    const client = getOpenAIClient();
    const numMeals: number = [3, 4, 5].includes(mealsPerDay) ? mealsPerDay : 3;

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

    // Shake logic — shake is a protein SOURCE within a regular meal, not a standalone meal
    const wantsShakes = Boolean(includeShakes);
    const numShakes = wantsShakes ? Math.min(2, Math.max(1, parseInt(shakesPerDay) || 1)) : 0;
    const allMealNames = MEAL_NAMES[numMeals] ?? MEAL_NAMES[3];

    // Pick which meal slots get a shake: prefer snack slots, then non-first/non-last
    const snackSlots = allMealNames.filter(n => n.toLowerCase().includes("snack"));
    const shakeMealSlots: string[] = wantsShakes
      ? snackSlots.length >= numShakes
        ? snackSlots.slice(0, numShakes)
        : allMealNames.filter(n => n !== "Breakfast" && n !== "Dinner").slice(0, numShakes)
      : [];

    const shakeSection = wantsShakes && shakeMealSlots.length > 0 ? `
PROTEIN SHAKE INTEGRATION:
For ${shakeMealSlots.length === 1 ? "this meal" : "these meals"}: ${shakeMealSlots.map(s => `"${s}"`).join(" and ")}, use ${SHAKE_BRAND} as the PROTEIN SOURCE.

Rules for each shake-containing meal:
- Set isShake: true on that meal object
- Keep the meal's normal name (e.g. "${shakeMealSlots[0]}" — do NOT rename to "Protein Shake")
- Include the shake as ONE item in the foods array:
  { "item": "${SHAKE_BRAND}", "portion": "1 scoop (30g) mixed with 8–12 oz cold water or unsweetened almond milk", "calories": ${SHAKE_CAL}, "protein": ${SHAKE_PRO}, "carbs": ${SHAKE_CARB}, "fat": ${SHAKE_FAT_G} }
- The shake REPLACES traditional protein (no chicken, fish, meat, or eggs in that specific meal)
- Add REAL FOOD alongside the shake to fill that meal's remaining calorie/macro budget:
  examples — raw veggies (cucumber slices, celery, bell peppers, cherry tomatoes), a piece of fruit, rice cakes, oatmeal, almond butter, mixed nuts
- The total meal calories should be the shake + those real foods combined
` : "";

    const prompt = `Create a ${numMeals}-meal daily plan hitting EXACTLY these pre-calculated macro targets:
- Total Calories: ${calories} kcal/day
- Total Protein: ${protein}g | Total Carbs: ${carbs}g | Total Fat: ${fat}g
- Goal: ${goalDescriptions[goal] || goal}
- Person: ${age}yo ${sex}, ${weightLbs} lbs, ${bodyFatPercent}% body fat

Meal names for this plan: ${allMealNames.join(", ")}
${shakeSection}
STRICT RULES:
1. Use EXACTLY ${numMeals} meals named: ${allMealNames.join(", ")}
2. All ${numMeals} meals MUST sum to exactly ${calories} kcal, ${protein}g protein, ${carbs}g carbs, ${fat}g fat
3. Each food item: item name, portion (with grams/oz), calories, protein, carbs, fat
4. For all meals without a shake: use whole food protein sources (chicken, beef, fish, eggs, Greek yogurt, cottage cheese, legumes)
5. Include diverse whole foods, fermented foods for gut health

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
      "name": "${allMealNames[0]}",
      "time": "7:00 AM",
      "calories": 0,
      "protein": 0,
      "carbs": 0,
      "fat": 0,
      "isShake": false,
      "foods": [
        { "item": "Scrambled eggs", "portion": "3 large (150g)", "calories": 210, "protein": 18, "carbs": 2, "fat": 14 }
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

    const prompt = `You are an expert supplement advisor for Advanced Vitality, a clinic specializing in HRT and GLP-1 weight-loss patients. Recommend 5-8 evidence-based supplements for:
- Goal: ${goal}, Sex: ${sex}, Age: ${age}
- Body Fat: ${bodyFatPercent}%, Activity Level: ${activityLevel}

CRITICAL RULE: NEVER recommend generic supplement brands. ALWAYS use NuEthix Formulations products from the catalog below. Use the EXACT name, brand "NuEthix", and URL listed for each product.

NUETHIX PRODUCT CATALOG — ALL purchase links go to ScoobyHealth.com:

1.  Thyro-Boost by NuEthix | https://www.scoobyhealth.com/products/thyro-boost | Natural thyroid support, prevents metabolic slowdown during dieting, boosts metabolism — ESSENTIAL for fat loss and GLP-1 patients
2.  Liposomal L-Carnitine by NuEthix | https://www.scoobyhealth.com/products/liposomal-l-carnitine | Fat burning via fatty acid transport, mitochondrial energy, androgen receptor health, glucose metabolism — ESSENTIAL for fat loss and GLP-1 patients
3.  Nu-Creatine by NuEthix | https://www.scoobyhealth.com/products/nu-creatine | 5g creatine monohydrate, strength, muscle energy, performance, recovery — ESSENTIAL for muscle building
4.  Nu-D3 + K2 by NuEthix | https://www.scoobyhealth.com/products/nu-d3-k2-and-reishi | Vitamin D3 + K2 + Reishi mushroom, immunity, bone health, mood, heart health — foundational for all patients
5.  Nu-Glutamine by NuEthix | https://www.scoobyhealth.com/products/nu-glutamine | 5g L-glutamine, muscle recovery, gut lining health, immune resilience
6.  GDA-MAX Pro by NuEthix | https://www.scoobyhealth.com/products/gda-max-pro | Glucose disposal agent (Gymnema + Gentiana), blood sugar balance, insulin sensitivity, carb management
7.  Ashwagandha KSM-66 by NuEthix | https://www.scoobyhealth.com/products/ashwaganda-ksm-66 | 500mg KSM-66, cortisol control, stress adaptation, energy and vitality
8.  Herbal Adrena+ by NuEthix | https://www.scoobyhealth.com/products/herbal-adrena | Adrenal gland support, sustained energy, stress response
9.  Prosorb+ Magnesium by NuEthix | https://www.scoobyhealth.com/products/prosorb-magnesium-flavored | Highly bioavailable magnesium, sleep quality, muscle function, recovery
10. Fatty Acids Pro by NuEthix | https://www.scoobyhealth.com/products/fatty-acids-pro | Ultra-concentrated omega-3 EPA+DHA, cardiovascular health, inflammation reduction, brain health
11. Medipure DS by NuEthix | https://www.scoobyhealth.com/products/medipure | Liver detox support, digestion, bloating relief, nutrient absorption
12. DHEA Capsules by NuEthix | https://www.scoobyhealth.com/products/dhea-capsules | Liposomal DHEA, healthy aging hormone levels, immune support — for patients 35+, HRT patients
13. Estro-Cort by NuEthix | https://www.scoobyhealth.com/products/estro-cort | DIM + calcium D-glucarate, estrogen metabolism, cortisol management — HRT support, females
14. Nu-Woman by NuEthix | https://www.scoobyhealth.com/products/nu-woman | Perimenopause/menopause hormone balance (magnesium, zinc, B6, Shatavari, Dong Quai)
15. Cort-Eaze by NuEthix | https://www.scoobyhealth.com/products/cort-eaze | Cortisol and stress reduction, adrenal function, mood support
16. Bloat-Eaze Pro by NuEthix | https://www.scoobyhealth.com/products/bloat-eaze-pro | Bovine serum, gut mucosal lining, reduces bloat and gas, improves nutrient absorption
17. Nu-Multi by NuEthix | https://www.scoobyhealth.com/products/nu-multi | Pharmaceutical-grade bioavailable multivitamin, fills micronutrient gaps
18. Flora-Protect by NuEthix | https://www.scoobyhealth.com/products/flora-protect | Patented probiotic strains, gut microbiome fortification, immune defense
19. NU-LYTES by NuEthix | https://www.scoobyhealth.com/products/essential-energy-bcaa-eaa-keto-salts-copy | Electrolytes, hydration, performance support

GOAL-BASED SELECTION RULES:
- Fat loss / GLP-1 patients: MUST include #1 Thyro-Boost (essential) + #2 Liposomal L-Carnitine (essential) + #6 GDA-MAX Pro (recommended)
- Muscle building: MUST include #3 Nu-Creatine (essential) + #5 Nu-Glutamine (recommended) + #6 GDA-MAX Pro (recommended)
- Female HRT: MUST include #13 Estro-Cort (essential) + #14 Nu-Woman if 40+ (essential) + #12 DHEA if 35+ (recommended)
- Male HRT: MUST include #12 DHEA Capsules (essential) + #4 Nu-D3+K2 (essential)
- All patients: #4 Nu-D3+K2 and #9 Prosorb+ Magnesium are strongly recommended foundations
- High cortisol/stress: Add #7 Ashwagandha KSM-66 + #15 Cort-Eaze
- Gut/bloating issues: Add #16 Bloat-Eaze Pro + #18 Flora-Protect

Return this exact JSON structure (no markdown, no extra text):
{
  "supplements": [
    {
      "name": "Thyro-Boost by NuEthix",
      "dosage": "2 capsules/day",
      "timing": "Morning with food",
      "benefit": "Supports thyroid function to prevent metabolic slowdown during fat loss. Critical for GLP-1 patients to maintain metabolism.",
      "priority": "essential",
      "brand": "NuEthix",
      "url": "https://www.nuethix.com/products/thyro-boost"
    }
  ],
  "notes": ["Actionable tip about stacking or timing", "Another practical tip"],
  "disclaimer": "These are general recommendations. Always consult your healthcare provider before starting any supplement regimen."
}
Priority: "essential" | "recommended" | "optional". Return ONLY valid JSON.`;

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
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const send = (data: object) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  try {
    const { labText, labType, goal, age, sex } = req.body;
    const client = getOpenAIClient();
    const truncatedText = typeof labText === "string" ? labText.slice(0, 15000) : labText;

    const prompt = `You are an expert medical lab analyzer. Analyze these ${labType} lab results for:
- Patient: ${sex}, age ${age}, fitness goal: ${goal}
- Lab text: ${truncatedText}

Extract all lab markers and provide analysis. Be concise — one sentence per interpretation.
Return JSON:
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
  "summary": "Overall health summary in 2-3 sentences",
  "recommendations": ["recommendation1", "recommendation2"],
  "urgentFlags": ["any critical values that need immediate attention"],
  "disclaimer": "This analysis is for informational purposes only and not medical advice."
}
Status options: "normal", "low", "high", "critical_low", "critical_high"
Return ONLY valid JSON.`;

    // Use OpenAI streaming so real token data flows continuously — no proxy can time out an active stream
    const stream = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 4000,
      stream: true,
    });

    let fullContent = "";
    let chunksSinceLastPing = 0;

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      fullContent += delta;
      chunksSinceLastPing++;
      // Send a real data event every 25 chunks so the proxy sees live traffic
      if (chunksSinceLastPing >= 25) {
        send({ type: "progress" });
        chunksSinceLastPing = 0;
      }
    }

    const analysis = JSON.parse(fullContent || "{}");
    send({ type: "result", data: analysis });
    res.end();
  } catch (err: any) {
    req.log?.error({ err }, "AI lab analysis failed");
    send({ type: "error", error: "Failed to analyze labs" });
    res.end();
  }
});

router.post("/ai/cardio", async (req: Request, res: Response) => {
  try {
    const { goal, sex, age, weightLbs, activityLevel, daysPerWeek, cardioType } = req.body;
    const client = getOpenAIClient();

    const type = (cardioType || "mixed").toLowerCase();

    const typeGuidance: Record<string, string> = {
      steps: `This is a STEPS / NEAT-focused plan. Do NOT include Zone 2, HIIT, or structured cardio sessions.
Focus entirely on:
- A daily step goal (e.g. 8,000–12,000 steps) calibrated to their weight and goal
- Post-meal 10–15 minute walks (especially after dinner) to aid glucose disposal
- General movement habits: parking farther away, taking stairs, standing breaks every hour, walking calls
- Each "session" in weeklyPlan should be a walk or movement habit, NOT a gym session
- Set hiitProtocol to null since HIIT does not apply
- Keep intensity "low" — conversational pace, no elevated heart rate targets`,
      hiit: `This is a HIIT-focused plan. Emphasize high-intensity intervals.
- Limit HIIT to 2–3 days/week max to allow recovery
- Include active recovery / walk days between HIIT sessions
- Provide a detailed hiitProtocol with work/rest intervals and exercises
- Complement with step goal for daily NEAT`,
      zone2: `This is a Zone 2 cardio plan. All sessions should be true Zone 2 (60–70% max HR, conversational pace, nasal breathing).
- Steady state only: treadmill walks, cycling, elliptical, rowing
- No HIIT. Set hiitProtocol to null.
- Longer duration sessions (40–60 min) are better than short intense ones
- Include a step goal for daily NEAT on top of sessions`,
      liss: `This is a LISS (Low Intensity Steady State) plan. All sessions are low intensity, longer duration.
- Treadmill incline walks, bike, elliptical, swimming at easy pace
- No HIIT. Set hiitProtocol to null.
- 30–60 minute sessions at comfortable pace`,
      mixed: `This is a MIXED HIIT + LISS plan. Alternate HIIT and LISS sessions across the week.
- HIIT sessions: 2x/week max — high-intensity intervals (sprints, bike, jump rope)
- LISS sessions: steady low-intensity cardio (incline walk, bike, elliptical at easy pace)
- Include a hiitProtocol with work/rest/rounds/exercises
- Include a step goal for daily NEAT movement on top of sessions
- Do NOT include Zone 2 as a separate session type — LISS covers the easy cardio`,
    };

    const guidance = typeGuidance[type] || typeGuidance.mixed;

    const exampleSession = type === "hiit"
      ? `{ "day": "Tuesday", "type": "HIIT Sprint Intervals", "duration": "25 minutes", "intensity": "90-100% max HR during work", "description": "Treadmill sprint intervals: 30s all-out, 90s walk recovery", "caloriesBurned": 280 }`
      : type === "zone2"
      ? `{ "day": "Monday", "type": "Zone 2 Bike", "duration": "45 minutes", "intensity": "60-70% max HR, conversational pace", "description": "Stationary bike at easy pace, able to hold full conversation", "caloriesBurned": 260 }`
      : type === "liss"
      ? `{ "day": "Monday", "type": "Incline Treadmill Walk", "duration": "40 minutes", "intensity": "Low — comfortable, relaxed pace", "description": "Treadmill at 10% incline, 3.0 mph, steady state", "caloriesBurned": 220 }`
      : type === "steps"
      ? `{ "day": "Every day", "type": "Post-dinner walk", "duration": "15 minutes", "intensity": "Easy, conversational pace", "description": "Short walk after dinner to lower blood sugar and hit daily step goal", "caloriesBurned": 65 }`
      : `{ "day": "Monday", "type": "Zone 2 Run", "duration": "35 minutes", "intensity": "65-75% max HR", "description": "Easy outdoor jog or treadmill at conversational pace", "caloriesBurned": 300 }`;

    const hiitExample = (type === "hiit" || type === "mixed")
      ? `"hiitProtocol": { "work": "30 seconds", "rest": "90 seconds", "rounds": 8, "exercises": ["Sprint", "Bike sprint", "Jump rope"] }`
      : `"hiitProtocol": null`;

    const prompt = `You are a fitness coach. Generate a cardio plan for this member:
- Goal: ${goal} | Sex: ${sex} | Age: ${age} | Weight: ${weightLbs}lbs
- Activity level: ${activityLevel} | Days/week: ${daysPerWeek}
- Cardio modality: ${type.toUpperCase()}

=== STRICT RULES FOR ${type.toUpperCase()} MODE ===
${guidance}
=== END RULES ===

Output ONLY a JSON object with this shape (no markdown, no explanation):
{
  "weeklyPlan": [ ${exampleSession} ],
  "stepGoal": ${type === "steps" ? 10000 : type === "hiit" ? 8000 : 9000},
  "weeklyCardioMinutes": 150,
  "estimatedWeeklyCaloriesBurned": 900,
  ${hiitExample},
  "tips": ["specific tip 1", "specific tip 2", "specific tip 3"],
  "notes": "Why this plan fits this specific member"
}

CRITICAL: The weeklyPlan sessions MUST match the ${type.toUpperCase()} modality exactly. Do not substitute other cardio types.`;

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
