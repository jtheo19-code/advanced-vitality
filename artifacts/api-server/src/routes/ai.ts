import { Router, type Request, type Response } from "express";
import { getOpenAIClient } from "../openaiClient.js";
import brand from "../brand.config.js";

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

  let calories: number;
  let protein: number;
  let fatCalPct: number;

  const isMale = sex === "male";

  switch (goal) {
    case "lose_fat":
      calories  = Math.round(tdee * 0.80);                              // 20% deficit
      protein   = Math.round(weightLbs * (isMale ? 1.25 : 1.0));       // male 1.25 g/lb · female 1.0 g/lb
      fatCalPct = 0.25;
      break;
    case "build_muscle":
      calories  = Math.round(tdee * 1.10);                              // 10% surplus
      protein   = Math.round(weightLbs * (isMale ? 1.4 : 1.2));        // male 1.4 g/lb · female 1.2 g/lb
      fatCalPct = 0.28;
      break;
    case "recomp":
      calories  = Math.round(tdee * 0.95);                              // small deficit
      protein   = Math.round(weightLbs * (isMale ? 1.25 : 1.0));       // same as lose_fat
      fatCalPct = 0.25;
      break;
    default: // maintain
      calories  = tdee;
      protein   = Math.round(weightLbs * (isMale ? 1.25 : 1.0));       // same rates at maintenance
      fatCalPct = 0.28;
  }

  const fat   = Math.round((calories * fatCalPct) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  const deficit = calories - tdee;

  return { calories, protein, carbs, fat, tdee, deficit };
}

const SHAKE_BRAND = brand.shakeProduct;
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
    let calories = hasCustom ? Number(customCalories) : auto!.calories;
    let protein  = hasCustom ? Number(customProtein)  : auto!.protein;
    let carbs    = hasCustom ? Number(customCarbs)    : auto!.carbs;
    let fat      = hasCustom ? Number(customFat)      : auto!.fat;
    const tdee     = auto?.tdee ?? calories;
    const deficit  = hasCustom ? 0 : auto!.deficit;

    // Diet style macro adjustments
    const dietStyle: string = req.body.dietStyle ?? "balanced";
    if (dietStyle === "low_carb") {
      carbs = Math.min(carbs, 100);
      fat   = Math.max(30, Math.round((calories - protein * 4 - carbs * 4) / 9));
    } else if (dietStyle === "low_fat") {
      fat   = Math.max(25, Math.round(calories * 0.18 / 9));
      carbs = Math.max(0,  Math.round((calories - protein * 4 - fat * 9) / 4));
    } else if (dietStyle === "ketogenic") {
      carbs   = Math.max(20, Math.round(calories * 0.05 / 4));
      protein = Math.max(Math.round(protein * 0.7), Math.round(calories * 0.25 / 4));
      fat     = Math.round((calories - protein * 4 - carbs * 4) / 9);
    }
    // plant_based & balanced: macros unchanged, only food choices differ

    const dietStyleFoodRules: Record<string, string> = {
      balanced:    "Use a diverse mix of whole-food proteins (chicken, beef, fish, eggs, dairy), complex carbs (oats, rice, quinoa, sweet potato), and healthy fats (avocado, olive oil, nuts). Include colorful vegetables.",
      low_carb:    `STRICT LOW CARB (max ${carbs}g carbs total): ELIMINATE all grains, bread, pasta, rice, potatoes, beans, and sugary foods. ONLY USE: meat, poultry, fish, eggs, full-fat dairy (cheese, Greek yogurt), non-starchy vegetables (broccoli, spinach, zucchini, peppers, cauliflower), nuts, seeds, avocado, olive oil. Every meal must stay under its carb allocation.`,
      low_fat:     `STRICT LOW FAT (max ${fat}g fat total): AVOID oils, butter, nuts, nut butters, fatty meats, full-fat dairy. ONLY USE: skinless chicken breast, turkey, white fish (cod, tilapia, tuna in water), egg whites, non-fat Greek yogurt, lentils, beans, whole grains, fruits, vegetables. Cook by steaming, baking, or dry-frying — no added fat.`,
      ketogenic:   `STRICT KETO (max ${carbs}g net carbs): USE ONLY keto-approved foods — fatty cuts of meat (ribeye, ground beef 80/20, lamb, bacon), salmon, sardines, eggs, hard cheese, cream cheese, heavy cream, butter, ghee, avocado, olive oil, coconut oil, macadamia nuts, pecans, almonds, leafy greens, broccoli, cauliflower, zucchini, cucumbers. ABSOLUTELY FORBIDDEN: ALL grains, ALL legumes, starchy vegetables (potatoes, corn, peas), ALL fruit except small berries, anything with sugar.`,
      plant_based: "PLANT-BASED ONLY: Use exclusively plant-based protein sources — tofu, tempeh, seitan, edamame, lentils, chickpeas, black beans, kidney beans, nutritional yeast, hemp seeds, pea protein, quinoa, soy milk. NO meat, poultry, seafood, eggs, or dairy. Use diverse plant proteins across meals to hit the protein target. Add nuts, seeds, and avocado for healthy fats.",
    };

    const goalDescriptions: Record<string, string> = {
      lose_fat: "fat loss (calorie deficit, high protein to preserve muscle)",
      build_muscle: "muscle building (calorie surplus, moderate protein, higher carbs)",
      maintain: "maintenance (balanced macros at TDEE)",
      recomp: "body recomposition (slight deficit, very high protein)",
    };

    // Shake logic — shake is a protein SOURCE within a regular meal, not a standalone meal
    const { scoopsPerShake = "1" } = req.body;
    const scoops = parseFloat(scoopsPerShake) || 1;
    const shakeCal  = Math.round(120 * scoops);
    const shakePro  = Math.round(25  * scoops);
    const shakeCarb = Math.round(2   * scoops);
    const shakeFat  = Math.round(2   * scoops);
    const scoopLabel = scoops === 1 ? "1 scoop (30g)" : scoops === 1.5 ? "1.5 scoops (45g)" : "2 scoops (60g)";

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
  { "item": "${SHAKE_BRAND}", "portion": "${scoopLabel} mixed with 8–12 oz cold water or unsweetened almond milk", "calories": ${shakeCal}, "protein": ${shakePro}, "carbs": ${shakeCarb}, "fat": ${shakeFat} }
- The shake REPLACES traditional protein (no chicken, fish, meat, or eggs in that specific meal)
- Add REAL FOOD alongside the shake to fill that meal's remaining calorie/macro budget:
  examples — raw veggies (cucumber slices, celery, bell peppers, cherry tomatoes), a piece of fruit, rice cakes, oatmeal, almond butter, mixed nuts
- The total meal calories should be the shake + those real foods combined
` : "";

    const prompt = `Create a ${numMeals}-meal daily plan hitting EXACTLY these pre-calculated macro targets:
- Total Calories: ${calories} kcal/day
- Total Protein: ${protein}g | Total Carbs: ${carbs}g | Total Fat: ${fat}g
- Goal: ${goalDescriptions[goal] || goal}
- Diet Style: ${dietStyle.replace("_", " ").toUpperCase()}
- Person: ${age}yo ${sex}, ${weightLbs} lbs, ${bodyFatPercent}% body fat

Meal names for this plan: ${allMealNames.join(", ")}
${shakeSection}
DIET STYLE FOOD RULES (MANDATORY):
${dietStyleFoodRules[dietStyle] ?? dietStyleFoodRules.balanced}

STRICT RULES:
1. Use EXACTLY ${numMeals} meals named: ${allMealNames.join(", ")}
2. All ${numMeals} meals MUST sum to exactly ${calories} kcal, ${protein}g protein, ${carbs}g carbs, ${fat}g fat
3. Each food item: item name, portion (with grams/oz), calories, protein, carbs, fat
4. For all meals without a shake: use whole food protein sources appropriate to the diet style
5. Include diverse whole foods, fermented foods for gut health where diet style permits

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

router.post("/ai/nutrition/regenerate-meal", async (req: Request, res: Response) => {
  try {
    const {
      mealName, mealTime,
      targetCalories, targetProtein, targetCarbs, targetFat,
      preferredProtein, preferredCarbs, preferredFats,
      preferredVegetables = [],
      preferredFruits = [],
      preferredSpices = [],
      removedItems = [],
      goal,
    } = req.body;

    const client = getOpenAIClient();

    const veggies  = (preferredVegetables as string[]).filter(Boolean);
    const fruits   = (preferredFruits as string[]).filter(Boolean);
    const spices   = (preferredSpices as string[]).filter(Boolean);
    const removed  = (removedItems as string[]).filter(Boolean);
    const hasRemovals = removed.length > 0;

    const prefLines = [
      preferredProtein ? `- Protein source: ${preferredProtein}` : "",
      preferredCarbs   ? `- Carb source: ${preferredCarbs}` : "",
      preferredFats    ? `- Fat source: ${preferredFats}` : "",
      veggies.length   ? `- Vegetables (use ONLY these): ${veggies.join(", ")}` : "",
      fruits.length    ? `- Fruits (use ONLY these): ${fruits.join(", ")}` : "",
      spices.length    ? `- Spices/herbs (use ONLY these): ${spices.join(", ")}` : "",
    ].filter(Boolean).join("\n");

    const removalRule = hasRemovals
      ? `REMOVAL RULE (critical): The patient has permanently removed: ${removed.join(", ")}.
- Do NOT include these exact items in the rebuilt meal.
- Do NOT add a direct substitute food in their place.
- Instead, increase the PORTIONS of the remaining foods to absorb the missing macros and still hit the original targets:
  • If a carb or fruit was removed → increase the primary carb source (rice, oats, bread, potato, etc.) portion
  • If a veggie was removed → slightly increase protein or carb source to compensate
  • If a fat was removed → increase any remaining fat's portion, or add a small fat (1 tsp olive oil / a few nuts) to an existing food. Always keep at least one fat source in the meal.
  • If a protein was removed → increase other protein sources or the carb portion to compensate
- The total macros MUST still hit the targets below — just achieved with fewer, larger-portioned foods.`
      : "";

    const prompt = `Regenerate a single meal called "${mealName}" (${mealTime}) that hits these EXACT macro targets:
- Calories: ${targetCalories} kcal
- Protein: ${targetProtein}g, Carbs: ${targetCarbs}g, Fat: ${targetFat}g
- Goal context: ${goal}

${prefLines ? `Patient's ingredient preferences:\n${prefLines}\n` : ""}${removalRule ? `\n${removalRule}\n` : ""}
Rules:
- Preferred protein/carb/fat MUST be the primary sources for those macros
- ${veggies.length ? `Use ONLY the specified vegetable(s) — no substitutions` : "Choose vegetables that complement the meal"}
- ${fruits.length ? `Use ONLY the specified fruit(s)` : "Include fruit only if it suits the meal style"}
- ${spices.length ? `Use ONLY the specified spice(s)/herb(s)` : "Choose complementary seasonings or omit"}
- Every food item must have exact portion with grams/oz
- Sum of food item macros must match targets (within ±3g protein, ±5g carbs, ±3g fat)
- Include a short microbiomeTip about gut health

Return ONLY this JSON, no markdown:
{
  "name": "${mealName}",
  "time": "${mealTime}",
  "calories": ${targetCalories},
  "protein": ${targetProtein},
  "carbs": ${targetCarbs},
  "fat": ${targetFat},
  "foods": [
    { "item": "food name", "portion": "Xg / X oz", "calories": 0, "protein": 0, "carbs": 0, "fat": 0 }
  ],
  "microbiomeTip": "short gut health note"
}`;

    const response = await client.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const meal = JSON.parse(response.choices[0].message.content || "{}");
    return res.json({ ...meal, calories: targetCalories, protein: targetProtein, carbs: targetCarbs, fat: targetFat });
  } catch (err: any) {
    req.log?.error({ err }, "AI meal regeneration failed");
    return res.status(500).json({ error: "Failed to regenerate meal" });
  }
});

router.post("/ai/supplements", async (req: Request, res: Response) => {
  try {
    const { goal, sex, age, bodyFatPercent, activityLevel } = req.body;
    const client = getOpenAIClient();

    const prompt = `You are an expert supplement advisor for ${brand.appName}, a clinic specializing in HRT and GLP-1 weight-loss patients. Recommend 5-8 evidence-based supplements for:
- Goal: ${goal}, Sex: ${sex}, Age: ${age}
- Body Fat: ${bodyFatPercent}%, Activity Level: ${activityLevel}

CRITICAL RULE: NEVER recommend generic supplement brands. ALWAYS use ${brand.supplementBrandFull} products from the catalog below. Use the EXACT name, brand "${brand.supplementBrand}", and URL listed for each product.

${brand.supplementCatalog}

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

// ── Photo progress comparison ──────────────────────────────────────────────
router.post("/ai/compare-photos", async (req: Request, res: Response) => {
  try {
    const { userId, goal } = req.body as { userId: string; goal: string };
    if (!userId) return res.status(400).json({ error: "userId required" });

    const { progressPhotosTable } = await import("@workspace/db");
    const { eq } = await import("drizzle-orm");
    const photos = await db.select().from(progressPhotosTable).where(eq(progressPhotosTable.userId, userId));

    if (photos.length < 2) {
      return res.json({ eligible: false, reason: "not_enough_photos" });
    }

    // Sort newest first
    const sorted = [...photos].sort((a, b) =>
      new Date(b.date as string).getTime() - new Date(a.date as string).getTime()
    );

    const newest = sorted[0];
    const minOldDate = new Date(newest.date as string);
    minOldDate.setDate(minOldDate.getDate() - 21);

    const older = sorted.find(p => new Date(p.date as string) <= minOldDate);
    if (!older) {
      return res.json({ eligible: false, reason: "too_soon", minWeeks: 3 });
    }

    const daysApart = Math.round(
      (new Date(newest.date as string).getTime() - new Date(older.date as string).getTime()) / (1000 * 60 * 60 * 24)
    );

    const goalMap: Record<string, string> = {
      lose_fat: "lose body fat while preserving muscle",
      build_muscle: "build muscle mass and strength",
      maintain: "maintain current physique and fitness",
      recomp: "body recomposition — lose fat and gain muscle simultaneously",
    };
    const goalDesc = goalMap[goal] ?? "improve overall health";

    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are a professional physique coach reviewing client progress photos taken ${daysApart} days apart.
Patient goal: ${goalDesc}.

The LEFT image is the OLDER photo (baseline). The RIGHT image is the NEWER photo (most recent).

Evaluate the following areas clinically and objectively:
1. Overall body composition trend
2. Midsection / waist / belly fat
3. Muscle fullness and definition
4. Upper body (shoulders, chest, arms)
5. Lower body (legs, glutes)

Be honest. Subtle improvements count. Small regressions should be noted.

Return ONLY valid JSON in this exact format:
{
  "rating": "significant|moderate|minimal|none|regression",
  "daysApart": ${daysApart},
  "areasImproved": ["e.g. midsection", "shoulder definition"],
  "areasUnchanged": ["e.g. lower body"],
  "coachNote": "2-3 sentence professional assessment written directly to the patient",
  "engineSignal": "improving|stalled|regressing"
}`,
            },
            {
              type: "image_url",
              image_url: { url: older.photoUri as string, detail: "low" },
            },
            {
              type: "image_url",
              image_url: { url: newest.photoUri as string, detail: "low" },
            },
          ],
        },
      ],
      max_tokens: 400,
    });

    const raw = response.choices[0].message.content ?? "{}";
    const parsed = JSON.parse(raw);
    return res.json({ eligible: true, daysApart, ...parsed });
  } catch (err: any) {
    req.log?.error({ err }, "Photo comparison failed");
    return res.status(500).json({ error: "Photo comparison failed" });
  }
});

router.post("/ai/rebalance-meals", async (req: Request, res: Response) => {
  try {
    const { dailyTargets, lockedMeals, mealsToRebalance, profile } = req.body;
    if (!dailyTargets || !mealsToRebalance?.length) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const client = getOpenAIClient();

    const lockedSum = (lockedMeals || []).reduce(
      (acc: any, m: any) => ({
        calories: acc.calories + (m.calories || 0),
        protein: acc.protein + (m.protein || 0),
        carbs: acc.carbs + (m.carbs || 0),
        fat: acc.fat + (m.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const remaining = {
      calories: Math.max(0, dailyTargets.calories - lockedSum.calories),
      protein: Math.max(0, dailyTargets.protein - lockedSum.protein),
      carbs: Math.max(0, dailyTargets.carbs - lockedSum.carbs),
      fat: Math.max(0, dailyTargets.fat - lockedSum.fat),
    };

    const lockedSummary = (lockedMeals || []).map((m: any) =>
      `- ${m.name}: ${m.calories} kcal (${m.protein}g P / ${m.carbs}g C / ${m.fat}g F)`
    ).join("\n");

    const mealsSummary = mealsToRebalance.map((m: any, i: number) =>
      `Meal ${i + 1} — ${m.name} (${m.time}): currently ${m.calories} kcal\n  Foods: ${
        (m.foods || []).map((f: any) => `${f.item} (${f.portion})`).join(", ") || "TBD"
      }`
    ).join("\n");

    const prompt = `You are a nutrition coach rebalancing a patient's remaining meals for the day.

DAILY TARGETS: ${dailyTargets.calories} kcal | ${dailyTargets.protein}g protein | ${dailyTargets.carbs}g carbs | ${dailyTargets.fat}g fat

ALREADY CONSUMED today:
${lockedSummary || "None yet"}
→ Consumed so far: ${lockedSum.calories} kcal | ${lockedSum.protein}g P | ${lockedSum.carbs}g C | ${lockedSum.fat}g F

REMAINING BUDGET for the day: ${remaining.calories} kcal | ${remaining.protein}g P | ${remaining.carbs}g C | ${remaining.fat}g F

MEALS TO REBALANCE (${mealsToRebalance.length} meals must share the remaining budget):
${mealsSummary}

Patient profile: ${profile?.sex || "unknown"}, ${profile?.weightLbs || "?"}lbs, goal: ${profile?.goal || "general health"}

Rebalance each meal so that together they hit exactly the remaining budget. Adjust portions and foods as needed. Keep each meal's name and time slot. Keep meals practical and tasty.

Return ONLY this JSON, no markdown:
{
  "meals": [
    {
      "name": "meal name",
      "time": "original time",
      "calories": 0,
      "protein": 0,
      "carbs": 0,
      "fat": 0,
      "foods": [
        { "item": "food name", "portion": "amount", "calories": 0, "protein": 0, "carbs": 0, "fat": 0 }
      ],
      "microbiomeTip": "brief tip or null"
    }
  ],
  "adjustmentNote": "one sentence explaining the key change made"
}`;

    const response = await client.chat.completions.create({
      model: "gpt-4.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 1200,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return res.json(result);
  } catch (err: any) {
    req.log?.error({ err }, "Meal rebalance failed");
    return res.status(500).json({ error: "Failed to rebalance meals" });
  }
});

router.post("/ai/scan-food", async (req: Request, res: Response) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) return res.status(400).json({ error: "Image required" });

    const client = getOpenAIClient();

    const prompt = `You are a precise nutrition expert analyzing a photo of food or a meal. Identify every food item visible and estimate realistic portion sizes and macronutrients.

Return ONLY this JSON, no markdown:
{
  "items": [
    { "item": "food name", "portion": "estimated portion e.g. 6 oz / 170g", "calories": 0, "protein": 0, "carbs": 0, "fat": 0 }
  ],
  "totals": { "calories": 0, "protein": 0, "carbs": 0, "fat": 0 },
  "confidence": "low|medium|high",
  "notes": "1 sentence about estimation accuracy or anything notable"
}

Rules:
- List ALL visible foods including sauces, oils, dressings, drinks, condiments
- Be specific about portions (oz, grams, cups, pieces, slices)
- protein*4 + carbs*4 + fat*9 must approximately equal calories
- If unclear, estimate conservatively and mention it in notes
- confidence is "high" if food is clearly visible, "medium" if partially obscured, "low" if very hard to identify`;

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{
        role: "user",
        content: [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: imageBase64, detail: "high" } },
        ],
      }],
      response_format: { type: "json_object" },
      max_tokens: 900,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return res.json(result);
  } catch (err: any) {
    req.log?.error({ err }, "Food scan failed");
    return res.status(500).json({ error: "Failed to analyze food photo" });
  }
});

export default router;
