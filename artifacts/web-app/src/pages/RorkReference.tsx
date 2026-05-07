import { useState } from "react";

const sections = [
  {
    id: "s1",
    title: "Section 1 — Overview, Branding & Auth Setup",
    desc: "What you're building, colors, access code, cookie auth, session flow",
    content: `# Advanced Vitality — Mobile App Reference (Section 1 of 5)
# Paste all 5 sections + all 5 Code sections before asking Rork to build anything.

## WHAT YOU ARE BUILDING

An AI-powered fitness and health mobile app called Advanced Vitality for HRT and GLP-1 patients.
The backend API is already live and deployed. You only build the mobile UI — all data comes from the API.

- App name: Advanced Vitality
- Access code for new patients: advancedvitality123
- Brand colors: background #F5F9F8, primary teal #06B6D4, accent green #22C55E
- Supplement partner: NuEthix Formulations (purchased at ScoobyHealth.com, discount code SCOOBY10 saves 10%)
- Protein shake used in meal plans: NuEthix ISO Perfect Protein

## API BASE URL & AUTH

Base URL: https://YOUR-DEPLOYED-DOMAIN/api
All requests: Content-Type: application/json
Auth method: Cookie sessions (cookie name: av.sid, httpOnly)
Add credentials: "include" to EVERY fetch request so cookies are sent.

## SESSION MANAGEMENT

On app launch:
  → GET /api/auth/me
  → 200: user is logged in → load user + weightEntries → go to Home screen
  → 401: not logged in → go to Access screen

After login or register:
  → Response contains { user, weightEntries }
  → Plans (nutritionPlan, activeWorkout, cardioPlan, supplements) are inside user object
  → Go to Home screen (new patients go through 6-step onboarding first)

Generating a plan:
  → POST /api/ai/nutrition (or /ai/workout, /ai/cardio, /ai/supplements)
  → Receive plan object
  → PUT /api/users/:userId with { nutritionPlan: plan } to save to server
  → Update local state

Check-in approved adjustment:
  → POST /api/check-in/apply-adjustment
  → Server saves new macros/plan to DB automatically
  → Set calorieOverride: true on local nutritionPlan if nutrition adjustment
  → Show amber banner on Nutrition screen

Logout:
  → POST /api/auth/logout → clear local state → navigate to Access screen

## USER FLOW

App Launch → GET /api/auth/me
  200 → Home Screen
  401 → Access Screen
    New Patient tab:
      Enter access code → POST /api/auth/validate-code (code: "advancedvitality123")
      6-step onboarding → POST /api/auth/register → Home Screen
    Returning Patient tab:
      Username + Password → POST /api/auth/login → Home Screen`,
  },
  {
    id: "s2",
    title: "Section 2 — Database Schema & All Data Model Shapes",
    desc: "Tables, User object, NutritionPlan, WorkoutPlan, CardioPlan, Supplements, WeightEntry",
    content: `# Advanced Vitality — Mobile App Reference (Section 2 of 5)

## DATABASE SCHEMA

users table:
  id               TEXT PRIMARY KEY      -- "user_1234567890_abc1234"
  username         TEXT UNIQUE           -- always lowercase, min 3 chars
  password_hash    TEXT                  -- never returned to client
  name             TEXT NOT NULL
  age              INTEGER NOT NULL
  sex              TEXT NOT NULL         -- "male" | "female"
  weight_lbs       NUMERIC NOT NULL      -- returned as string, use parseFloat() before math
  height_ft        INTEGER NOT NULL
  height_in        INTEGER NOT NULL
  body_fat_percent NUMERIC NOT NULL      -- returned as string
  goal             TEXT NOT NULL         -- "lose_fat"|"build_muscle"|"maintain"|"recomp"
  activity_level   TEXT NOT NULL         -- "sedentary"|"light"|"moderate"|"active"|"very_active"
  equipment        TEXT                  -- "full_gym"|"home_gym"|"bodyweight"
  bio              TEXT
  avatar_uri       TEXT
  is_premium       BOOLEAN DEFAULT false
  nutrition_plan   JSONB
  cardio_plan      JSONB
  active_workout   JSONB
  supplements      JSONB
  created_at       TIMESTAMP
  updated_at       TIMESTAMP

weight_entries table:
  id          SERIAL PRIMARY KEY
  user_id     TEXT NOT NULL
  date        TEXT NOT NULL             -- "2026-05-05"
  weight_lbs  NUMERIC NOT NULL          -- returned as string
  notes       TEXT
  created_at  TIMESTAMP

## USER OBJECT (returned from login/register/me)
{
  "id": "user_1234567890_abc1234",
  "username": "jtheo19",
  "name": "John",
  "age": 35,
  "sex": "male",
  "weightLbs": "185.0",
  "heightFt": 5, "heightIn": 11,
  "bodyFatPercent": "18.0",
  "goal": "lose_fat",
  "activityLevel": "moderate",
  "equipment": "full_gym",
  "bio": null, "avatarUri": null,
  "isPremium": true,
  "nutritionPlan": { ...see below },
  "cardioPlan": { ...see below },
  "activeWorkout": { ...see below },
  "supplements": { ...see below },
  "createdAt": "2026-05-01T00:00:00.000Z",
  "updatedAt": "2026-05-05T00:00:00.000Z"
}

## NUTRITION PLAN
{
  "calories": 2040, "protein": 158, "carbs": 200, "fat": 70,
  "tdee": 2550, "deficit": -510,
  "calorieOverride": true,   // true = check-in adjusted calories, SHOW AMBER BANNER
  "meals": [
    {
      "name": "Breakfast", "time": "7:00 AM",
      "calories": 510, "protein": 42, "carbs": 48, "fat": 16,
      "isShake": false,
      "foods": [
        { "item": "Scrambled eggs", "portion": "3 large eggs (150g)", "calories": 220, "protein": 18, "carbs": 2, "fat": 16 },
        { "item": "Whole grain toast", "portion": "2 slices (60g)", "calories": 160, "protein": 6, "carbs": 30, "fat": 2 }
      ],
      "microbiomeTip": "Eggs provide choline for gut barrier function"
    }
  ],
  "notes": ["Drink 1 gallon of water daily"]
}

## WORKOUT PLAN
{
  "name": "4-Day Upper/Lower Split",
  "description": "Designed for fat loss with muscle preservation",
  "daysPerWeek": 4, "durationWeeks": 8,
  "days": [
    {
      "day": "Day 1", "name": "Upper Body", "focus": "chest, shoulders, triceps",
      "exercises": [
        { "name": "Bench Press", "sets": 4, "reps": "8-10", "rest": "90s", "notes": "Elbows at 45 degrees" }
      ]
    }
  ],
  "tips": ["Progressive overload each week", "Log all lifts"]
}

## CARDIO PLAN
{
  "weeklyPlan": [
    { "day": "Monday", "type": "HIIT Sprint Intervals", "duration": "25 minutes",
      "intensity": "90-100% max HR", "description": "30s sprint, 90s walk x8", "caloriesBurned": 280 }
  ],
  "stepGoal": 9000,
  "weeklyCardioMinutes": 150,
  "estimatedWeeklyCaloriesBurned": 900,
  "hiitProtocol": { "work": "30 seconds", "rest": "90 seconds", "rounds": 8, "exercises": ["Sprint", "Bike sprint"] },
  "tips": ["Stay hydrated"], "notes": "Mixed HIIT + LISS plan"
}

## SUPPLEMENTS
{
  "supplements": [
    {
      "name": "Thyro-Boost by NuEthix", "dosage": "2 capsules/day",
      "timing": "Morning with food",
      "benefit": "Supports thyroid to prevent metabolic slowdown. Critical for GLP-1 patients.",
      "priority": "essential",   // "essential"|"recommended"|"optional"
      "brand": "NuEthix",
      "url": "https://www.scoobyhealth.com/products/thyro-boost"
    }
  ],
  "notes": ["Take fat-soluble supplements with largest meal"],
  "disclaimer": "General recommendations only. Consult your healthcare provider."
}

## WEIGHT ENTRY
{ "id": 1, "userId": "user_1234567890_abc1234", "date": "2026-05-05", "weightLbs": "179.0", "notes": null, "createdAt": "..." }`,
  },
  {
    id: "s3",
    title: "Section 3 — Auth & User API Endpoints",
    desc: "validate-code, register, login, logout, me, profile update, weight entries",
    content: `# Advanced Vitality — Mobile App Reference (Section 3 of 5)

## AUTH ENDPOINTS

POST /api/auth/validate-code
  Request:  { "code": "advancedvitality123" }
  200:      { "valid": true }
  400:      { "error": "Invalid access code" }

POST /api/auth/register
  Request: {
    "username": "jtheo19",        // min 3 chars, stored lowercase
    "password": "mypassword",     // min 6 chars
    "profile": {
      "name": "John", "age": 35, "sex": "male",
      "weightLbs": 185, "heightFt": 5, "heightIn": 11, "bodyFatPercent": 18,
      "goal": "lose_fat", "activityLevel": "moderate", "equipment": "full_gym"
    }
  }
  200: { "user": { ...UserObject }, "weightEntries": [] }
  400: { "error": "Username must be at least 3 characters" }
  400: { "error": "Password must be at least 6 characters" }
  400: { "error": "Username already taken" }
  Sets session cookie av.sid. User is now logged in.

POST /api/auth/login
  Request:  { "username": "jtheo19", "password": "mypassword" }
  200:      { "user": { ...UserObject }, "weightEntries": [ ...WeightEntry ] }
  401:      { "error": "Invalid username or password" }
  Sets session cookie av.sid.

GET /api/auth/me
  Call on every app launch to check session.
  200: { "user": { ...UserObject }, "weightEntries": [ ...WeightEntry ] }
  401: { "error": "Not authenticated" }

POST /api/auth/logout
  200: { "ok": true }
  Clears cookie. Navigate to Access screen.

## USER ENDPOINTS

PUT /api/users/:userId
  Update any fields. Use to save generated plans back to server.
  { "nutritionPlan": { ...plan } }
  { "activeWorkout": { ...plan } }
  { "cardioPlan": { ...plan } }
  { "supplements": { ...plan } }
  { "name": "John", "weightLbs": 182, "bio": "Love hiking" }
  { "avatarUri": "data:image/jpeg;base64,..." }
  NOTE: passwordHash and username are always ignored even if sent.
  200: { ...UserObject }

## WEIGHT ENTRY ENDPOINTS

GET /api/users/:userId/weight-entries
  200: [ ...WeightEntry ]  (sorted oldest → newest)

POST /api/users/:userId/weight-entries
  Request: { "date": "2026-05-05", "weightLbs": 179.2, "notes": "Morning" }
  200:     { ...WeightEntry }

DELETE /api/users/:userId/weight-entries/:entryId
  200: { "ok": true }`,
  },
  {
    id: "s4",
    title: "Section 4 — AI & Check-In Endpoints",
    desc: "Nutrition, workout, cardio, supplements, food scan, lab analyzer, weekly check-in",
    content: `# Advanced Vitality — Mobile App Reference (Section 4 of 5)

## AI ENDPOINTS — all take 5-15 seconds, show a loading spinner

POST /api/ai/nutrition
  Request: {
    "age": 35, "sex": "male", "weightLbs": 185,
    "heightFt": 5, "heightIn": 11, "bodyFatPercent": 18,
    "goal": "lose_fat",           // "lose_fat"|"build_muscle"|"maintain"|"recomp"
    "activityLevel": "moderate",  // "sedentary"|"light"|"moderate"|"active"|"very_active"
    "mealsPerDay": 4,             // 3 | 4 | 5
    "dietStyle": "balanced",      // "balanced"|"low_carb"|"low_fat"|"ketogenic"|"plant_based"
    "includeShakes": true,
    "shakesPerDay": 1,
    "scoopsPerShake": "1.5",      // "1"|"1.5"|"2"
    // OPTIONAL — only when rebuilding after check-in adjustment:
    "customCalories": 1940, "customProtein": 158, "customCarbs": 180, "customFat": 65
  }
  200: { ...NutritionPlan }
  After receiving: save via PUT /api/users/:userId with { nutritionPlan: result }

POST /api/ai/nutrition/refresh-meals
  Get new meals with different foods, same macro targets (for daily variety)
  Request: { "calories": 2040, "protein": 158, "carbs": 200, "fat": 70,
              "goal": "lose_fat", "age": 35, "sex": "male", "mealsPerDay": 4,
              "avoidFoods": ["chicken breast"], "preferFoods": ["salmon"] }
  200: { "meals": [...], "totalCalories": 2040, "totalProtein": 158, "totalCarbs": 200, "totalFat": 70, "varietyNote": "..." }

POST /api/ai/nutrition/regenerate-meal
  Rebuild one meal (food swap feature)
  Request: {
    "mealName": "Lunch", "mealTime": "12:30 PM",
    "targetCalories": 540, "targetProtein": 45, "targetCarbs": 55, "targetFat": 18,
    "goal": "lose_fat",
    "preferredProtein": "salmon",      // optional
    "preferredCarbs": "rice",           // optional
    "preferredFats": "avocado",         // optional
    "preferredVegetables": ["broccoli"],// optional
    "removedItems": ["chicken breast"]  // foods to never include
  }
  200: { ...MealObject }

POST /api/ai/rebalance-meals
  Rebalance remaining meals after some are already eaten
  Request: { "dailyTargets": {calories,protein,carbs,fat}, "lockedMeals": [...], "mealsToRebalance": [...], "profile": {...} }
  200: { "meals": [...], "adjustmentNote": "..." }

POST /api/ai/workout
  Request: { "age": 35, "sex": "male", "weightLbs": 185, "bodyFatPercent": 18,
              "goal": "lose_fat", "activityLevel": "moderate",
              "daysPerWeek": 4,    // 3-6
              "equipment": "full_gym"  // "full_gym"|"home_gym"|"bodyweight" }
  200: { ...WorkoutPlan }

POST /api/ai/cardio
  Request: { "goal": "lose_fat", "sex": "male", "age": 35, "weightLbs": 185,
              "activityLevel": "moderate", "daysPerWeek": 3,
              "cardioType": "mixed"  // "steps"|"zone2"|"liss"|"mixed"|"hiit" }
  200: { ...CardioPlan }

POST /api/ai/supplements
  Request: { "goal": "lose_fat", "sex": "male", "age": 35, "bodyFatPercent": 18, "activityLevel": "moderate" }
  200: { ...Supplements }

POST /api/ai/scan-food
  Request: { "imageBase64": "data:image/jpeg;base64,..." }
  200: { "items": [{item, portion, calories, protein, carbs, fat}], "totals": {...}, "confidence": "high", "notes": "..." }

POST /api/ai/analyze-labs   ← SSE STREAMING — use EventSource, NOT fetch
  Request: { "labText": "...", "labType": "hormone panel", "goal": "lose_fat", "age": 35, "sex": "male" }
  SSE events:
    { "type": "progress" }         -- keep-alive ping
    { "type": "result", "data": { "markers": [{name,value,unit,referenceRange,status,interpretation}],
        "summary": "...", "recommendations": [...], "urgentFlags": [...], "disclaimer": "..." } }
    { "type": "error", "error": "..." }
  status: "normal"|"low"|"high"|"critical_low"|"critical_high"

POST /api/ai/compare-photos
  Request: { "userId": "...", "goal": "lose_fat" }
  Needs 2+ photos at least 21 days apart. Returns { eligible: false } if not ready.
  200: { eligible: true, daysApart: 28, rating: "moderate", areasImproved: [...], coachNote: "...", engineSignal: "improving" }

## CHECK-IN ENDPOINTS

POST /api/check-in
  Request: {
    "userId": "user_1234567890_abc1234", "goal": "lose_fat",
    "mealAdherence": 90, "cardioAdherence": 85, "trainingAdherence": 90, "stepsAdherence": 80,
    "clothesFit": "looser",          // "much_looser"|"looser"|"same"|"tighter"|"much_tighter"
    "lookLeaner": "yes",             // "yes"|"no"|"unsure"
    "waistTrend": "smaller",         // "smaller"|"same"|"larger"
    "hunger": "satisfied",           // "satisfied"|"slightly_hungry"|"very_hungry"
    "energy": "high",                // "high"|"moderate"|"low"|"very_low"
    "sleepQuality": "good",          // "great"|"good"|"poor"|"terrible"
    "stress": "low",                 // "low"|"moderate"|"high"|"very_high"
    "digestion": "normal",           // "normal"|"sluggish"|"bloated"|"issues"
    "bloating": "none",              // "none"|"mild"|"moderate"|"severe"
    "waterRetention": "none",        // "none"|"mild"|"moderate"|"significant"
    "trainingPerformance": "improving", // "improving"|"maintaining"|"declining"
    "symptomsReported": "none"       // "none"|"fatigue"|"soreness"|"mood_changes"|"other"
  }
  201: { "action": "adjust_diet", "reason": "...", "recommendation": "...",
          "calorieDelta": -100, "cardioSessionsDelta": 1, "coachReviewNeeded": false,
          "weightTrend": { "direction": "up", "avgWeeklyChange": 0.4 },
          "checkInId": 42, "date": "2026-05-05" }
  action: "hold"|"adjust_diet"|"adjust_cardio"|"adjust_diet_or_cardio"|"adherence_focus"|"coach_review"
  IMPORTANT: Only show Approve/Reject when action is "adjust_diet", "adjust_cardio", or "adjust_diet_or_cardio"
  IMPORTANT: Adherence avg must be >= 85% to trigger any adjustment

POST /api/check-in/apply-adjustment
  Nutrition: { "adjustmentType": "nutrition", "userId": "...",
               "currentCalories": 2040, "calorieDelta": -100,
               "currentProtein": 158, "currentCarbs": 200, "currentFat": 70 }
  200: { "calories": 1940, "protein": 158, "carbs": 185, "fat": 68 }
  Server saves to DB automatically.

  Cardio: { "adjustmentType": "cardio", "userId": "...",
             "currentSessionsPerWeek": 3, "cardioSessionsDelta": 1,
             "cardioType": "mixed", "goal": "lose_fat", "sex": "male", "age": 35, "weightLbs": 185, "activityLevel": "moderate" }
  200: { ...new CardioPlan }
  Server saves to DB automatically.

GET /api/check-in/history?userId=:userId
  200: [ last 12 check-ins, newest first ]

## OTHER ENDPOINTS

GET  /api/nutrition/barcode/:barcode   -- Open Food Facts lookup
GET  /api/nutrition/logs?userId=&date= -- food log entries
POST /api/nutrition/logs               -- log a food item
DEL  /api/nutrition/logs/:id           -- delete food log

GET  /api/workouts?userId=             -- saved workout programs
POST /api/workouts                     -- save new program (deactivates old ones)

GET  /api/progress/photos?userId=      -- progress photos from DB
POST /api/progress/photos              -- save photo { userId, date, photoUri: base64, label? }
DEL  /api/progress/photos/:id          -- delete photo`,
  },
  {
    id: "s5",
    title: "Section 5 — All 11 Screens",
    desc: "Every screen with exact logic, pickers, API calls, and edge cases",
    content: `# Advanced Vitality — Mobile App Reference (Section 5 of 5)

## SCREEN 1: Access (unauthenticated launch screen)
Two tabs:

NEW PATIENT:
  - Text field: "Enter access code"
  - POST /api/auth/validate-code  →  success: go to Onboarding

RETURNING PATIENT:
  - Username field + Password field (secure)
  - POST /api/auth/login  →  success: go to Home
  - Error: show "Invalid username or password"

## SCREEN 2: Onboarding (6 steps, new patients only)
Step 1 — Name: full name
Step 2 — Body Stats: weight (lbs), height (ft+in), body fat % (optional)
Step 3 — Goal picker:
  Lose Fat (lose_fat) | Build Muscle (build_muscle) | Maintain (maintain) | Body Recomp (recomp)
Step 4 — Activity Level picker:
  Sedentary (sedentary) | Lightly Active (light) | Moderately Active (moderate) | Active (active) | Very Active (very_active)
Step 5 — Equipment picker:
  Full Gym (full_gym) | Home Gym (home_gym) | Bodyweight Only (bodyweight)
Step 6 — Create Account:
  Username (min 3 chars, note it's stored lowercase), Password (min 6 chars), Confirm Password
  POST /api/auth/register  →  success: go to Home

## SCREEN 3: Home (dashboard)
- "Good morning/afternoon/evening, [name]"
- Calorie target card: nutritionPlan.calories / goal
- Weight trend card (latest weight vs goal)
- Quick-nav cards: Nutrition, Workouts, Cardio, Progress, Check-In, Supplements, Labs

## SCREEN 4: Nutrition
IF no plan:
  Setup card: meals/day (3|4|5), diet style, shakes toggle, scoops per shake (1|1.5|2)
  "Generate Plan" → POST /api/ai/nutrition → save via PUT /api/users/:id

IF calorieOverride=true on plan:
  Amber banner: "Check-In Adjustment Active — your target is X kcal"
  "Rebuild at X kcal" button → POST /api/ai/nutrition with customCalories/Protein/Carbs/Fat
  "Reset to original calories" link → remove calorieOverride flag, recalc from TDEE

Plan view:
  - Daily macro bars: calories (teal), protein (green), carbs (amber), fat (rose)
  - Meal list: name, time, total cal — tap to expand food list
  - Each food item: name, portion, macros — tap to swap (POST /api/ai/nutrition/regenerate-meal)
  - Gear icon in header → rebuild settings panel → Rebuild button
  - "Refresh All Meals" → POST /api/ai/nutrition/refresh-meals
  - "Rebalance Remaining" (after marking meals eaten) → POST /api/ai/rebalance-meals

## SCREEN 5: Workouts
IF no plan:
  Setup: days/week (3-6), equipment → "Generate Plan" → POST /api/ai/workout → save
Plan view:
  - Program name, description
  - Workout days list → tap → exercise list (sets, reps, rest, form tip)
  - "Regenerate Program" button

## SCREEN 6: Cardio
IF no plan:
  Setup: days/week, cardio type (Steps|Zone 2|LISS|Mixed|HIIT) → "Generate Plan" → POST /api/ai/cardio → save
Plan view:
  - Step goal badge (e.g. 9,000 steps/day)
  - Session cards: day, type, duration, intensity, description, cals burned
  - HIIT protocol card if hiitProtocol is not null
  - Weekly stats, tips
  - "Regenerate Plan" button

## SCREEN 7: Progress
- Line chart: weight entries (date x-axis, weight y-axis)
- "Log Weight" → date picker + weight + notes → POST /api/users/:id/weight-entries
- Entry list with delete buttons → DELETE /api/users/:id/weight-entries/:id
- Progress photos grid:
  Camera/library to add → POST /api/progress/photos with base64 photoUri
  Long-press to delete → DELETE /api/progress/photos/:id
  "AI Compare" (only if 2+ photos at least 3 weeks apart) → POST /api/ai/compare-photos
  Shows: rating badge, coach note, areas improved/unchanged

## SCREEN 8: Supplements
IF no plan:
  "Get My Supplement Plan" → POST /api/ai/supplements → save via PUT /api/users/:id
Plan view:
  Essential → Recommended → Optional sections
  Each card: name, brand, dosage, timing, benefit, priority badge
  "Buy at ScoobyHealth.com" → opens supplement.url
  Discount banner: "Use code SCOOBY10 for 10% off"
  Disclaimer at bottom. "Regenerate" button.

## SCREEN 9: Weekly Check-In (3 steps)
Step 1 — Adherence sliders (0-100% each):
  Meal Plan | Cardio | Weight Training | Step Goal
  Show % value. Note: "85%+ average required to trigger plan adjustments"

Step 2 — Body changes (pickers):
  Clothes fit, Looking leaner, Waist trend
  Hunger, Energy, Sleep, Stress, Digestion, Bloating, Water retention, Performance, Symptoms

Step 3 — Results:
  POST /api/check-in → show result card
  If action = adjust_diet / adjust_cardio / adjust_diet_or_cardio:
    Green Approve → POST /api/check-in/apply-adjustment → navigate to Nutrition or Cardio
    Red Reject → dismiss
  If action = hold / adherence_focus / coach_review:
    Show info card only — NO approve/reject buttons

## SCREEN 10: Lab Analyzer
- Textarea: paste lab report text
- Lab type dropdown: hormone panel | metabolic panel | lipid panel | CBC | thyroid panel | other
- "Analyze Labs" → POST /api/ai/analyze-labs (SSE stream via EventSource)
- Loading: "Analyzing your labs..." spinner
- Results: summary, marker list with status badges, urgent flags, recommendations, disclaimer
  Badge colors: normal=green, low=yellow, high=orange, critical=red
- "Clear" button to reset

## SCREEN 11: More / Settings
- Avatar (tap to change) + Name + @username
- Profile stats: age, weight, height, goal, activity, equipment
- "Edit Profile" form → PUT /api/users/:userId
- Check-In History → GET /api/check-in/history?userId=...
  Shows: date, action taken, recommendation
- "Sign Out" → POST /api/auth/logout → Access screen`,
  },
  {
    id: "cA",
    title: "Code A — Check-In Decision Engine",
    desc: "Exact logic: adherence gate, red flags, goal-specific hold/adjust rules",
    content: `// FULL SOURCE: artifacts/api-server/src/lib/checkInEngine.ts
// Called by POST /api/check-in — pure TypeScript, no network calls

export interface WeightTrend {
  isLosingAtTargetRate: boolean;
  noLossForTwoWeeks: boolean;
  trendingDown: boolean;
  trendingUpForTwoWeeks: boolean;
  isStable: boolean;
  slightlyUp: boolean;
  trendingDownTooFast: boolean;
  gainingAtTargetRate: boolean;
  notGainingForTwoWeeks: boolean;
  gainingTooFast: boolean;
}

export interface CheckInInput {
  mealAdherence: number;
  cardioAdherence: number;
  trainingAdherence: number;
  stepsAdherence: number;
  clothesFit?: string;
  lookLeaner?: boolean;
  waistTrend?: string;
  hunger?: string;
  energy?: string;
  sleepQuality?: string;
  stress?: string;
  digestion?: string;
  bloating?: boolean;
  waterRetention?: boolean;
  trainingPerformance?: string;
  symptomsReported?: boolean;
}

export interface DecisionResult {
  action: string;
  changeType?: string;
  reason: string;
  recommendation: string;
  coachReviewNeeded: boolean;
  calorieDelta?: number;
  cardioSessionsDelta?: number;
}

export function calcWeightTrend(
  entries: Array<{ date: string; weightLbs: number | string }>,
): WeightTrend {
  const noData: WeightTrend = {
    isLosingAtTargetRate: false, noLossForTwoWeeks: false, trendingDown: false,
    trendingUpForTwoWeeks: false, isStable: true, slightlyUp: false,
    trendingDownTooFast: false, gainingAtTargetRate: false,
    notGainingForTwoWeeks: true, gainingTooFast: false,
  };
  if (!entries || entries.length < 2) return noData;
  const sorted = [...entries]
    .map(e => ({ date: new Date(e.date), w: Number(e.weightLbs) }))
    .filter(e => !isNaN(e.w) && !isNaN(e.date.getTime()))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  if (sorted.length < 2) return noData;
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
  const window = sorted.filter(e => e.date >= twoWeeksAgo);
  const pool = window.length >= 2 ? window : sorted.slice(0, Math.min(4, sorted.length));
  const latest = pool[0].w;
  const oldest = pool[pool.length - 1].w;
  const netChange = latest - oldest;
  const daysDiff = (pool[0].date.getTime() - pool[pool.length - 1].date.getTime()) / (1000 * 60 * 60 * 24);
  const weeksDiff = Math.max(daysDiff / 7, 0.5);
  const weeklyRate = netChange / weeksDiff;
  return {
    isLosingAtTargetRate: weeklyRate <= -0.5 && weeklyRate >= -1.5,
    noLossForTwoWeeks: netChange >= -0.25,
    trendingDown: weeklyRate < -0.25,
    trendingUpForTwoWeeks: weeklyRate > 0.5 && daysDiff >= 10,
    isStable: Math.abs(netChange) <= 1.5,
    slightlyUp: weeklyRate > 0.2 && weeklyRate <= 1.0,
    trendingDownTooFast: weeklyRate < -1.5,
    gainingAtTargetRate: weeklyRate >= 0.25 && weeklyRate <= 0.75,
    notGainingForTwoWeeks: weeklyRate < 0.25,
    gainingTooFast: weeklyRate > 0.75,
  };
}

function calcAdherence(c: CheckInInput): number {
  return (c.mealAdherence + c.cardioAdherence + c.trainingAdherence + c.stepsAdherence) / 4;
}

function hasRedFlags(c: CheckInInput): boolean {
  return (
    c.sleepQuality === "very_poor" || c.energy === "very_low" || c.hunger === "extreme" ||
    c.trainingPerformance === "significantly_worse" ||
    c.digestion === "severe_bloating_or_constipation" ||
    c.stress === "very_high" || c.symptomsReported === true
  );
}

function fatLossLogic(t: WeightTrend, c: CheckInInput): DecisionResult {
  if (t.isLosingAtTargetRate)
    return { action: "hold", reason: "Losing weight at target rate", recommendation: "No changes needed — you're right on track", coachReviewNeeded: false };
  if (c.clothesFit === "looser" || c.lookLeaner || c.waistTrend === "down")
    return { action: "hold", reason: "Fat loss occurring without scale movement", recommendation: "Hold your plan — body composition is improving", coachReviewNeeded: false };
  if (c.bloating || c.waterRetention || c.sleepQuality === "poor" || c.stress === "high")
    return { action: "hold", reason: "Water retention likely masking real progress", recommendation: "Hold and reassess next week once inflammation clears", coachReviewNeeded: false };
  if (t.noLossForTwoWeeks) {
    if (c.hunger === "high" || c.energy === "low" || c.trainingPerformance === "worse")
      return { action: "adjust_cardio", reason: "Plateau with signs calories are already low", recommendation: "Add one low-intensity cardio session per week before cutting calories further", coachReviewNeeded: false, cardioSessionsDelta: 1 };
    return { action: "adjust_diet", reason: "True plateau — no water retention or biofeedback signals", recommendation: "Reduce daily calories by 100 kcal to break the plateau", coachReviewNeeded: false, calorieDelta: -100 };
  }
  return { action: "hold", reason: "Trend too early to judge", recommendation: "Stay consistent and reassess next week", coachReviewNeeded: false };
}

function maintenanceLogic(t: WeightTrend, _c: CheckInInput): DecisionResult {
  if (t.isStable)
    return { action: "hold", reason: "Weight is stable", recommendation: "No changes needed", coachReviewNeeded: false };
  if (t.trendingDown)
    return { action: "adjust_diet", reason: "Unintentional weight loss occurring", recommendation: "Increase daily calories by 75 kcal to prevent further loss", coachReviewNeeded: false, calorieDelta: +75 };
  if (t.trendingUpForTwoWeeks)
    return { action: "adjust_diet_or_cardio", reason: "Consistent upward weight trend", recommendation: "Either reduce calories by 75 kcal or add 2 cardio sessions per week", coachReviewNeeded: false, calorieDelta: -75, cardioSessionsDelta: 2 };
  return { action: "hold", reason: "Normal weight fluctuation", recommendation: "Monitor another week before acting", coachReviewNeeded: false };
}

function recompLogic(t: WeightTrend, c: CheckInInput): DecisionResult {
  if (t.isStable && (c.waistTrend === "down" || c.lookLeaner) && c.trainingPerformance !== "worse")
    return { action: "hold", reason: "Classic recomp — stable weight with improving body composition", recommendation: "No changes — this is exactly what successful recomp looks like", coachReviewNeeded: false };
  if (t.slightlyUp && c.trainingPerformance === "better")
    return { action: "hold", reason: "Slight weight gain with better performance suggests muscle gain", recommendation: "Hold plan — this is a positive sign", coachReviewNeeded: false };
  if (t.trendingDownTooFast)
    return { action: "adjust_diet", reason: "Losing weight too fast — risking muscle loss", recommendation: "Increase calories by 75 kcal to protect lean mass", coachReviewNeeded: false, calorieDelta: +75 };
  if (t.trendingUpForTwoWeeks && c.waistTrend === "up")
    return { action: "adjust_diet_or_cardio", reason: "Fat gain occurring — waist and weight both trending up", recommendation: "Reduce calories by 75 kcal or add 1 cardio session per week to stop fat accumulation", coachReviewNeeded: false, calorieDelta: -75, cardioSessionsDelta: 1 };
  return { action: "hold", reason: "Recomp is a slow process", recommendation: "Stay consistent — reassess in 2 weeks", coachReviewNeeded: false };
}

function muscleGainLogic(t: WeightTrend, c: CheckInInput): DecisionResult {
  if (t.gainingAtTargetRate)
    return { action: "hold", reason: "Gaining at the ideal rate for muscle growth", recommendation: "No changes needed", coachReviewNeeded: false };
  if (t.notGainingForTwoWeeks)
    return { action: "adjust_diet", reason: "Scale not moving — likely in too small a surplus", recommendation: "Increase daily calories by 125 kcal to jumpstart growth", coachReviewNeeded: false, calorieDelta: +125 };
  if (t.gainingTooFast)
    return { action: "adjust_diet", reason: "Gaining too quickly — likely accumulating excess fat", recommendation: "Reduce calories by 75 kcal to slow the rate of gain", coachReviewNeeded: false, calorieDelta: -75 };
  if (c.digestion === "severe_bloating_or_constipation" || c.digestion === "poor")
    return { action: "coach_review", reason: "Digestive issues limiting food intake", recommendation: "Resolve digestion before increasing food volume", coachReviewNeeded: true };
  return { action: "hold", reason: "Monitor trend", recommendation: "Reassess next week with more data", coachReviewNeeded: false };
}

export function generateWeeklyAdjustment(
  goal: string,
  weightTrend: WeightTrend,
  checkIn: CheckInInput,
): DecisionResult {
  const adherence = calcAdherence(checkIn);
  if (adherence < 85) {
    return {
      action: "hold",
      changeType: "adherence",
      reason: \`Adherence is \${Math.round(adherence)}% — below the 85% threshold\`,
      recommendation: "Focus on consistency before adjusting calories or cardio. No plan change will work without adherence.",
      coachReviewNeeded: false,
    };
  }
  if (hasRedFlags(checkIn)) {
    return {
      action: "coach_review",
      changeType: "review",
      reason: "Red flags detected in biofeedback (sleep, stress, digestion, energy, or symptoms)",
      recommendation: "Coach should review your data before any adjustments are made",
      coachReviewNeeded: true,
    };
  }
  switch (goal) {
    case "lose_fat":     return fatLossLogic(weightTrend, checkIn);
    case "maintenance":  return maintenanceLogic(weightTrend, checkIn);
    case "recomp":       return recompLogic(weightTrend, checkIn);
    case "build_muscle": return muscleGainLogic(weightTrend, checkIn);
    default:
      return { action: "coach_review", reason: "Goal not recognized", recommendation: "Manual review required", coachReviewNeeded: true };
  }
}`,
  },
  {
    id: "cB",
    title: "Code B — Auth Route",
    desc: "Full source: validate-code, register, login, logout, me — with all validation rules",
    content: `// FULL SOURCE: artifacts/api-server/src/routes/auth.ts

import { eq } from "drizzle-orm";
import { Router, type Request, type Response } from "express";
import bcrypt from "bcrypt";
import { db } from "@workspace/db";
import { usersTable, weightEntriesTable } from "@workspace/db";
import brand from "../brand.config.js";

const router = Router();
const ACCESS_CODE = brand.accessCode;  // "advancedvitality123"
const SALT_ROUNDS = 10;

declare module "express-session" {
  interface SessionData { userId: string; }
}

router.post("/auth/validate-code", (req: Request, res: Response) => {
  const { code } = req.body;
  if (!code || code.trim().toLowerCase() !== ACCESS_CODE) {
    return res.status(400).json({ error: "Invalid access code" });
  }
  return res.json({ valid: true });
});

router.post("/auth/register", async (req: Request, res: Response) => {
  try {
    const { username, password, profile } = req.body;
    if (!username || username.trim().length < 3)
      return res.status(400).json({ error: "Username must be at least 3 characters" });
    if (!password || password.length < 6)
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    if (!profile)
      return res.status(400).json({ error: "Profile data required" });

    const existing = await db.select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.username, username.trim().toLowerCase()))
      .limit(1);
    if (existing.length > 0)
      return res.status(400).json({ error: "Username already taken" });

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const userId = \`user_\${Date.now()}_\${Math.random().toString(36).slice(2, 9)}\`;

    const [user] = await db.insert(usersTable).values({
      id: userId,
      username: username.trim().toLowerCase(),
      passwordHash,
      name: profile.name,
      age: Number(profile.age),
      sex: profile.sex,
      weightLbs: String(profile.weightLbs),
      heightFt: Number(profile.heightFt),
      heightIn: Number(profile.heightIn),
      bodyFatPercent: String(profile.bodyFatPercent),
      goal: profile.goal,
      activityLevel: profile.activityLevel,
      equipment: profile.equipment,
      isPremium: true,    // ALL registered users get isPremium = true
    }).returning();

    req.session.userId = user.id;
    const { passwordHash: _ph, ...safe } = user;
    return res.json({ user: safe, weightEntries: [] });
  } catch (err: any) {
    req.log?.error({ err }, "Registration failed");
    return res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/auth/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username and password required" });

    const [user] = await db.select()
      .from(usersTable)
      .where(eq(usersTable.username, username.trim().toLowerCase()))
      .limit(1);
    if (!user || !user.passwordHash)
      return res.status(401).json({ error: "Invalid username or password" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match)
      return res.status(401).json({ error: "Invalid username or password" });

    req.session.userId = user.id;

    const weightEntries = await db.select()
      .from(weightEntriesTable)
      .where(eq(weightEntriesTable.userId, user.id))
      .orderBy(weightEntriesTable.createdAt);

    const { passwordHash: _ph, ...safe } = user;
    return res.json({ user: safe, weightEntries });
  } catch (err: any) {
    req.log?.error({ err }, "Login failed");
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/auth/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie("av.sid");
    res.json({ ok: true });
  });
});

router.get("/auth/me", async (req: Request, res: Response) => {
  try {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const [user] = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);
    if (!user) return res.status(401).json({ error: "User not found" });

    const weightEntries = await db.select()
      .from(weightEntriesTable)
      .where(eq(weightEntriesTable.userId, userId))
      .orderBy(weightEntriesTable.createdAt);

    const { passwordHash: _ph, ...safe } = user;
    return res.json({ user: safe, weightEntries });
  } catch (err: any) {
    req.log?.error({ err }, "Session check failed");
    return res.status(500).json({ error: "Session check failed" });
  }
});

export default router;

// ── SESSION CONFIG (in app.ts / server entry) ──
// app.use(session({
//   name: "av.sid",
//   secret: process.env.SESSION_SECRET,
//   store: new PgSession({ pool, tableName: "session" }),
//   resave: false,
//   saveUninitialized: false,
//   cookie: {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
//     maxAge: 30 * 24 * 60 * 60 * 1000,
//   },
// }));
//
// CRITICAL CLIENT NOTES:
// 1. Always normalize username to lowercase before sending
// 2. Add credentials: "include" to EVERY fetch call
// 3. On 401 from any route → redirect to /access
// 4. weightLbs and bodyFatPercent return as strings — use Number() before math`,
  },
  {
    id: "cC",
    title: "Code C — AI Nutrition & Workout (ai.ts part 1)",
    desc: "Macro formula, diet styles, shake rules, meal regeneration, workout generation",
    content: `// SOURCE: artifacts/api-server/src/routes/ai.ts (part 1)

// ── MACRO CALCULATION FORMULA ──
// Mifflin-St Jeor BMR:
//   Male:   10*weightKg + 6.25*heightCm - 5*age + 5
//   Female: 10*weightKg + 6.25*heightCm - 5*age - 161
// TDEE = BMR * activityMultiplier
//   sedentary=1.2, light=1.375, moderate=1.55, active=1.725, very_active=1.9
//
// Goal calorie targets:
//   lose_fat:     calories = tdee * 0.80  (20% deficit)
//   build_muscle: calories = tdee * 1.10  (10% surplus)
//   recomp:       calories = tdee * 0.95  (slight deficit)
//   maintain:     calories = tdee
//
// Protein per lb of bodyweight:
//   lose_fat / recomp:    male 1.25 g/lb,  female 1.0 g/lb
//   build_muscle:         male 1.4 g/lb,   female 1.2 g/lb
//   maintain:             male 1.25 g/lb,  female 1.0 g/lb
//
// Fat % of calories:
//   lose_fat / recomp: 25%    build_muscle / maintain: 28%
//
// carbs = (calories - protein*4 - fat*9) / 4
// If customCalories/Protein/Carbs/Fat provided → skip all calculation, use custom values

// ── DIET STYLE MACRO OVERRIDES ──
//   balanced:    no changes (diverse whole foods)
//   low_carb:    carbs capped at 100g, fat fills remainder
//   low_fat:     fat = 18% of calories (min 25g), carbs fill remainder
//   ketogenic:   carbs = 5% of calories (min 20g), protein * 0.7, fat fills rest
//   plant_based: macros unchanged, ONLY plant proteins (tofu, tempeh, legumes, etc.)

// ── MEAL NAMES BY COUNT ──
//   3 meals: Breakfast, Lunch, Dinner
//   4 meals: Breakfast, Lunch, Afternoon Snack, Dinner
//   5 meals: Breakfast, Mid-Morning Snack, Lunch, Afternoon Snack, Dinner

// ── PROTEIN SHAKE INTEGRATION (NuEthix ISO Perfect Protein) ──
//   Macros per scoop: 120 cal, 25g protein, 2g carbs, 2g fat
//   scoopsPerShake "1"=30g, "1.5"=45g, "2"=60g
//   Shake goes in snack slots first, otherwise in non-breakfast/non-dinner slots
//   isShake: true on that meal object
//   Shake REPLACES meal protein — no chicken/fish/meat/eggs in that meal
//   Real food fills the remaining calorie/macro budget alongside the shake
//   Meal keeps its original name (not renamed to "Protein Shake")

// ── POST /api/ai/nutrition — AI RULES ──
//   Server ALWAYS overrides AI macro numbers with server-calculated values
//   AI is only trusted for food selection and portions
//   Response always has exact server-calculated: calories, protein, carbs, fat, tdee, deficit

// ── POST /api/ai/nutrition/refresh-meals ──
//   Gets entirely different food choices for the same macro targets
//   Focus on microbiome diversity:
//     - Include at least one fermented food (kefir, kimchi, yogurt, miso, tempeh)
//     - Include at least one high-fiber food (legumes, cruciferous veg, seeds)
//     - Use different proteins than listed in avoidFoods
//     - Colorful vegetables for polyphenols

// ── POST /api/ai/nutrition/regenerate-meal ──
//   removedItems rule: AI increases portions of REMAINING foods to hit macro targets
//   rather than substituting a similar food. Never adds the removed item back.
//   If a carb was removed → increase primary carb portion
//   If a protein was removed → increase other proteins or carb portion
//   If a fat was removed → increase remaining fat or add small fat (1 tsp oil)
//   Total meal macros always = targetCalories/Protein/Carbs/Fat (server enforces)

// ── POST /api/ai/rebalance-meals ──
//   Used when user marks some meals as eaten and wants remaining meals adjusted
//   lockedMeals = already eaten (their macros subtracted from daily budget)
//   mealsToRebalance = upcoming meals (split remaining budget among these)
//   remainingBudget = dailyTargets - sum(lockedMeals macros)
//   AI distributes remaining budget across mealsToRebalance proportionally

// ── POST /api/ai/workout ──
//   Model: gpt-5.1 with response_format: json_object
//   Returns: { name, description, daysPerWeek, durationWeeks: 8, days[], tips[] }
//   Each day: { day, name, focus, exercises[] }
//   Each exercise: { name, sets, reps (e.g. "8-10"), rest (e.g. "90s"), notes }
//   Equipment maps: full_gym = all machines, home_gym = dumbbells+barbell, bodyweight = no equipment`,
  },
  {
    id: "cD",
    title: "Code D — AI Cardio, Supplements, Food Scan (ai.ts part 2)",
    desc: "cardioType rules, NuEthix supplement selection logic, food photo scanner",
    content: `// SOURCE: artifacts/api-server/src/routes/ai.ts (part 2)

// ── POST /api/ai/cardio — cardioType rules ──
//
//   "steps":
//     NO structured gym sessions. ONLY daily step goals + post-meal walks.
//     stepGoal: 8,000–12,000/day calibrated to weight/goal
//     Sessions = walk/movement habits (post-dinner walk, parking farther, standing breaks)
//     intensity always "low". hiitProtocol: null
//
//   "zone2":
//     True Zone 2 ONLY (60–70% max HR, conversational pace, nasal breathing)
//     Sessions 40–60 min on treadmill/bike/elliptical/rowing
//     NO HIIT whatsoever. hiitProtocol: null
//     Include step goal for daily NEAT
//
//   "liss":
//     Low Intensity Steady State — incline treadmill, bike, elliptical at easy pace
//     Sessions 30–60 min. No HIIT. hiitProtocol: null
//
//   "mixed":
//     HIIT max 2x/week (sprints, bike intervals, jump rope)
//     LISS on alternating days (steady low-intensity cardio)
//     hiitProtocol: { work, rest, rounds, exercises[] }
//     Include step goal for NEAT
//
//   "hiit":
//     High intensity intervals 2–3 days/week max, recovery days between
//     Detailed hiitProtocol with work/rest/rounds/exercises
//     Include step goal for NEAT
//
// Returns: { weeklyPlan[], stepGoal, weeklyCardioMinutes, estimatedWeeklyCaloriesBurned, hiitProtocol, tips[], notes }
// weeklyPlan item: { day, type, duration, intensity, description, caloriesBurned }

// ── POST /api/ai/supplements — selection rules ──
//   STRICT: ALWAYS NuEthix products. Never generic brands.
//   All buy links go to scoobyhealth.com (NOT nuethix.com)
//
//   Fat loss / GLP-1 patients:
//     ESSENTIAL: Thyro-Boost + Liposomal L-Carnitine
//     RECOMMENDED: GDA-MAX Pro
//
//   Muscle building:
//     ESSENTIAL: Nu-Creatine
//     RECOMMENDED: Nu-Glutamine + GDA-MAX Pro
//
//   Female HRT:
//     ESSENTIAL: Estro-Cort + (Nu-Woman if age 40+)
//     RECOMMENDED: DHEA if age 35+
//
//   Male HRT:
//     ESSENTIAL: DHEA Capsules + Nu-D3+K2
//
//   All patients always get:
//     RECOMMENDED: Nu-D3+K2 + Prosorb+ Magnesium
//
//   High cortisol/stress: add Ashwagandha KSM-66 + Cort-Eaze
//   Gut/bloating issues: add Bloat-Eaze Pro + Flora-Protect
//
//   priority: "essential" | "recommended" | "optional"

// NUETHIX PRODUCT CATALOG (all from scoobyhealth.com):
//   Thyro-Boost              scoobyhealth.com/products/thyro-boost
//   Liposomal L-Carnitine    scoobyhealth.com/products/liposomal-l-carnitine
//   Nu-Creatine              scoobyhealth.com/products/nu-creatine
//   Nu-D3 + K2               scoobyhealth.com/products/nu-d3-k2-and-reishi
//   Nu-Glutamine             scoobyhealth.com/products/nu-glutamine
//   GDA-MAX Pro              scoobyhealth.com/products/gda-max-pro
//   Ashwagandha KSM-66       scoobyhealth.com/products/ashwaganda-ksm-66
//   Herbal Adrena+           scoobyhealth.com/products/herbal-adrena
//   Prosorb+ Magnesium       scoobyhealth.com/products/prosorb-magnesium-flavored
//   Fatty Acids Pro          scoobyhealth.com/products/fatty-acids-pro
//   Medipure DS              scoobyhealth.com/products/medipure
//   DHEA Capsules            scoobyhealth.com/products/dhea-capsules
//   Estro-Cort               scoobyhealth.com/products/estro-cort
//   Nu-Woman                 scoobyhealth.com/products/nu-woman
//   Cort-Eaze                scoobyhealth.com/products/cort-eaze
//   Bloat-Eaze Pro           scoobyhealth.com/products/bloat-eaze-pro
//   Nu-Multi                 scoobyhealth.com/products/nu-multi
//   Flora-Protect            scoobyhealth.com/products/flora-protect
//   NU-LYTES                 scoobyhealth.com/products/essential-energy-bcaa-eaa-keto-salts-copy

// ── POST /api/ai/scan-food ──
//   Model: gpt-4o (vision)
//   Body: { imageBase64: "data:image/jpeg;base64,..." }
//   Lists ALL visible foods including sauces, oils, dressings, drinks, condiments
//   Specific portions: oz, grams, cups, pieces
//   Rule: protein*4 + carbs*4 + fat*9 ≈ calories
//   Returns: { items: [{item, portion, calories, protein, carbs, fat}],
//              totals: {calories, protein, carbs, fat},
//              confidence: "low"|"medium"|"high", notes: "..." }

// ── POST /api/ai/analyze-labs — SSE STREAM ──
//   Model: gpt-4.1-mini with streaming
//   Body max: 15,000 chars (server truncates)
//   Emits "progress" event every 25 chunks to keep proxy alive
//   Final: "result" event with full analysis
//   Use EventSource or SSE client — NOT regular fetch/axios
//   status values: "normal"|"low"|"high"|"critical_low"|"critical_high"

// ── POST /api/ai/compare-photos ──
//   Model: gpt-4o (vision)
//   Reads progress photos from DB (needs 2+ photos, oldest at least 21 days before newest)
//   Sends oldest photo as LEFT image, newest as RIGHT image to GPT-4o
//   rating: "significant"|"moderate"|"minimal"|"none"|"regression"
//   engineSignal: "improving"|"stalled"|"regressing"`,
  },
  {
    id: "cJ",
    title: "Code J — Nutrition Screen (full logic)",
    desc: "Setup card, diet style picker, shakes toggle, calorie override banner, daily progress bars, scan plate, meal cards, swap dialog, refresh, rebuild panel",
    content: `// SOURCE: artifacts/web-app/src/pages/Nutrition.tsx (~1332 lines)

// ══════════════════════════════════════════════════════
// PART 1 — EMPTY STATE (nutritionPlan === null)
// ══════════════════════════════════════════════════════

// Title: "Nutrition" / subtitle: "AI-powered meal plan built for your macros"
// Single setup card with these fields in order:

// 1. MEALS PER DAY (Select):  3 | 4 | 5  (default "3")

// 2. DIET STYLE (custom radio buttons — NOT a <select>):
//    Each option is a full-width tappable row with:
//      label (bold) + description (muted, same line)
//      Selected state: teal border + teal bg + colored checkmark badge
//    Options:
//      balanced    "Balanced"     "Variety of proteins, carbs & fats"
//      low_carb    "Low Carb"     "≤100g carbs · fat fills rest"
//      low_fat     "Low Fat"      "≤18% calories from fat"
//      ketogenic   "Ketogenic"    "~5% carbs · 70% fat"
//      plant_based "Plant-Based"  "No meat, dairy, or eggs"
//    Badge colors: emerald | amber | blue | purple | green

// 3. INCLUDE PROTEIN SHAKES (Toggle switch):
//    Label: "Include Protein Shakes" + subtitle: "NuEthix ISO Perfect Protein"
//    If ON, shows two extra sub-fields:
//      a) Shakes Per Day (Select):
//           "1" → "1 Shake — replaces protein in 1 meal"
//           "2" → "2 Shakes — replaces protein in 2 meals"
//      b) Scoops Per Shake (Select) — auto-suggested based on profile:
//           female → "1"  |  male ≥200lbs or build_muscle → "2"  |  male ≥165lbs → "1.5"  |  else "1"
//           Options: "1 Scoop — 120 cal · 25g protein"
//                    "1½ Scoops — 180 cal · 38g protein"
//                    "2 Scoops — 240 cal · 50g protein"
//           Shows "Suggested for you" badge when selected scoop = suggestedScoops

// 4. CALORIE OVERRIDE AMBER BOX (only if nutritionPlan.calorieOverride===true):
//    "Check-In Adjustment Active" warning
//    Shows adjusted calorie target
//    "Reset to original calories (X kcal)" underline link → handleResetOverride()
//      handleResetOverride: removes calorieOverride flag, recalcs plan.calories = tdee + deficit

// 5. GENERATE BUTTON (full-width, tall):
//    Normal: "Generate My Plan"
//    If calorieOverride: "Rebuild at X kcal"  (with RefreshCw icon)
//    Loading: "Building your plan…" + spinner

// 6. CUSTOM MACROS LINK (only if profile.customCalories):
//    "Using custom macros · Edit" ghost button → /custom-macros


// ══════════════════════════════════════════════════════
// PART 2 — PLAN VIEW (nutritionPlan && dailyMealPlan exist)
// ══════════════════════════════════════════════════════

// HEADER ROW:
//   Left: Title "Today's Fuel"
//         Subtitle: "TDEE: X kcal • Deficit: Y kcal"
//   Right: Two icon buttons:
//     ⚙ Settings → toggles showRebuildPanel
//     ↺ Refresh  → handleRefreshMeals() (spinner when isRefreshing)

// ── REBUILD PANEL (showRebuildPanel=true) ──
// Inline collapsible card with teal border:
//   Same setup fields as empty state (meals/day, diet style, shakes)
//   "Using custom macros · Edit" link if profile.customCalories
//   "Rebuild My Plan" button (or "Rebuild at X kcal" if calorieOverride)
//   X close button top right

// ── AMBER OVERRIDE BANNER (also shown in plan view) ──
// Same "Check-In Adjustment Active" box
// "Rebuild at X kcal" primary button (full width)
// "Reset to original calories" underline link below button

// ── DAILY PROGRESS CARD ──
// Header: "Daily Progress" (tiny caps) + diet style badge (if not balanced)
// 4 progress bars — each shows: "actual / target unit" + colored fill bar
//   Calories  actual = sum of eatenMeals calories   color: bg-primary (teal)
//   Protein   actual = sum of eatenMeals protein    color: bg-blue-500
//   Carbs     actual = sum of eatenMeals carbs      color: bg-amber-400
//   Fat       actual = sum of eatenMeals fat         color: bg-rose-400
// Fill % = min(100, actual/target * 100)
// If no meals eaten yet: hint "Tap ✓ Eaten on each meal as you finish it"

// ── SCAN YOUR PLATE BUTTON ──
// Full-width dashed teal border button: "📷 Scan Your Plate"
// Uses file input with capture="environment" (rear camera on mobile)
// While scanning: spinner + "Analyzing your plate…"
// handleScanPhoto:
//   Reads file → base64 DataURL
//   Shows preview image immediately while scanning
//   POST /api/ai/scan-food { imageBase64: dataUrl }
//   Response: { items: [{ item, portion, calories, protein, carbs, fat }], totals: {...} }

// ── SCAN RESULT CARD (appears below scan button after scan) ──
// Left: thumbnail of scanned photo (64×64)
// Right: scrollable list of detected foods with cal/P/C/F per item
// Bottom section: "Replace a meal with this scan:"
//   Meal picker dropdown (lists all meal names)
//   "Sub It" button → handleReplaceMeal():
//     Replaces chosen meal with scanned food data (marks isScanned: true)
//     Then POST /api/ai/rebalance-meals {
//       dailyTargets, lockedMeals: [scannedMeal],
//       mealsToRebalance: remaining meals, profile }
//     Updates remaining meals (marks isRebalanced: true)
//     If last meal: end-of-day toast showing cal diff vs target
// X button dismisses scan result

// ── ISO SHAKE BANNER (if any meal has isShake:true) ──
// Purple-tinted banner: "NuEthix ISO Perfect Protein included · 120 cal · 25g protein"
// "No Shakes" button → handleSwapToFoodProtein() → runGenerate({...cfg, includeShakes:false})

// ── MEAL CARDS LIST ──
// Each card — COLLAPSED STATE:
//   Left: numbered circle (or green ✓ if eaten) + meal name + time + calories
//   Meal name gets line-through + muted when eaten
//   Badges on name row:
//     [ISO] violet — if meal.isShake
//     [Scanned] cyan — if meal.isScanned
//     [Rebalanced] amber — if meal.isRebalanced
//   Right: "Mark Eaten" / "✓ Eaten" toggle button + chevron
//     Eaten state: green bg, green text, green border
//     "Mark Eaten" stored in localStorage @av/eatenMeals_YYYY-MM-DD
//     Key resets each new day (date string changes)
//   Tap anywhere on header row → expand/collapse

// Each card — EXPANDED STATE (bg-gray-50):
//   Macro pill row: "P: Xg  C: Xg  F: Xg" in white pill
//   Two-column header: "Food" | "Weight of Food"
//   Food list: item name (bold) | portion (muted)
//   microbiomeTip: green leaf icon + tip text (green-tinted box)
//   "↺ Swap Ingredients" dashed outline button (hidden for shake meals)
//     → opens regenTarget dialog for this meal

// ── SWAP INGREDIENTS DIALOG ──
// Triggered: tap "Swap Ingredients" button on expanded meal
// Pre-fills slots by parsing meal.foods with guessCategory():
//   Protein slot: first food categorized as "protein"
//   Carbs slot:   first food categorized as "carb"
//   Fats slot:    first food categorized as "fat"
//   Veggie slots: all "veggie" foods (min 2 slots shown)
//   Fruit slots:  all "fruit" foods (shown if any)
//   Spice slots:  all "spice" foods (shown if any)
// Info box: "Pre-filled with what's in this meal. Edit to swap, clear to let AI pick, or × Remove to exclude."
// Macro targets shown: "Same macros: X kcal  Xg P  Xg C  Xg F"
// Each SwapSlot:
//   Text input (blank = "AI will choose")
//   "Clear (AI picks)" link clears to ""
//   "× Remove" link marks as REMOVED → removed summary pill appears
//   "Undo" button on removed slots
// Removed items pill: "Removed: item1, item2 — Remaining foods will increase in portion"
// Footer: "Cancel" + "Rebuild Meal" buttons
// handleRegenerate → POST /api/ai/nutrition/regenerate-meal {
//   mealName, mealTime, targetCalories, targetProtein, targetCarbs, targetFat,
//   preferredProtein, preferredCarbs, preferredFats,
//   preferredVegetables[], preferredFruits[], preferredSpices[],
//   removedItems[], goal }
// Replaces only that meal in dailyMealPlan.meals[index]
// Toast: "Meal name rebuilt — Built around protein choice"

// handleRefreshMeals():
//   POST /api/ai/nutrition/refresh-meals {
//     calories, protein, carbs, fat, goal, age, sex, mealsPerDay,
//     avoidFoods: first 15 food names from current dailyMealPlan (variety) }
//   Replaces all meals but keeps same macro totals

// "Recalculate Plan" button at bottom:
//   setNutritionPlan(null) + setDailyMealPlan(null) + setActivePlanConfig(null)
//   Returns to empty/setup state

// ══════════════════════════════════════════════════════
// NUTRITION PLAN DATA SHAPE (from API)
// ══════════════════════════════════════════════════════
// nutritionPlan: {
//   calories, protein, carbs, fat,   ← daily targets
//   tdee, deficit,                    ← used for subtitle + reset
//   calorieOverride?: true,           ← set by check-in engine
//   meals: [...]                      ← same as dailyMealPlan.meals
// }
// dailyMealPlan: {
//   calories (or totalCalories), protein (or totalProtein),
//   carbs (or totalCarbs), fat (or totalFat),
//   meals: [{
//     name, time, calories, protein, carbs, fat,
//     foods: [{ item: string, portion: string, calories, protein, carbs, fat }],
//     microbiomeTip?: string,
//     isShake?: boolean,
//     isScanned?: boolean,
//     isRebalanced?: boolean
//   }]
// }`,
  },
  {
    id: "cK",
    title: "Code K — Progress Screen (FULL SOURCE)",
    desc: "Full Progress.tsx — weight log form, photo upload w/ DB, collapsible guide, 2-col grid, AI eligibility",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Progress.tsx (278 lines)

// PHOTO_RULES constant (used in collapsible guide):
const PHOTO_RULES = [
  { icon: <Clock />, title: "Morning only",
    detail: "Right after waking up — post-bathroom, before food or water. Same hydration state every week." },
  { icon: <MapPin />, title: "Same exact spot",
    detail: "Use a blank wall or bathroom mirror. Mark your feet position with tape if needed. Consistent distance matters." },
  { icon: <Sun />, title: "Even lighting, no flash",
    detail: "Natural light from in front of you — not behind (no silhouettes). Avoid harsh shadows across your body." },
  { icon: <Shirt />, title: "Same clothing every time",
    detail: "Men: shorts only. Women: sports bra + shorts. No baggy clothing — the AI reads body shape, not fabric." },
  { icon: <RotateCcw />, title: "Three angles",
    detail: "Front, right side, back. Relaxed posture — don't flex or suck in. Natural stance gives the most accurate read." },
  { icon: <Sparkles />, title: "Every 4 weeks for AI analysis",
    detail: "The AI compares photos taken at least 3 weeks apart. Weekly uploads are fine, but comparisons run on a 4-week cycle." },
];

export default function Progress() {
  const { state, addWeightEntry, addProgressPhoto, deleteProgressPhoto } = useAppContext();
  const { weightEntries, progressPhotos } = state;
  const [weight, setWeight] = useState("");
  const [showGuide, setShowGuide] = useState(progressPhotos.length === 0); // open for first-time users

  // WEIGHT LOG
  const handleLogWeight = (e) => {
    e.preventDefault();
    if (!weight) return;
    addWeightEntry({ id: crypto.randomUUID(), date: new Date().toISOString(), weightLbs: Number(weight) });
    setWeight("");
    // toast "Weight logged successfully"
  };

  // PHOTO UPLOAD — reads as base64 DataURL, sends to AppContext
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      addProgressPhoto({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        dataUrl: event.target?.result,       // ← becomes photoUri in DB
        weightLbs: weightEntries[0]?.weightLbs,  // attach most recent weight
      });
      // toast "Photo saved successfully"
    };
    reader.readAsDataURL(file);
  };

  // AI ELIGIBILITY CHECK — any 2 photos >= 21 days apart?
  const hasEligiblePair = (() => {
    if (progressPhotos.length < 2) return false;
    const sorted = [...progressPhotos].sort((a, b) => new Date(b.date) - new Date(a.date));
    const cutoff = new Date(sorted[0].date);
    cutoff.setDate(cutoff.getDate() - 21);
    return sorted.some(p => new Date(p.date) <= cutoff);
  })();

  const latestWeight = weightEntries[0]?.weightLbs;  // first entry = newest (sorted desc)

  return (
    <AppLayout>
      {/* PAGE HEADER */}
      {/* h1 "Progress" + p "Track your physical transformation." */}

      {/* WEIGHT LOG CARD */}
      {/* CardHeader: Scale icon + "Log Weight" | right: latestWeight in teal (if exists) */}
      {/* Form: Input type=number step=0.1 h-12 + Button "Log" h-12 px-6 */}
      {/* "View Full History →" link → /weight-history (only if entries.length > 0) */}

      {/* PHOTOS SECTION */}
      {/* Header: Camera icon + "Photos" */}
      {/* If hasEligiblePair: pill badge "✦ AI Ready" (bg-primary/10 text-primary) */}
      {/* Right: Label → hidden file input → trigger on click: "+ Add Photo" */}

      {/* COLLAPSIBLE GUIDE (border-primary/20 bg-primary/5) */}
      {/* Default open when progressPhotos.length === 0 */}
      {/* Toggle button: Info icon + "How to take photos for AI analysis" + chevron up/down */}
      {/* When open: border-t border-primary/10, 6 rules, amber warning box */}
      {/* Amber box: "Why this matters — different angle/shadow can make fat loss look like gain" */}

      {/* PHOTO GRID (grid grid-cols-2 gap-4) — only when photos exist */}
      {/* Each: relative group rounded-xl overflow-hidden aspect-[3/4] */}
      {/*   <img src={photo.dataUrl} object-cover w-full h-full /> */}
      {/*   Bottom gradient overlay: date + weightLbs (if not null) */}
      {/*   Delete btn: top-right, w-8 h-8 rounded-full bg-black/50, opacity-0 group-hover:opacity-100 */}
      {/*   → deleteProgressPhoto(photo.id) */}

      {/* EMPTY STATE (no photos): */}
      {/*   dashed teal border card, Camera icon, "No photos yet" */}
      {/*   "Upload First Photo" button → triggers second hidden file input */}

      {/* AI READY INFO CARD (when hasEligiblePair): */}
      {/*   "Your photos are far enough apart for an AI comparison — run it from the Check-In page." */}
    </AppLayout>
  );
}

// MOBILE NOTES:
// expo-image-picker: launchImageLibraryAsync({ mediaTypes:"Images", base64:true, quality:0.7 })
// Send result.base64 as photoUri to POST /api/progress/photos
// FlatList numColumns={2}, aspectRatio: 3/4 per cell
// Long-press → Alert.alert confirm → deleteProgressPhoto(photo.id)`,
  },
  {
    id: "cL",
    title: "Code L — More / Settings Screen (FULL SOURCE)",
    desc: "Full More.tsx — avatar, name, @username, goal badge, menu links, sign out",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/More.tsx (107 lines)

const GOAL_LABELS = {
  lose_fat: "Lose Fat", build_muscle: "Build Muscle",
  maintain: "Maintain", recomp: "Body Recomposition",
};
const GOAL_COLORS = {
  lose_fat:     { bg: "bg-orange-100", text: "text-orange-700" },
  build_muscle: { bg: "bg-blue-100",   text: "text-blue-700"   },
  maintain:     { bg: "bg-green-100",  text: "text-green-700"  },
  recomp:       { bg: "bg-purple-100", text: "text-purple-700" },
};

export default function More() {
  const { state, logout } = useAppContext();
  const { profile } = state;
  const goalColor = GOAL_COLORS[profile?.goal ?? ""] ?? { bg: "bg-primary/10", text: "text-primary" };

  const links = [
    { title: "My Profile",       subtitle: "Goal, body stats & activity level", icon: User,          href: "/profile",      color: "text-blue-500",    bg: "bg-blue-50"    },
    { title: "Weekly Check-In",  subtitle: "Log weight, energy & sleep",         icon: ClipboardList, href: "/check-in",     color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Supplement Stack", subtitle: "Your personalized stack",            icon: Droplets,      href: "/supplements",  color: "text-blue-500",    bg: "bg-blue-50"    },
    { title: "Lab Analyzer",     subtitle: "Upload & interpret bloodwork",        icon: FileText,      href: "/labs",         color: "text-purple-500",  bg: "bg-purple-50"  },
    { title: "Community",        subtitle: "Connect with other patients",         icon: Users,         href: "/community",    color: "text-orange-500",  bg: "bg-orange-50"  },
  ];

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        {/* LOGO (centered, w-32 h-32) */}
        <div className="flex justify-center pt-2 pb-2">
          <img src={\`\${import.meta.env.BASE_URL}\${brand.logoFile}\`} alt={brand.appName} className="w-32 h-32 object-contain" />
        </div>

        {/* USER HEADER */}
        <div className="flex items-center space-x-4">
          {/* Avatar circle: w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 */}
          {/* Letter: profile.name.charAt(0).toUpperCase() || "A", text-xl font-bold text-primary */}
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20 shrink-0">
            <span className="text-xl font-bold text-primary">{profile?.name?.charAt(0).toUpperCase() || "A"}</span>
          </div>
          <div className="flex-1 min-w-0">
            {/* Name: text-2xl font-bold tracking-tight */}
            <h1 className="text-2xl font-bold tracking-tight">{profile?.name || "Athlete"}</h1>
            {/* @username: text-xs text-muted-foreground mb-1 (only if profile.username exists) */}
            {profile?.username && <p className="text-xs text-muted-foreground mb-1">@{profile.username}</p>}
            <div className="flex items-center gap-2 flex-wrap">
              {/* GOAL BADGE (Link → /profile): Target icon + GOAL_LABELS[goal] + "· Change" */}
              {profile?.goal && (
                <Link href="/profile">
                  <span className={\`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer \${goalColor.bg} \${goalColor.text}\`}>
                    <Target className="w-3 h-3" />
                    {GOAL_LABELS[profile.goal]}
                    <span className="opacity-60 font-normal ml-0.5">· Change</span>
                  </span>
                </Link>
              )}
              {/* PREMIUM BADGE: green dot (animate-pulse) + "Premium" or "Standard Access" */}
              <p className="text-xs font-medium text-accent flex items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-accent mr-1 animate-pulse"></span>
                {profile?.isPremium ? "Premium" : "Standard Access"}
              </p>
            </div>
          </div>
        </div>

        {/* MENU LINKS (space-y-3) */}
        <div className="space-y-3">
          {links.map((link) => (
            <Link key={link.title} href={link.href}>
              <Card className="hover:bg-gray-50/50 transition-colors cursor-pointer border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Icon container: w-10 h-10 rounded-xl */}
                    <div className={\`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 \${link.bg} \${link.color}\`}>
                      <link.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{link.title}</p>
                      <p className="text-xs text-muted-foreground">{link.subtitle}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* SIGN OUT (pt-6 border-t) */}
        {/* Button variant="ghost" w-full text-destructive hover:bg-destructive/5 */}
        <div className="pt-6 border-t border-border">
          <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/5 hover:text-destructive" onClick={logout}>
            Sign Out
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}`,
  },
  {
    id: "cM",
    title: "Code M — Workouts Screen",
    desc: "Setup (days/week, equipment), generate AI program, collapsible day cards with exercises, trainer notes, data shape",
    content: `// SOURCE: artifacts/web-app/src/pages/Workouts.tsx

// ══════════════════════════════════════════════════════
// EMPTY STATE (activeWorkout === null)
// ══════════════════════════════════════════════════════
// Title: "Training" / subtitle: "Let's build your perfect program."
//
// Setup card (single card, p-6, space-y-6):
//
// 1. DAYS PER WEEK (Select, h-12):
//    Options: 2 Days | 3 Days | 4 Days | 5 Days | 6 Days
//    Default: "4"
//
// 2. EQUIPMENT AVAILABLE (Select, h-12):
//    "full_gym"   → "Full Commercial Gym"
//    "home_gym"   → "Home Gym"
//    "bodyweight" → "Bodyweight Only"
//    Default: profile.equipment ?? "full_gym"
//
// 3. "Generate AI Program" button (w-full h-12, large):
//    Dumbbell icon | Loading: spinner + no label change
//    → handleGenerate()
//
// handleGenerate():
//   setIsGenerating(true)
//   POST /api/ai/workout via useGenerateWorkout hook:
//   { userId, age, sex, weightLbs, bodyFatPercent,
//     goal, activityLevel, daysPerWeek: parseInt(daysPerWeek), equipment }
//   On success: setActiveWorkout(program)
//     → stored in localStorage @av/activeWorkout
//     → also persisted to DB via PUT /api/users/:id { activeWorkout: val }
//   On error: toast "Failed to generate program"

// ══════════════════════════════════════════════════════
// ACTIVE WORKOUT VIEW
// ══════════════════════════════════════════════════════
// HEADER ROW:
//   Left: program.name (h1, 3xl bold)
//         subtitle: "{daysPerWeek} Days/Week • {durationWeeks} Weeks"
//   Right: "New" outline button (size sm) → setActiveWorkout(null) → back to setup
//
// DESCRIPTION: paragraph of program description text (muted, text-sm)
//
// ── DAY CARDS (collapsible list) ──
// Each card has a tappable header:
//   Left: Numbered circle (w-10 h-10, rounded-xl, green bg — matches accent color)
//         Day name (font-semibold) + focus muscles (text-xs muted)
//   Right: ChevronDown / ChevronUp
//   Tap → toggle expandedDay state (one open at a time)
//   When EXPANDED (bg-gray-50 + border-t):
//     For each exercise:
//       Left column:
//         ex.name (font-medium, text-sm)
//         "{ex.sets} sets × {ex.reps}" (text-xs muted)
//         ex.notes (text-[10px] italic muted, if present)
//       Right column:
//         "Rest: {ex.rest}" white pill with border (text-xs)
//
// ── TRAINER NOTES CARD ──
// Only shown if activeWorkout.tips && tips.length > 0
// Teal-tinted card (bg-primary/5 border-primary/20)
// Header: "Trainer Notes" (teal, font-semibold)
// Bullet list: each tip as a text-sm muted line with teal bullet

// ══════════════════════════════════════════════════════
// DATA SHAPE (activeWorkout from API)
// ══════════════════════════════════════════════════════
// {
//   name: string,              // "Upper/Lower Power Split"
//   daysPerWeek: number,       // 4
//   durationWeeks: number,     // 8
//   description: string,       // paragraph of program overview
//   days: [{
//     day: string,             // "Day 1"
//     name: string,            // "Upper Body — Push Focus"
//     focus: string,           // "Chest, Shoulders, Triceps"
//     exercises: [{
//       name: string,          // "Barbell Bench Press"
//       sets: number,          // 4
//       reps: string,          // "6-8" | "12" | "To failure"
//       rest: string,          // "90s" | "2 min"
//       notes?: string         // "Keep elbows at 45°"
//     }]
//   }],
//   tips: string[]             // ["Progressive overload every 2 weeks", ...]
// }

// MOBILE NOTES:
//   Store activeWorkout in AsyncStorage key "@av/activeWorkout"
//   Accordion component for day cards (react-native-collapsible or custom)
//   "New" button: confirmation alert before clearing
//   Equipment default: read from profile.equipment on mount`,
  },
  {
    id: "cN",
    title: "Code N — Cardio Screen",
    desc: "Setup (modality), generate plan, stat tiles, weekly schedule cards, HIIT protocol card, trainer tips, full data shape",
    content: `// SOURCE: artifacts/web-app/src/pages/Cardio.tsx
// NOT in bottom tab bar — accessed via More tab → /cardio
// Sticky header has back arrow → /more

// ══════════════════════════════════════════════════════
// EMPTY STATE (cardioPlan === null)
// ══════════════════════════════════════════════════════
// Sticky header: back arrow + "AI Cardio Plan" title
// Title: "Cardio" / subtitle: "Optimize your heart health and fat loss."
//
// Setup card (single card, p-6, space-y-6):
//
// 1. PREFERRED MODALITY (Select, h-12):
//    "mixed"  → "Mixed (HIIT & LISS)"
//    "hiit"   → "HIIT Focus"
//    "zone2"  → "Zone 2 Focus"
//    "liss"   → "Low Intensity (LISS)"
//    "steps"  → "Step Count Focus"
//    Default: "mixed"
//
// 2. "Generate Plan" button (w-full h-12):
//    Activity icon | Loading: spinner
//    → handleGenerate()
//
// handleGenerate():
//   POST /api/ai/cardio (direct fetch, NOT a hook):
//   { userId, goal, sex, age, weightLbs, activityLevel, daysPerWeek: 3, cardioType }
//   daysPerWeek is hardcoded 3 — NOT user-selectable
//   On success: setCardioPlan(plan)
//     → stored in localStorage @av/cardioPlan
//     → also persisted to DB via PUT /api/users/:id { cardioPlan: val }
//   On error: toast "Generation failed"

// ══════════════════════════════════════════════════════
// PLAN VIEW
// ══════════════════════════════════════════════════════
// Sticky header: back arrow + "AI Cardio Plan"
//
// HEADER ROW:
//   Left: "Your Plan" (h1) + "{cardioType} Focus" (capitalize, muted)
//   Right: "New" outline button → setCardioPlan(null) → back to setup
//
// ── STAT TILES ROW (flex row, gap-4) ──
// Only shown if cardioPlan.weeklyCardioMinutes exists
// Up to 3 equal-width tiles, each a Card:
//   Tile 1 (always): large teal number + "Min/Week"
//     → cardioPlan.weeklyCardioMinutes
//   Tile 2 (if stepGoal): large teal number + "Daily Steps"
//     → cardioPlan.stepGoal.toLocaleString()
//   Tile 3 (if estimatedWeeklyCaloriesBurned): large teal number + "Cal/Week"
//     → cardioPlan.estimatedWeeklyCaloriesBurned.toLocaleString()
//
// ── WEEKLY SCHEDULE ──
// Section header: "Weekly Schedule" (text-xl font-bold)
// Source array: cardioPlan.weeklyPlan ?? cardioPlan.weeklySchedule
// Each day card (CardContent p-4, flex items-start):
//   Left: numbered rose circle (w-10 h-10, rounded-xl, bg-rose-50 text-rose-500, bold)
//   Right (flex-1):
//     Top row: day.type (font-bold) | day.day (text-xs muted, if present)
//     day.duration (text-sm font-medium teal/primary color)
//     day.intensity (text-xs muted, if present)
//     day.description (text-sm muted, mt-1)
//     "~{day.caloriesBurned} cal" (text-xs rose-500, mt-1, if present)
//
// ── HIIT PROTOCOL CARD ──
// Only shown if cardioPlan.hiitProtocol exists
// Separator: border-t + "HIIT Protocol" header
// Rose-tinted card (bg-rose-50 border-rose-200):
//   All text in rose-900
//   Warmup:  "{hiitProtocol.warmup}"  (if present)
//   Work:    "{work ?? workInterval} at max effort"
//   Rest:    "{rest ?? restInterval} active recovery"
//   Rounds:  "{hiitProtocol.rounds}"
//   Cooldown: "{hiitProtocol.cooldown}" (if present)
//   Exercises: joined list (if hiitProtocol.exercises?.length > 0)
//
// ── TRAINER TIPS ──
// Only shown if cardioPlan.tips array has items
// Separator: border-t + "Trainer Tips" header
// Bullet list: each tip as text-sm muted with rose-500 bullet dot
// Has pb-8 at bottom for scroll clearance

// ══════════════════════════════════════════════════════
// DATA SHAPE (cardioPlan from API)
// ══════════════════════════════════════════════════════
// {
//   weeklyCardioMinutes: number,            // 120
//   stepGoal?: number,                      // 10000
//   estimatedWeeklyCaloriesBurned?: number, // 800
//   weeklyPlan: [{                          // (also may be weeklySchedule)
//     day?: string,                         // "Monday" (optional)
//     type: string,                         // "HIIT" | "Zone 2" | "Rest" | "LISS" | "Walk"
//     duration: string,                     // "30 min"
//     intensity?: string,                   // "High intensity, RPE 8-9"
//     description: string,                  // "Sprint intervals on treadmill or bike"
//     caloriesBurned?: number               // 350
//   }],
//   hiitProtocol?: {
//     warmup?: string,                      // "5 min light jog"
//     work?: string,  workInterval?: string,// "30 seconds" (either key)
//     rest?: string,  restInterval?: string,// "60 seconds" (either key)
//     rounds: number,                       // 8
//     cooldown?: string,                    // "5 min walk"
//     exercises?: string[]                  // ["sprint", "jump squats", "burpees"]
//   },
//   tips: string[]                          // ["Stay in Zone 2 on easy days", ...]
// }

// MOBILE NOTES:
//   Store cardioPlan in AsyncStorage "@av/cardioPlan"
//   Stat tiles: Row with 3 equal flex cards
//   Rose accent color for cardio: #F43F5E (rose-500)
//   daysPerWeek always sent as 3 regardless of workout schedule`,
  },
  {
    id: "cO",
    title: "Code O — Profile Edit Screen (FULL SOURCE)",
    desc: "Full Profile.tsx — avatar upload, name, bio, body stats grid, goal/activity selects, macros reset, BodyFatGuide modal",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Profile.tsx (267 lines)

const GOAL_LABELS = { lose_fat:"Lose Fat", build_muscle:"Build Muscle", maintain:"Maintain", recomp:"Body Recomposition" };
const ACTIVITY_LABELS = { sedentary:"Sedentary", light:"Lightly Active", moderate:"Moderately Active", active:"Active", very_active:"Very Active" };

export default function Profile() {
  const { state, setProfile, setNutritionPlan, setDailyMealPlan } = useAppContext();
  const { profile } = state;
  const fileInputRef = useRef(null);

  // Local state (all strings where inputs need strings; enums typed):
  const [name, setName]                   = useState(profile?.name ?? "");
  const [bio, setBio]                     = useState(profile?.bio ?? "");
  const [age, setAge]                     = useState(String(profile?.age ?? ""));
  const [weightLbs, setWeightLbs]         = useState(String(profile?.weightLbs ?? ""));
  const [heightFt, setHeightFt]           = useState(String(profile?.heightFt ?? ""));
  const [heightIn, setHeightIn]           = useState(String(profile?.heightIn ?? ""));
  const [bodyFatPercent, setBodyFatPct]   = useState(String(profile?.bodyFatPercent ?? ""));
  const [sex, setSex]                     = useState(profile?.sex ?? "male");           // "male"|"female"
  const [goal, setGoal]                   = useState(profile?.goal ?? "lose_fat");      // 4 values
  const [activityLevel, setActivityLevel] = useState(profile?.activityLevel ?? "moderate"); // 5 values
  const [avatarUri, setAvatarUri]         = useState(profile?.avatarUri ?? "");
  const [showBFGuide, setShowBFGuide]     = useState(false);

  // AVATAR UPLOAD — reads as base64, saves to state (sent to DB on save)
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarUri(ev.target?.result);
    reader.readAsDataURL(file);
  };

  // SAVE — determines if macros changed, calls setProfile, optionally resets nutrition
  const handleSave = () => {
    if (!profile) return;
    const newAge = parseInt(age) || profile.age;
    const newWeight = parseFloat(weightLbs) || profile.weightLbs;
    const newBf = parseFloat(bodyFatPercent) || profile.bodyFatPercent;
    const newHFt = parseInt(heightFt) || profile.heightFt;
    const newHIn = parseInt(heightIn) || profile.heightIn;

    const macrosChanged =
      goal !== profile.goal || activityLevel !== profile.activityLevel ||
      sex !== profile.sex || newWeight !== profile.weightLbs ||
      newBf !== profile.bodyFatPercent || newAge !== profile.age ||
      newHFt !== profile.heightFt || newHIn !== profile.heightIn;

    setProfile({ ...profile, name, bio, age: newAge, weightLbs: newWeight,
      heightFt: newHFt, heightIn: newHIn, bodyFatPercent: newBf,
      sex, goal, activityLevel, avatarUri });

    if (macrosChanged) {
      setNutritionPlan(null);
      setDailyMealPlan(null);
      // toast: "Profile saved — Your nutrition plan has been reset. Head to the Nutrition tab to generate a new one." (duration 5000)
    } else {
      // toast: "Profile saved!"
    }
  };

  return (
    <AppLayout>
      {/* STICKY HEADER (px-6 py-4 border-b sticky top-0 z-10):
          ArrowLeft button → /more | "My Profile" title | Save button (sm, bg-primary, Save icon) */}

      <div className="px-6 py-8 space-y-8 max-w-2xl">
        {/* AVATAR SECTION (flex-col items-center) */}
        {/* w-28 h-28 rounded-full bg-primary/10 border-4 border-primary/20, click → fileInputRef.click() */}
        {/* If avatarUri: <img src={avatarUri} object-cover /> */}
        {/* Else: first letter of name (text-4xl font-bold text-primary) */}
        {/* Camera button: absolute bottom-0 right-0, w-9 h-9 rounded-full bg-primary text-white */}
        {/* Hidden file input: ref={fileInputRef}, accept="image/*", onChange=handleAvatarChange */}

        {/* ABOUT ME CARD */}
        {/* "Display Name": Input h-11 */}
        {/* "Bio": Textarea resize-none min-h-[100px] maxLength=300 + char counter "{bio.length}/300" */}

        {/* BODY STATS CARD (grid grid-cols-2 gap-4) */}
        {/* Col 1: Age (number h-11) | Col 2: Sex (Select: Male/Female) */}
        {/* Col 1: Weight lbs (number h-11) | Col 2: Body Fat % + "Not sure? Estimate →" button → setShowBFGuide(true) */}
        {/* Col 1: Height ft (number h-11) | Col 2: Height in (number h-11) */}

        {/* TRAINING CARD */}
        {/* "Primary Goal": Select over GOAL_LABELS entries */}
        {/* "Activity Level": Select over ACTIVITY_LABELS entries */}

        {/* BOTTOM SAVE BUTTON (w-full h-12, same handleSave) */}
      </div>

      {/* BODY FAT GUIDE MODAL */}
      <BodyFatGuide
        open={showBFGuide}
        onClose={() => setShowBFGuide(false)}
        sex={sex}
        onSelect={(val) => setBodyFatPct(String(val))}
      />
    </AppLayout>
  );
}`,
  },
  {
    id: "cP",
    title: "Code P — Community Screen (FULL SOURCE)",
    desc: "Full Community.tsx — category pills, live post feed w/ 30s refetch, create post dialog, post cards",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Community.tsx (191 lines)

const CATEGORIES = [
  { id: "all",         label: "All Topics"   },
  { id: "general",     label: "General"      },
  { id: "progress",    label: "Progress"     },
  { id: "nutrition",   label: "Nutrition"    },
  { id: "supplements", label: "Supplements"  },
  { id: "labs",        label: "Labs"         },
  { id: "workouts",    label: "Workouts"     },
];

export default function Community() {
  const { state } = useAppContext();
  const { profile, userId } = state;
  const [category, setCategory] = useState("all");
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("general");

  // FETCH POSTS — refetchInterval: 30s, filter by category if not "all"
  const queryParams = category === "all" ? {} : { category };
  const { data: posts, isLoading, refetch } = useGetCommunityPosts(queryParams, {
    query: { refetchInterval: 30000, queryKey: getGetCommunityPostsQueryKey(queryParams) }
  });
  const createPost = useCreateCommunityPost();

  // CREATE POST
  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!title || !content || !profile) return;
    createPost.mutate({
      data: { userId, username: profile.name, title, content, category: newPostCategory }
    }, {
      onSuccess: () => {
        // toast "Post created successfully!"
        setIsOpen(false); setTitle(""); setContent(""); refetch();
      },
      onError: () => { /* toast "Failed to create post" destructive */ }
    });
  };

  // CATEGORY BADGE COLORS
  const getCategoryColor = (cat) => {
    switch (cat) {
      case "progress":    return "bg-green-100 text-green-700";
      case "nutrition":   return "bg-orange-100 text-orange-700";
      case "supplements": return "bg-blue-100 text-blue-700";
      case "labs":        return "bg-purple-100 text-purple-700";
      case "workouts":    return "bg-rose-100 text-rose-700";
      default:            return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        {/* PAGE HEADER */}
        {/* left: h1 "Community" + p with green pulse dot + "Live Discussions" */}
        {/* right: Dialog trigger → "+" Button (size=icon h-10 w-10 rounded-full shadow-md) */}

        {/* DIALOG (create post): sm:max-w-md */}
        {/* Form: Category Select (all except "all") + Title Input maxLength=100 + Textarea min-h-[150px] */}
        {/* Submit: Button "Post to Community" w-full, disabled if !title || !content || pending */}

        {/* CATEGORY PILLS (horizontal scroll, overflow-x-auto, -mx-6 px-6) */}
        {CATEGORIES.map(c => (
          <button key={c.id} onClick={() => setCategory(c.id)}
            className={\`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap \${
              category === c.id ? "bg-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }\`}>
            {c.label}
          </button>
        ))}

        {/* POST FEED (space-y-4 pb-8) */}
        {isLoading && <Loader2 className="w-8 h-8 animate-spin text-primary/50 mx-auto" />}
        {/* EMPTY STATE: MessageSquare icon + "No posts yet" + subtitle */}
        {posts?.map(post => (
          <Link key={post.id} href={\`/community/\${post.id}\`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-border/60">
              <CardContent className="p-4">
                {/* Top row: avatar circle (w-8 h-8 bg-primary/10, first letter) + username + date */}
                {/* Right: category badge (getCategoryColor, text-[10px], capitalize) */}
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      {post.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium leading-none">{post.username}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{new Date(post.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={\`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize \${getCategoryColor(post.category)}\`}>
                    {post.category}
                  </span>
                </div>
                <h3 className="font-semibold mt-3 mb-1 line-clamp-1">{post.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{post.content}</p>
                {/* Footer: MessageSquare icon + "{post.repliesCount || 0} Replies" */}
                <div className="flex items-center mt-4 text-muted-foreground text-xs font-medium">
                  <MessageSquare className="w-3.5 h-3.5 mr-1" />
                  {post.repliesCount || 0} Replies
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </AppLayout>
  );
}
// POST shape: { id, userId, username, title, content, category, repliesCount, createdAt }
// POST /api/community/posts body: { userId, username, title, content, category }`,
  },
  {
    id: "cQ",
    title: "Code Q — Weight History Screen (FULL SOURCE)",
    desc: "Full WeightHistory.tsx — Recharts line chart, total change stat, full entries list with delete",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/WeightHistory.tsx (131 lines)
// Route: /weight-history  (linked from Progress screen)

export default function WeightHistory() {
  const { state, deleteWeightEntry } = useAppContext();
  const { weightEntries } = state;

  // Sort oldest→newest for chart (left-to-right chronological)
  const sortedEntries = [...weightEntries].sort((a, b) => new Date(a.date) - new Date(b.date));
  const chartData = sortedEntries.map(entry => ({
    date: format(new Date(entry.date), "MMM d"),
    weight: entry.weightLbs,
  }));

  const handleDelete = (id) => {
    deleteWeightEntry(id);
    // toast "Entry deleted"
  };

  // TOTAL CHANGE STAT (requires 2+ entries)
  const getStats = () => {
    if (weightEntries.length < 2) return null;
    const latest = sortedEntries[sortedEntries.length - 1].weightLbs;
    const oldest = sortedEntries[0].weightLbs;
    const diff = latest - oldest;
    return { diff, isLoss: diff < 0, isGain: diff > 0 };
  };
  const stats = getStats();

  return (
    <AppLayout>
      {/* STICKY HEADER: ArrowLeft → /progress | "Weight History" */}

      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        {/* LINE CHART (only when weightEntries.length > 0) */}
        {weightEntries.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748B" }} dy={10} />
                    <YAxis domain={["auto", "auto"]} axisLine={false} tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748B" }} dx={-10} />
                    <Tooltip
                      contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0/0.1)" }}
                      itemStyle={{ color: "#06B6D4", fontWeight: "bold" }}
                    />
                    <Line type="monotone" dataKey="weight" stroke="#06B6D4" strokeWidth={3}
                      dot={{ r: 4, fill: "#06B6D4", strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: "#06B6D4" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* TOTAL CHANGE STAT */}
              {stats && (
                <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total Change</span>
                  <div className={\`flex items-center font-bold \${stats.isLoss ? "text-green-600" : stats.isGain ? "text-orange-600" : "text-muted-foreground"}\`}>
                    {stats.isLoss ? <TrendingDown className="w-4 h-4 mr-1" />
                     : stats.isGain ? <TrendingUp className="w-4 h-4 mr-1" />
                     : <Minus className="w-4 h-4 mr-1" />}
                    {Math.abs(stats.diff).toFixed(1)} lbs
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* ENTRIES LIST (h2 "All Entries") */}
        {/* Sorted newest→oldest: [...weightEntries].sort((a,b) => new Date(b.date) - new Date(a.date)) */}
        {/* Empty: "No weight entries yet." in dashed card */}
        {/* Each row (p-4 bg-white rounded-xl border shadow-sm): */}
        {/*   Left: "{entry.weightLbs} lbs" (text-lg font-bold) + date (format "MMMM d, yyyy 'at' h:mm a") */}
        {/*   Right: Trash2 button (hover:text-destructive) → handleDelete(entry.id) */}
      </div>
    </AppLayout>
  );
}
// MOBILE NOTES:
// Use Victory Native or react-native-chart-kit (or Gifted Charts) for line chart
// Long-press on entry row → Alert.alert confirm → deleteWeightEntry
// date-fns format available as @expo/date-fns or standard date-fns package`,
  },
  {
    id: "cR",
    title: "Code R — Custom Macros Screen (FULL SOURCE)",
    desc: "Full CustomMacros.tsx — manual protein/carbs/fat inputs, live calorie calc, generate meal plan",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/CustomMacros.tsx (119 lines)
// Route: /custom-macros  (linked from Nutrition screen)
// Purpose: let advanced users override AI TDEE with exact macro targets

export default function CustomMacros() {
  const { state, setNutritionPlan, setDailyMealPlan } = useAppContext();
  const { profile, userId } = state;
  const [, setLocation] = useLocation();
  const generateNutrition = useGenerateNutrition();

  // INPUTS (defaults match typical starting macros):
  const [protein, setProtein] = useState("150");
  const [carbs, setCarbs]     = useState("200");
  const [fat, setFat]         = useState("70");
  const [meals, setMeals]     = useState("3");

  // LIVE CALORIE CALC (updates on every keystroke):
  const calories = (Number(protein) * 4) + (Number(carbs) * 4) + (Number(fat) * 9);

  const handleGenerate = () => {
    if (!profile) return;
    generateNutrition.mutate({
      data: {
        userId,
        age: profile.age, sex: profile.sex,
        weightLbs: profile.weightLbs, heightFt: profile.heightFt, heightIn: profile.heightIn,
        bodyFatPercent: profile.bodyFatPercent,
        goal: profile.goal, activityLevel: profile.activityLevel,
        mealsPerDay: parseInt(meals),
        customCalories: calories,         // overrides AI TDEE
        customProtein: parseInt(protein),
        customCarbs: parseInt(carbs),
        customFat: parseInt(fat),
      }
    }, {
      onSuccess: (plan) => {
        setNutritionPlan(plan);
        setDailyMealPlan({
          meals: plan.meals,
          totalCalories: plan.calories,
          totalProtein: plan.protein,
          totalCarbs: plan.carbs,
          totalFat: plan.fat,
        });
        // toast "Custom plan generated!"
        setLocation("/nutrition");
      },
      onError: () => { /* toast "Failed to generate plan" destructive */ }
    });
  };

  return (
    <AppLayout>
      {/* STICKY HEADER: ArrowLeft → /nutrition | "Custom Macros" */}

      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        {/* PAGE TITLE: "Set Targets" + "We'll build a meal plan around these macros." */}

        {/* LIVE CALORIE DISPLAY CARD (bg-primary/5 border-primary/20): */}
        {/* "TOTAL CALORIES" label (text-xs uppercase tracking-wider muted) */}
        {/* calories value (text-4xl font-bold text-primary) — updates live */}

        {/* MACRO INPUTS CARD: */}
        {/* Protein (g): Input type=number h-12 text-lg, default "150" */}
        {/* Carbs (g):   Input type=number h-12 text-lg, default "200" */}
        {/* Fat (g):     Input type=number h-12 text-lg, default "70"  */}
        {/* Meals Per Day: Input type=number h-12 text-lg, default "3"  */}

        {/* GENERATE BUTTON (w-full h-12 text-lg, calls handleGenerate): */}
        {/* "Generate Meal Plan" | loading: Loader2 animate-spin + disabled */}
      </div>
    </AppLayout>
  );
}
// NOTE: customCalories/customProtein/customCarbs/customFat → passed to POST /api/ai/nutrition
// The API uses these to build a custom meal plan instead of running TDEE calculation
// setDailyMealPlan uses totalCalories/totalProtein/totalCarbs/totalFat keys (not plain keys)`,
  },
  {
    id: "cS",
    title: "Code S — AppContext (FULL SOURCE)",
    desc: "Complete AppContext.tsx — every state field, every method, every API call exactly as implemented",
    content: `// FULL SOURCE: artifacts/web-app/src/context/AppContext.tsx (367 lines)
// This is the exact implementation. Copy this to build your mobile equivalent.

const API = "/api";

interface UserProfile {
  id: string; username?: string; name: string;
  age: number; sex: "male" | "female";
  weightLbs: number; heightFt: number; heightIn: number; bodyFatPercent: number;
  goal: "lose_fat" | "build_muscle" | "maintain" | "recomp";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  isPremium: boolean; equipment?: string; bio?: string; avatarUri?: string;
}
interface WeightEntry { id: number | string; date: string; weightLbs: number; notes?: string; }
interface AppState {
  authorized: boolean; loading: boolean; userId: string;
  profile: UserProfile | null; onboarded: boolean;
  activeWorkout: any | null; nutritionPlan: any | null; dailyMealPlan: any | null;
  supplements: any[] | null; cardioPlan: any | null;
  weightEntries: WeightEntry[]; progressPhotos: any[];
}

// localStorage helpers:
const getLocal = (key, def) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch { return def; } };
const setLocal = (key, val) => localStorage.setItem(key, JSON.stringify(val));

// INITIAL STATE from localStorage:
// activeWorkout  = getLocal("@av/activeWorkout",  null)
// nutritionPlan  = getLocal("@av/nutritionPlan",  null)
// dailyMealPlan  = getLocal("@av/dailyMealPlan",  null)  ← NOT synced to server
// supplements    = getLocal("@av/supplements",    null)
// cardioPlan     = getLocal("@av/cardioPlan",     null)
// progressPhotos = getLocal("@av/progressPhotos", [])
// weightEntries  = []  ← always loaded fresh from server

// ON MOUNT: checkSession()
async function checkSession() {
  const res = await fetch(\`\${API}/auth/me\`, { credentials: "include" });
  if (res.ok) { const data = await res.json(); applyUserData(data); }
  setLoading(false);
}

// applyUserData({ user, weightEntries? })
async function applyUserData(data) {
  const u = data.user;
  const p = {
    id: u.id, username: u.username, name: u.name,
    age: Number(u.age), sex: u.sex,
    weightLbs: Number(u.weightLbs), heightFt: Number(u.heightFt), heightIn: Number(u.heightIn),
    bodyFatPercent: Number(u.bodyFatPercent),
    goal: u.goal, activityLevel: u.activityLevel,
    isPremium: u.isPremium, equipment: u.equipment, bio: u.bio, avatarUri: u.avatarUri,
  };
  setUserId(u.id); setProfileState(p); setAuthorizedState(true); setOnboardedState(true);
  if (data.weightEntries) {
    const entries = data.weightEntries
      .map(e => ({ id: e.id, date: e.date, weightLbs: Number(e.weightLbs), notes: e.notes }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    setWeightEntriesState(entries);
  }
  if (u.nutritionPlan) setNutritionPlanState(u.nutritionPlan);
  if (u.cardioPlan)    setCardioPlanState(u.cardioPlan);
  if (u.activeWorkout) setActiveWorkoutState(u.activeWorkout);
  if (u.supplements)   setSupplementsState(u.supplements);
  // Load progress photos from DB (photoUri → aliased as dataUrl for display)
  try {
    const res = await fetch(\`\${API}/progress/photos?userId=\${u.id}\`, { credentials: "include" });
    if (res.ok) {
      const photos = await res.json();
      const sorted = photos.map(p => ({ ...p, dataUrl: p.photoUri }))
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      setProgressPhotosState(sorted);
      setLocal("@av/progressPhotos", sorted);
    }
  } catch (_) {}
}

// loadSession(data) — called after login/register. Same as applyUserData.
const loadSession = (data) => applyUserData(data);

// setProfile(val) — async, updates DB
const setProfile = async (val) => {
  setProfileState(val);
  await fetch(\`\${API}/users/\${val.id}\`, {
    method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "include",
    body: JSON.stringify({
      name: val.name, age: val.age, sex: val.sex,
      weightLbs: String(val.weightLbs),         // ← sent as STRING
      heightFt: val.heightFt, heightIn: val.heightIn,
      bodyFatPercent: String(val.bodyFatPercent), // ← sent as STRING
      goal: val.goal, activityLevel: val.activityLevel,
      equipment: val.equipment, bio: val.bio, avatarUri: val.avatarUri,
    }),
  });
};

// setActiveWorkout(val) — saves localStorage + DB
const setActiveWorkout = (val) => {
  setLocal("@av/activeWorkout", val); setActiveWorkoutState(val);
  if (userId) fetch(\`\${API}/users/\${userId}\`, { method:"PUT", headers:{"Content-Type":"application/json"}, credentials:"include", body: JSON.stringify({ activeWorkout: val }) }).catch(()=>{});
};

// setNutritionPlan(val) — saves localStorage + DB
const setNutritionPlan = (val) => {
  setLocal("@av/nutritionPlan", val); setNutritionPlanState(val);
  if (userId) fetch(\`\${API}/users/\${userId}\`, { method:"PUT", headers:{"Content-Type":"application/json"}, credentials:"include", body: JSON.stringify({ nutritionPlan: val }) }).catch(()=>{});
};

// setDailyMealPlan(val) — localStorage ONLY, NOT synced to server
const setDailyMealPlan = (val) => { setLocal("@av/dailyMealPlan", val); setDailyMealPlanState(val); };

// setSupplements(val) — saves localStorage + DB
const setSupplements = (val) => {
  setLocal("@av/supplements", val); setSupplementsState(val);
  if (userId) fetch(\`\${API}/users/\${userId}\`, { method:"PUT", headers:{"Content-Type":"application/json"}, credentials:"include", body: JSON.stringify({ supplements: val }) }).catch(()=>{});
};

// setCardioPlan(val) — saves localStorage + DB
const setCardioPlan = (val) => {
  setLocal("@av/cardioPlan", val); setCardioPlanState(val);
  if (userId) fetch(\`\${API}/users/\${userId}\`, { method:"PUT", headers:{"Content-Type":"application/json"}, credentials:"include", body: JSON.stringify({ cardioPlan: val }) }).catch(()=>{});
};

// addWeightEntry(entry) — async, server-persisted
const addWeightEntry = async (entry) => {
  const res = await fetch(\`\${API}/users/\${userId}/weight-entries\`, {
    method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
    body: JSON.stringify(entry),
  });
  if (res.ok) {
    const saved = await res.json();
    setWeightEntriesState(prev =>
      [...prev, { id: saved.id, date: saved.date, weightLbs: Number(saved.weightLbs), notes: saved.notes }]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
    );
  }
};

// deleteWeightEntry(id) — async
const deleteWeightEntry = async (id) => {
  await fetch(\`\${API}/users/\${userId}/weight-entries/\${id}\`, { method: "DELETE", credentials: "include" });
  setWeightEntriesState(prev => prev.filter(e => e.id !== id));
};

// addProgressPhoto(photo) — async. photo.dataUrl field → sent as photoUri to server
const addProgressPhoto = async (photo) => {
  const imageData = photo.dataUrl ?? photo.photoUri ?? photo.uri ?? photo.url ?? "";
  try {
    const res = await fetch(\`\${API}/progress/photos\`, {
      method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
      body: JSON.stringify({ userId: photo.userId ?? userId, date: photo.date, photoUri: imageData, weightLbs: photo.weightLbs ?? null, notes: photo.notes ?? null }),
    });
    if (res.ok) {
      const saved = await res.json();
      const entry = { ...saved, dataUrl: saved.photoUri }; // re-attach dataUrl alias
      setProgressPhotosState(prev => {
        const updated = [entry, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date));
        setLocal("@av/progressPhotos", updated);
        return updated;
      });
    }
  } catch (_) {
    // fallback: localStorage only
    const newPhotos = [photo, ...progressPhotos].sort((a, b) => new Date(b.date) - new Date(a.date));
    setLocal("@av/progressPhotos", newPhotos); setProgressPhotosState(newPhotos);
  }
};

// deleteProgressPhoto(id) — optimistic removal
const deleteProgressPhoto = async (id) => {
  setProgressPhotosState(prev => { const u = prev.filter(e => String(e.id) !== String(id)); setLocal("@av/progressPhotos", u); return u; });
  fetch(\`\${API}/progress/photos/\${id}\`, { method: "DELETE", credentials: "include" }).catch(()=>{});
};

// logout() — clears everything
const logout = async () => {
  try { await fetch(\`\${API}/auth/logout\`, { method: "POST", credentials: "include" }); } catch (_) {}
  ["@av/activeWorkout","@av/nutritionPlan","@av/dailyMealPlan","@av/supplements","@av/cardioPlan","@av/progressPhotos"]
    .forEach(k => localStorage.removeItem(k));
  setAuthorizedState(false); setProfileState(null); setUserId(""); setOnboardedState(false);
  setWeightEntriesState([]); setProgressPhotosState([]); setNutritionPlanState(null);
  setActiveWorkoutState(null); setCardioPlanState(null); setSupplementsState(null);
};`,
  },
  {
    id: "cT",
    title: "Code T — Access Screen (FULL SOURCE)",
    desc: "Full Access.tsx — two-tab login: New Patient (access code) + Returning Patient (username + password)",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Access.tsx
// Route: /access  (shown when authorized===false in App.tsx router)
// No AppLayout — full viewport layout

import React, { useState } from "react";
// useLocation from wouter, useAppContext, useToast, icons from lucide-react

type Tab = "new" | "returning";

export default function Access() {
  const [tab, setTab] = useState<Tab>("new");
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState("");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);
  const { loadSession } = useAppContext();

  // ── NEW PATIENT: validate access code ──
  const handleNewPatient = async (e) => {
    e.preventDefault(); setLoading(true);
    const res = await fetch("/api/auth/validate-code", {
      method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
      body: JSON.stringify({ code: code.trim() }),
    });
    if (!res.ok) {
      // toast: "Invalid Access Code — Please check the code and try again."
      setLoading(false); return;
    }
    localStorage.setItem("@av/accessValidated", "true");
    setLocation("/onboarding");
    setLoading(false);
    // Valid code: "advancedvitality123"
  };

  // ── RETURNING PATIENT: username + password login ──
  const handleReturningPatient = async (e) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword) {
      // toast: "Required — Enter your username and password."
      return;
    }
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
      body: JSON.stringify({ username: loginUsername.trim(), password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      // toast: "Login Failed — {data.error}"
      setLoading(false); return;
    }
    localStorage.removeItem("@av/accessValidated");
    loadSession(data);   // populates AppContext → router detects authorized=true → /home
    setLocation("/home");
    setLoading(false);
  };

  return (
    // flex min-h-[100dvh] bg-background
    // LEFT PANEL (hidden on mobile, shows on md+):
    //   teal gradient (gradientFrom → gradientTo), white text
    //   Logo (h-20 mix-blend-mode:multiply), tagline, 4 feature bullets, footer
    //   Feature bullets: Brain/Dumbbell/FlaskConical/ShieldCheck icons
    //   brand.loginFeatures[i] = { label, desc }
    // RIGHT PANEL (480px on desktop, full-width on mobile):
    //   Mobile: logo centered w-64 at top
    //   "Welcome to Advanced Vitality"
    //   "Select how you'd like to continue"
    //
    // TAB SWITCHER (rounded-xl border, overflow-hidden):
    //   "New Patient"       → tab="new"
    //   "Returning Patient" → tab="returning"
    //   Active tab: bg-primary text-white
    //   Inactive: bg-background text-muted-foreground
    //
    // NEW PATIENT FORM (animate-in fade-in):
    //   Label "Access Code" + Input (h-12, type="text", autoComplete="off")
    //   Button "Continue" (w-full h-12 rounded-xl bg-primary) | loading: spinner
    //
    // RETURNING PATIENT FORM (animate-in fade-in):
    //   Username input (h-12, autoComplete="username")
    //   Password input (h-12 pr-11) + Eye/EyeOff toggle (absolute right-3)
    //   Button "Sign In" (w-full h-12 rounded-xl bg-primary) | loading: spinner
    null
  );
}`,
  },
  {
    id: "cU",
    title: "Code U — Onboarding (FULL SOURCE)",
    desc: "Full Onboarding.tsx — 6-step wizard with progress bar, all form fields, validation, and register call",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Onboarding.tsx (344 lines)
// Route: /onboarding  (guarded: requires @av/accessValidated === "true")
// No AppLayout — full screen with sticky bottom nav

const TOTAL_STEPS = 6;

// SINGLE FORM STATE OBJECT (all strings; numbers cast on submit):
const [formData, setFormData] = useState({
  name: "",
  age: "",        sex: "male",
  weightLbs: "",  heightFt: "5",  heightIn: "10",  bodyFatPercent: "",
  goal: "lose_fat",
  activityLevel: "sedentary",
  equipment: "full_gym",
  username: "",   password: "",   confirmPassword: "",
});
const updateForm = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));

// PROGRESS BAR: 6 flex-1 segments, h-1.5, rounded-full
//   i <= step → bg-primary (teal)
//   i > step  → bg-primary/20 (faded)

// STEP 1 — Name
// Title: "Welcome to Advanced Vitality" | "What should we call you?"
// Input "Preferred Name" (h-12 text-lg, placeholder "e.g. Alex")
// Validation: name.trim() required → toast "Name required"

// STEP 2 — Body Stats
// Title: "Body Stats" | "We need this to calibrate your AI models accurately."
// 2-column grid:
//   Col 1: Age (number, h-12)
//   Col 2: Biological Sex (Select: Male / Female)
//   Col span-2: Weight (lbs, number)
//   Col 1: Height (ft, number)
//   Col 2: Height (in, number)
//   Col span-2: Body Fat % (number) + "Not sure? Help me estimate →" link
//     → opens BodyFatGuide modal (shows visual reference photos)
//     → user selects range → auto-fills bodyFatPercent
// Validation: age, weightLbs, bodyFatPercent all required

// STEP 3 — Goal (RadioGroup as styled cards)
// Title: "Your Primary Goal" | "What are we focusing on right now?"
// Each option: border card p-4 rounded-xl, tap anywhere to select
//   selected: border-primary bg-primary/5
//   unselected: border-border
// Options:
//   "lose_fat"     "Fat Loss"            "Caloric deficit, preserve muscle"
//   "build_muscle" "Build Muscle"        "Caloric surplus, hypertrophy focus"
//   "maintain"     "Maintenance"         "Maintain current composition"
//   "recomp"       "Body Recomposition"  "Lose fat & gain muscle simultaneously"

// STEP 4 — Activity Level (same RadioGroup card style)
// Title: "Activity Level" | "How active are you outside of workouts?"
//   "sedentary"   "Sedentary"          "Desk job, little daily movement"
//   "light"       "Lightly Active"     "Some walking or light chores"
//   "moderate"    "Moderately Active"  "On your feet often during the day"
//   "active"      "Active"             "Physical job or active lifestyle"
//   "very_active" "Very Active"        "Heavy physical labor"

// STEP 5 — Equipment (same RadioGroup card style)
// Title: "Equipment Access" | "Where will you be training?"
//   "full_gym"   "Full Commercial Gym"  "Machines, cables, free weights"
//   "home_gym"   "Home Gym"             "Dumbbells, bench, maybe a rack"
//   "bodyweight" "Bodyweight Only"      "No equipment required"

// STEP 6 — Create Account
// Title: "Create Your Account" | "Choose a username and password..."
//   Username (text, h-12 text-lg, autoComplete="username", autoCapitalize="none")
//     hint: "At least 3 characters, lowercase"
//   Password (h-12 text-lg, toggle Eye/EyeOff, autoComplete="new-password")
//   Confirm Password (same toggle)

const handleSubmit = async () => {
  const { username, password, confirmPassword } = formData;
  if (!username.trim() || username.trim().length < 3) {
    // toast "Username must be at least 3 characters"
    return;
  }
  if (password.length < 6) {
    // toast "Password must be at least 6 characters"
    return;
  }
  if (password !== confirmPassword) {
    // toast "Passwords do not match"
    return;
  }
  setSaving(true);
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      username: username.trim().toLowerCase(),
      password,
      profile: {
        name: formData.name,
        age: Number(formData.age),
        sex: formData.sex,
        weightLbs: Number(formData.weightLbs),
        heightFt: Number(formData.heightFt),
        heightIn: Number(formData.heightIn),
        bodyFatPercent: Number(formData.bodyFatPercent),
        goal: formData.goal,
        activityLevel: formData.activityLevel,
        equipment: formData.equipment,
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) { /* toast "Registration Failed — {data.error}" */ setSaving(false); return; }
  localStorage.removeItem("@av/accessValidated");
  loadSession(data);   // populates AppContext
  setLocation("/home");
};

// BOTTOM NAV (mt-auto, p-6, flex gap-4):
//   Back button (flex-1 h-14 outline rounded-xl): shown when step > 1, calls handleBack()
//   Continue (flex-1 h-14 primary rounded-xl): steps 1-5, calls handleNext()
//   Create Account (flex-1 h-14 primary rounded-xl): step 6, calls handleSubmit()
//   All: text-lg, disabled during saving
//   Step transitions: animate-in slide-in-from-right-4 fade-in duration-300`,
  },
  {
    id: "cV",
    title: "Code V — Community Post Thread (FULL SOURCE)",
    desc: "Full CommunityPost.tsx — thread view, replies list, sticky reply input",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/CommunityPost.tsx (155 lines)
// Route: /community/:id  (dynamic route via wouter useRoute)

const [, params] = useRoute("/community/:id");
const postId = params?.id;
const [replyContent, setReplyContent] = useState("");

// DATA LOADING:
const { data: postData, isLoading, refetch } = useGetCommunityPost(postId || "", {
  query: { enabled: !!postId }
});
const createReply = useCreateReply();
const { post, replies } = postData as any;  // { post: {...}, replies: [...] }

// LOADING STATE: centered Loader2 spinner (w-8 h-8 animate-spin text-primary)
// NOT FOUND STATE: "Post not found." + Link "Back to Community" button

// STICKY HEADER (px-6 py-4, border-b, sticky top-0 z-10):
//   Ghost icon button (ArrowLeft) → Link href="/community"
//   "Discussion" title (font-semibold truncate)

// POST BODY SECTION (px-6 py-6 space-y-6 pb-32):
//   Avatar row:
//     Circle w-10 h-10 rounded-full bg-primary/10 text-primary
//     Letter: post.username.charAt(0).toUpperCase()
//     Username (font-medium) + full timestamp (text-xs muted, toLocaleString())
//   Title: h2 text-xl font-bold mb-2
//   Content: p whitespace-pre-wrap text-foreground/90

// REPLIES SECTION (border-t pt-6 space-y-4):
//   Header: "{replies.length} Replies" (font-semibold text-lg)
//   Empty: "No replies yet. Be the first!" (text-sm italic muted)
//   Each reply (flex space-x-3 bg-gray-50 p-4 rounded-xl border border-border/50):
//     Avatar w-8 h-8 rounded-full bg-secondary/10 text-secondary (shrink-0)
//     Letter: reply.username.charAt(0).toUpperCase()
//     Right:
//       Top row: username (text-sm font-medium) | date (text-[10px] muted, right)
//       Content: p text-sm text-foreground/80

// STICKY REPLY BAR (fixed, bottom-[64px] mobile / bottom-0 desktop, md:left-56):
//   bg-background border-t p-4
//   <form onSubmit={handleCreateReply} className="flex gap-2">
//     Input (flex-1, placeholder "Write a reply...", bg-gray-50)
//     Send button (size="icon", disabled if empty or pending)
//       Pending: Loader2 animate-spin | Idle: Send icon

const handleCreateReply = (e) => {
  e.preventDefault();
  if (!replyContent || !profile || !postId) return;
  createReply.mutate(
    { id: postId, data: { userId, username: profile.name, content: replyContent } },
    {
      onSuccess: () => { setReplyContent(""); refetch(); },
      onError: () => { /* toast "Failed to send reply" */ }
    }
  );
};
// API: POST /api/community/posts/:id/replies { userId, username, content }
// Response: saved reply { id, postId, userId, username, content, createdAt }`,
  },
  {
    id: "cG",
    title: "Code G — Check-In Screen (full logic)",
    desc: "3-step flow, all form fields & exact values, handleSubmit, handleApply, approve/reject, photo analysis trigger",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/CheckIn.tsx (744 lines)

import React, { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, TrendingDown, TrendingUp, Minus, Loader2, ClipboardList, ChevronLeft, Utensils, Bike, Check, X, Camera, Sparkles, Star, RefreshCw } from "lucide-react";
import { Link, useLocation } from "wouter";

const STEP_LABELS = ["Adherence", "Body Changes", "How You Feel", "Results"];

const ACTION_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  hold:                  { label: "Hold — No Changes",         color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" /> },
  adjust_diet:           { label: "Adjust Diet",               color: "text-amber-700",   bg: "bg-amber-50 border-amber-200",    icon: <TrendingDown className="w-6 h-6 text-amber-500" /> },
  adjust_cardio:         { label: "Adjust Cardio",             color: "text-blue-700",    bg: "bg-blue-50 border-blue-200",      icon: <TrendingUp className="w-6 h-6 text-blue-500" /> },
  adjust_diet_or_cardio: { label: "Adjust Diet or Cardio",     color: "text-orange-700",  bg: "bg-orange-50 border-orange-200",  icon: <Minus className="w-6 h-6 text-orange-500" /> },
  adherence_focus:       { label: "Focus on Adherence",        color: "text-violet-700",  bg: "bg-violet-50 border-violet-200",  icon: <ClipboardList className="w-6 h-6 text-violet-500" /> },
  coach_review:          { label: "Coach Review Needed",       color: "text-rose-700",    bg: "bg-rose-50 border-rose-200",      icon: <AlertTriangle className="w-6 h-6 text-rose-500" /> },
};

function SelectPill({ options, value, onChange }: { options: { label: string; value: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={\`px-3 py-1.5 rounded-full text-sm font-medium border transition-all \${
            value === o.value
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-white text-muted-foreground border-border hover:border-primary/40"
          }\`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function AdherenceSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const color = value >= 85 ? "text-emerald-600" : value >= 70 ? "text-amber-600" : "text-rose-600";
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">{label}</span>
        <span className={\`text-sm font-bold \${color}\`}>{value}%</span>
      </div>
      <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={0} max={100} step={5} className="w-full" />
    </div>
  );
}

export default function CheckIn() {
  const { state, setNutritionPlan, setCardioPlan } = useAppContext();
  const { profile, userId, weightEntries, nutritionPlan, cardioPlan, progressPhotos } = state;
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [adjustChoice, setAdjustChoice] = useState<"nutrition" | "cardio" | null>(null);
  const [adjustStatus, setAdjustStatus] = useState<"idle" | "applying" | "done" | "rejected">("idle");
  const [photoAnalysis, setPhotoAnalysis] = useState<any>(null);
  const [photoAnalysisStatus, setPhotoAnalysisStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  // Eligible pair: 2+ photos, newest and one >= 21 days older
  const eligiblePhotoPair = useMemo(() => {
    if (!progressPhotos || progressPhotos.length < 2) return null;
    const sorted = [...progressPhotos].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const newest = sorted[0];
    const cutoff = new Date(newest.date);
    cutoff.setDate(cutoff.getDate() - 21);
    const older = sorted.find(p => new Date(p.date) <= cutoff);
    if (!older) return null;
    const daysApart = Math.round((new Date(newest.date).getTime() - new Date(older.date).getTime()) / (1000 * 60 * 60 * 24));
    return { newest, older, daysApart };
  }, [progressPhotos]);

  const [form, setForm] = useState({
    mealAdherence: 80, cardioAdherence: 80, trainingAdherence: 80, stepsAdherence: 80,
    clothesFit: "same", lookLeaner: false, waistTrend: "same",
    hunger: "normal", energy: "normal", sleepQuality: "okay", stress: "normal",
    digestion: "good", bloating: false, waterRetention: false,
    trainingPerformance: "same", symptomsReported: false,
  });

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  const handleAnalyzePhotos = async () => {
    if (!userId || !profile) return;
    setPhotoAnalysisStatus("loading");
    try {
      const res = await fetch("/api/ai/compare-photos", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ userId, goal: profile.goal }),
      });
      if (!res.ok) throw new Error("Failed");
      setPhotoAnalysis(await res.json());
      setPhotoAnalysisStatus("done");
    } catch {
      setPhotoAnalysisStatus("error");
      toast({ title: "Photo analysis failed — please try again", variant: "destructive" });
    }
  };

  const avgAdherence = Math.round(
    (form.mealAdherence + form.cardioAdherence + form.trainingAdherence + form.stepsAdherence) / 4
  );

  const handleSubmit = async () => {
    if (!userId || !profile) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/check-in", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ ...form, userId, goal: profile.goal }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setResult(data); setAdjustChoice(null); setAdjustStatus("idle"); setStep(3);
    } catch {
      toast({ title: "Check-in failed — please try again", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApply = async (type: "nutrition" | "cardio") => {
    if (!userId || !profile || !result) return;
    setAdjustStatus("applying");
    try {
      const body: Record<string, any> = { adjustmentType: type, userId, goal: profile.goal, sex: profile.sex, age: profile.age, weightLbs: profile.weightLbs, activityLevel: profile.activityLevel };
      if (type === "nutrition") {
        body.currentCalories = nutritionPlan?.calories ?? 2000;
        body.currentProtein  = nutritionPlan?.protein  ?? 150;
        body.currentCarbs    = nutritionPlan?.carbs    ?? 200;
        body.currentFat      = nutritionPlan?.fat      ?? 60;
        body.calorieDelta    = result.calorieDelta;
      } else {
        body.currentSessionsPerWeek = cardioPlan?.daysPerWeek ?? 3;
        body.cardioSessionsDelta    = result.cardioSessionsDelta;
        body.cardioType             = cardioPlan?.type ?? "mixed";
      }
      const res = await fetch("/api/check-in/apply-adjustment", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");
      const updated = await res.json();
      if (type === "nutrition") {
        setNutritionPlan({ ...(nutritionPlan ?? {}), ...updated, calorieOverride: true });
        setAdjustStatus("done");
        setTimeout(() => setLocation("/nutrition"), 1500);
      } else {
        setCardioPlan(updated);
        setAdjustStatus("done");
      }
    } catch {
      toast({ title: "Could not apply adjustment — please try again", variant: "destructive" });
      setAdjustStatus("idle");
    }
  };

  const hasEnoughWeightData = (weightEntries?.length ?? 0) >= 2;

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/more">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2"><ArrowLeft className="w-5 h-5" /></Button>
        </Link>
        <h1 className="font-semibold">Weekly Check-In</h1>
      </div>

      <div className="px-6 py-6 space-y-6 animate-in fade-in duration-300">

        {/* Progress dots — steps 0-2 only */}
        {step < 3 && (
          <div className="flex items-center justify-center gap-2">
            {STEP_LABELS.slice(0, 3).map((label, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={\`h-2 rounded-full transition-all duration-300 \${i === step ? "w-8 bg-primary" : i < step ? "w-2 bg-primary/50" : "w-2 bg-border"}\`} />
              </div>
            ))}
          </div>
        )}

        {!hasEnoughWeightData && step < 3 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
            <strong>Tip:</strong> Log at least 2 weight entries for a more accurate trend analysis.
          </div>
        )}

        {/* ── STEP 0: ADHERENCE ── */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Adherence</h2>
              <p className="text-muted-foreground text-sm mt-1">How well did you stick to your plan this week?</p>
            </div>
            <Card>
              <CardContent className="p-5 space-y-6">
                <AdherenceSlider label="Meal Plan"  value={form.mealAdherence}     onChange={v => set("mealAdherence", v)} />
                <AdherenceSlider label="Cardio"     value={form.cardioAdherence}   onChange={v => set("cardioAdherence", v)} />
                <AdherenceSlider label="Training"   value={form.trainingAdherence} onChange={v => set("trainingAdherence", v)} />
                <AdherenceSlider label="Step Goal"  value={form.stepsAdherence}    onChange={v => set("stepsAdherence", v)} />
              </CardContent>
            </Card>
            <div className={\`rounded-xl p-4 text-center border \${avgAdherence >= 85 ? "bg-emerald-50 border-emerald-200" : avgAdherence >= 70 ? "bg-amber-50 border-amber-200" : "bg-rose-50 border-rose-200"}\`}>
              <p className={\`text-3xl font-bold \${avgAdherence >= 85 ? "text-emerald-700" : avgAdherence >= 70 ? "text-amber-700" : "text-rose-700"}\`}>{avgAdherence}%</p>
              <p className={\`text-sm font-medium \${avgAdherence >= 85 ? "text-emerald-600" : avgAdherence >= 70 ? "text-amber-600" : "text-rose-600"}\`}>
                {avgAdherence >= 85 ? "Great consistency!" : avgAdherence >= 70 ? "Room to improve" : "Prioritize adherence first"}
              </p>
            </div>
            <Button className="w-full h-12" onClick={() => setStep(1)}>Next <ArrowRight className="w-4 h-4 ml-2" /></Button>
          </div>
        )}

        {/* ── STEP 1: BODY CHANGES ── */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Body Changes</h2>
              <p className="text-muted-foreground text-sm mt-1">What's your body telling you beyond the scale?</p>
            </div>
            <Card>
              <CardContent className="p-5 space-y-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium">How do your clothes fit?</p>
                  <SelectPill value={form.clothesFit} onChange={v => set("clothesFit", v)}
                    options={[{ label: "Looser", value: "looser" }, { label: "Same", value: "same" }, { label: "Tighter", value: "tighter" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Do you look leaner in the mirror?</p>
                  <SelectPill value={form.lookLeaner ? "yes" : "no"} onChange={v => set("lookLeaner", v === "yes")}
                    options={[{ label: "Yes", value: "yes" }, { label: "No", value: "no" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Waist measurement / belly trend?</p>
                  <SelectPill value={form.waistTrend} onChange={v => set("waistTrend", v)}
                    options={[{ label: "Smaller", value: "down" }, { label: "Same", value: "same" }, { label: "Bigger", value: "up" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Noticeable bloating?</p>
                  <SelectPill value={form.bloating ? "yes" : "no"} onChange={v => set("bloating", v === "yes")}
                    options={[{ label: "Yes", value: "yes" }, { label: "No", value: "no" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Water retention / puffy feeling?</p>
                  <SelectPill value={form.waterRetention ? "yes" : "no"} onChange={v => set("waterRetention", v === "yes")}
                    options={[{ label: "Yes", value: "yes" }, { label: "No", value: "no" }]} />
                </div>
              </CardContent>
            </Card>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(0)}><ChevronLeft className="w-4 h-4 mr-1" /> Back</Button>
              <Button className="flex-1 h-12" onClick={() => setStep(2)}>Next <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </div>
          </div>
        )}

        {/* ── STEP 2: BIOFEEDBACK ── */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">How You Feel</h2>
              <p className="text-muted-foreground text-sm mt-1">Biofeedback helps catch issues the scale can't see.</p>
            </div>
            <Card>
              <CardContent className="p-5 space-y-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Hunger levels</p>
                  <SelectPill value={form.hunger} onChange={v => set("hunger", v)}
                    options={[{ label: "Low", value: "low" }, { label: "Normal", value: "normal" }, { label: "High", value: "high" }, { label: "Extreme", value: "extreme" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Energy levels</p>
                  <SelectPill value={form.energy} onChange={v => set("energy", v)}
                    options={[{ label: "Very Low", value: "very_low" }, { label: "Low", value: "low" }, { label: "Normal", value: "normal" }, { label: "High", value: "high" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Sleep quality</p>
                  <SelectPill value={form.sleepQuality} onChange={v => set("sleepQuality", v)}
                    options={[{ label: "Very Poor", value: "very_poor" }, { label: "Poor", value: "poor" }, { label: "Okay", value: "okay" }, { label: "Good", value: "good" }, { label: "Great", value: "great" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Stress</p>
                  <SelectPill value={form.stress} onChange={v => set("stress", v)}
                    options={[{ label: "Low", value: "low" }, { label: "Normal", value: "normal" }, { label: "High", value: "high" }, { label: "Very High", value: "very_high" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Digestion</p>
                  <SelectPill value={form.digestion} onChange={v => set("digestion", v)}
                    options={[{ label: "Good", value: "good" }, { label: "Okay", value: "okay" }, { label: "Poor", value: "poor" }, { label: "Severe Issues", value: "severe_bloating_or_constipation" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Training performance vs last week</p>
                  <SelectPill value={form.trainingPerformance} onChange={v => set("trainingPerformance", v)}
                    options={[{ label: "Much Worse", value: "significantly_worse" }, { label: "Worse", value: "worse" }, { label: "Same", value: "same" }, { label: "Better", value: "better" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Any symptoms to report? (cramps, dizziness, pain, mood shifts)</p>
                  <SelectPill value={form.symptomsReported ? "yes" : "no"} onChange={v => set("symptomsReported", v === "yes")}
                    options={[{ label: "No", value: "no" }, { label: "Yes", value: "yes" }]} />
                </div>
              </CardContent>
            </Card>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(1)}><ChevronLeft className="w-4 h-4 mr-1" /> Back</Button>
              <Button className="flex-1 h-12" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {isSubmitting ? "Analyzing…" : "Get My Results"}
              </Button>
            </div>
          </div>
        )}

        {/* ── STEP 3: RESULTS ── */}
        {step === 3 && result && (() => {
          const cfg = ACTION_CONFIG[result.action] ?? ACTION_CONFIG.coach_review;
          const isActionable = ["adjust_diet", "adjust_cardio", "adjust_diet_or_cardio"].includes(result.action);
          const canChoose = result.action === "adjust_diet_or_cardio";
          const currentCal = Number(nutritionPlan?.calories ?? 0);
          const newCal = currentCal + (result.calorieDelta ?? 0);
          const currentSessions = Number(cardioPlan?.daysPerWeek ?? 3);
          const newSessions = Math.min(6, Math.max(1, currentSessions + (result.cardioSessionsDelta ?? 0)));
          const resolvedChoice: "nutrition" | "cardio" | null = canChoose
            ? adjustChoice
            : result.action === "adjust_diet" ? "nutrition"
            : result.action === "adjust_cardio" ? "cardio"
            : null;

          return (
            <div className="space-y-6 pb-8">
              <div>
                <h2 className="text-2xl font-bold">This Week's Decision</h2>
                <p className="text-muted-foreground text-sm mt-1">Based on your adherence, biofeedback, and weight trend.</p>
              </div>

              {/* Action card */}
              <Card className={\`border-2 \${cfg.bg}\`}>
                <CardContent className="p-5 flex items-start gap-4">
                  <div className="mt-0.5 shrink-0">{cfg.icon}</div>
                  <div>
                    <p className={\`text-lg font-bold \${cfg.color}\`}>{cfg.label}</p>
                    <p className="text-sm text-muted-foreground mt-1">{result.reason}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendation */}
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Recommendation</p>
                  <p className="text-base font-medium text-foreground leading-relaxed">{result.recommendation}</p>
                </CardContent>
              </Card>

              {/* Photo analysis prompt */}
              {eligiblePhotoPair && photoAnalysisStatus === "idle" && (
                <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">Progress Photo Analysis Available</p>
                        <p className="text-xs text-muted-foreground">You have photos {eligiblePhotoPair.daysApart} days apart — ready for an AI visual comparison.</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">The AI will compare your before &amp; after photos to detect visible composition changes — muscle definition, midsection, and overall physique trend.</p>
                    <Button className="w-full h-10 gap-2" onClick={handleAnalyzePhotos}>
                      <Sparkles className="w-4 h-4" /> Analyze My Progress Photos
                    </Button>
                  </CardContent>
                </Card>
              )}

              {photoAnalysisStatus === "loading" && (
                <Card className="border-2 border-primary/20">
                  <CardContent className="p-6 flex flex-col items-center gap-3">
                    <Loader2 className="w-7 h-7 text-primary animate-spin" />
                    <p className="text-sm font-medium">Analyzing your progress photos…</p>
                    <p className="text-xs text-muted-foreground text-center">The AI is comparing your before &amp; after — this takes 10–20 seconds.</p>
                  </CardContent>
                </Card>
              )}

              {photoAnalysisStatus === "done" && photoAnalysis?.eligible && (() => {
                const ratingConfig: Record<string, { label: string; color: string; bg: string; stars: number }> = {
                  significant: { label: "Significant Progress", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", stars: 5 },
                  moderate:    { label: "Moderate Progress",    color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200", stars: 4 },
                  minimal:     { label: "Minimal Change",       color: "text-amber-700",   bg: "bg-amber-50 border-amber-200",   stars: 2 },
                  none:        { label: "No Visible Change",    color: "text-gray-600",    bg: "bg-gray-50 border-gray-200",     stars: 1 },
                  regression:  { label: "Regression Detected",  color: "text-rose-700",    bg: "bg-rose-50 border-rose-200",     stars: 0 },
                };
                const rc = ratingConfig[photoAnalysis.rating] ?? ratingConfig.none;
                return (
                  <Card className={\`border-2 \${rc.bg}\`}>
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Camera className="w-5 h-5 text-primary" />
                          <p className="font-semibold text-sm">AI Photo Analysis</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{photoAnalysis.daysApart} days apart</p>
                      </div>
                      <div className={\`rounded-lg px-4 py-3 flex items-center justify-between \${rc.bg}\`}>
                        <p className={\`font-bold text-sm \${rc.color}\`}>{rc.label}</p>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={\`w-4 h-4 \${i < rc.stars ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}\`} />
                          ))}
                        </div>
                      </div>
                      {photoAnalysis.areasImproved?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-emerald-700 mb-1.5">Areas Improved</p>
                          <div className="flex flex-wrap gap-1.5">
                            {photoAnalysis.areasImproved.map((area: string) => (
                              <span key={area} className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">{area}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {photoAnalysis.areasUnchanged?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-1.5">Unchanged</p>
                          <div className="flex flex-wrap gap-1.5">
                            {photoAnalysis.areasUnchanged.map((area: string) => (
                              <span key={area} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{area}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="bg-white/60 rounded-lg p-3 border border-current/10">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Coach's Note</p>
                        <p className="text-sm text-foreground leading-relaxed">{photoAnalysis.coachNote}</p>
                      </div>
                      {photoAnalysis.engineSignal === "improving" && (
                        <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <p className="text-xs font-medium">Photos confirm progress — your plan is working visually, even if the scale is slow.</p>
                        </div>
                      )}
                      {photoAnalysis.engineSignal === "stalled" && (
                        <div className="flex items-center gap-2 text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <p className="text-xs font-medium">No visible change detected — the adjustment above is supported by both scale trend and photos.</p>
                        </div>
                      )}
                      {photoAnalysis.engineSignal === "regressing" && (
                        <div className="flex items-center gap-2 text-rose-700 bg-rose-50 rounded-lg px-3 py-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <p className="text-xs font-medium">Regression detected in photos — consider flagging this for your coach's review.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })()}

              {/* Approval section */}
              {isActionable && adjustStatus !== "done" && adjustStatus !== "rejected" && (
                <div className="space-y-4">
                  <div className="border-t border-border pt-4">
                    <p className="text-sm font-semibold text-foreground mb-1">Apply This Adjustment</p>
                    <p className="text-xs text-muted-foreground">Choose how you'd like to reach your goal — you can always change this later.</p>
                  </div>
                  {/* Choice cards for adjust_diet_or_cardio */}
                  {canChoose && !adjustChoice && (
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setAdjustChoice("nutrition")} className="border-2 border-border rounded-xl p-4 text-left space-y-2 hover:border-primary/50 hover:bg-primary/5 transition-all">
                        <Utensils className="w-6 h-6 text-primary" />
                        <p className="font-semibold text-sm">Adjust Nutrition</p>
                        <p className="text-xs text-muted-foreground">{result.calorieDelta > 0 ? "+" : ""}{result.calorieDelta} kcal/day</p>
                        <p className="text-[11px] text-muted-foreground leading-tight">{result.calorieDelta < 0 ? "Good if you're full — reduce food intake slightly" : "Increase your food intake"}</p>
                      </button>
                      <button onClick={() => setAdjustChoice("cardio")} className="border-2 border-border rounded-xl p-4 text-left space-y-2 hover:border-primary/50 hover:bg-primary/5 transition-all">
                        <Bike className="w-6 h-6 text-blue-500" />
                        <p className="font-semibold text-sm">Add Movement</p>
                        <p className="text-xs text-muted-foreground">+{result.cardioSessionsDelta} session{result.cardioSessionsDelta > 1 ? "s" : ""}/week</p>
                        <p className="text-[11px] text-muted-foreground leading-tight">Good if you're hungry — burn more without eating less</p>
                      </button>
                    </div>
                  )}
                  {/* Adjustment detail card */}
                  {resolvedChoice && (
                    <Card className="border-2 border-primary/20 bg-primary/5">
                      <CardContent className="p-5 space-y-4">
                        {resolvedChoice === "nutrition" ? (
                          <>
                            <div className="flex items-center gap-3">
                              <Utensils className="w-5 h-5 text-primary shrink-0" />
                              <p className="font-semibold text-sm">Nutrition Adjustment</p>
                            </div>
                            {currentCal > 0 ? (
                              <div className="flex items-center gap-3">
                                <div className="text-center">
                                  <p className="text-2xl font-bold text-muted-foreground">{currentCal}</p>
                                  <p className="text-xs text-muted-foreground">current kcal</p>
                                </div>
                                <ArrowRight className="w-5 h-5 text-primary shrink-0" />
                                <div className="text-center">
                                  <p className="text-2xl font-bold text-primary">{newCal}</p>
                                  <p className="text-xs text-muted-foreground">new kcal</p>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                {result.calorieDelta > 0 ? "+" : ""}{result.calorieDelta} kcal/day adjustment will be applied to your nutrition targets.
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">Protein stays the same. Carbs adjust to meet the new target.</p>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center gap-3">
                              <Bike className="w-5 h-5 text-blue-500 shrink-0" />
                              <p className="font-semibold text-sm">Cardio Adjustment</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-center">
                                <p className="text-2xl font-bold text-muted-foreground">{currentSessions}</p>
                                <p className="text-xs text-muted-foreground">sessions/week</p>
                              </div>
                              <ArrowRight className="w-5 h-5 text-blue-500 shrink-0" />
                              <div className="text-center">
                                <p className="text-2xl font-bold text-blue-600">{newSessions}</p>
                                <p className="text-xs text-muted-foreground">sessions/week</p>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">Your cardio plan will be regenerated to match the new schedule. Eating stays the same.</p>
                          </>
                        )}
                        <div className="flex gap-3 pt-1">
                          <Button className="flex-1 h-11 bg-primary text-white" onClick={() => handleApply(resolvedChoice)} disabled={adjustStatus === "applying"}>
                            {adjustStatus === "applying" ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Applying…</> : <><Check className="w-4 h-4 mr-2" />Approve Change</>}
                          </Button>
                          <Button variant="outline" className="flex-1 h-11" onClick={() => { setAdjustStatus("rejected"); setAdjustChoice(null); }} disabled={adjustStatus === "applying"}>
                            <X className="w-4 h-4 mr-2" />Reject
                          </Button>
                        </div>
                        {canChoose && adjustChoice && (
                          <button className="text-xs text-muted-foreground underline w-full text-center" onClick={() => setAdjustChoice(null)}>← Choose differently</button>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* Done state */}
              {adjustStatus === "done" && (
                <div className="space-y-3">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-emerald-800 text-sm">Adjustment Applied</p>
                      <p className="text-emerald-700 text-xs mt-1">
                        {adjustChoice === "cardio" || result.action === "adjust_cardio"
                          ? "Your cardio plan has been updated. Head to the Cardio page to see your new schedule."
                          : \`Calorie target updated to \${(nutritionPlan?.calories ?? 0)} kcal. Now regenerate your meal plan so your meals reflect the new target.\`}
                      </p>
                    </div>
                  </div>
                  {(adjustChoice !== "cardio" && result.action !== "adjust_cardio") && (
                    <Button className="w-full h-12 bg-primary text-white gap-2" onClick={() => setLocation("/nutrition")}>
                      <RefreshCw className="w-4 h-4" /> Recalculate My Meal Plan
                    </Button>
                  )}
                </div>
              )}

              {/* Rejected state */}
              {adjustStatus === "rejected" && (
                <div className="bg-gray-50 border border-border rounded-xl p-4">
                  <p className="text-sm text-muted-foreground text-center">Recommendation dismissed — your current plan is unchanged.</p>
                </div>
              )}

              {/* Adherence summary grid */}
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">This Week's Adherence</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Meals",    value: form.mealAdherence },
                      { label: "Cardio",   value: form.cardioAdherence },
                      { label: "Training", value: form.trainingAdherence },
                      { label: "Steps",    value: form.stepsAdherence },
                    ].map(item => (
                      <div key={item.label} className="text-center bg-gray-50 rounded-lg p-3">
                        <p className={\`text-xl font-bold \${item.value >= 85 ? "text-emerald-600" : item.value >= 70 ? "text-amber-600" : "text-rose-600"}\`}>{item.value}%</p>
                        <p className="text-xs text-muted-foreground">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Coach review flag */}
              {result.coachReviewNeeded && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-rose-800 text-sm">Coach Review Flagged</p>
                    <p className="text-rose-700 text-xs mt-1">Share these results with your coach before making any changes to your plan.</p>
                  </div>
                </div>
              )}

              {adjustStatus !== "done" && (
                <Button variant="outline" className="w-full h-12" onClick={() => { setStep(0); setResult(null); setAdjustChoice(null); setAdjustStatus("idle"); setPhotoAnalysis(null); setPhotoAnalysisStatus("idle"); }}>
                  Start New Check-In
                </Button>
              )}
            </div>
          );
        })()}
      </div>
    </AppLayout>
  );
}`,
  },
  {
    id: "cH",
    title: "Code H — Labs Analyzer (SSE streaming)",
    desc: "PDF upload, paste text, lab type picker, ReadableStream SSE reader, results: markers, urgent flags, recommendations",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Labs.tsx

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, AlertCircle, CheckCircle, Info } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function Labs() {
  const { state } = useAppContext();
  const { profile, userId } = state;
  const { toast } = useToast();

  const [labType, setLabType] = useState("quest");
  const [labText, setLabText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<any | null>(null);

  // PDF upload — web only. On mobile, skip this and show paste textarea only.
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsParsing(true);
    const formData = new FormData();
    formData.append("pdf", file);
    try {
      const res = await fetch("/api/labs/parse-pdf", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Failed to parse PDF");
      const data = await res.json();
      setLabText(data.text);
      toast({ title: "PDF parsed successfully" });
    } catch {
      toast({ title: "Error parsing PDF", description: "Try pasting the text instead.", variant: "destructive" });
    } finally {
      setIsParsing(false);
    }
  };

  // SSE streaming — reads via response.body.getReader() (NOT EventSource).
  // On mobile (React Native/Expo): use EventSource polyfill or react-native-sse.
  const handleAnalyze = async () => {
    if (!labText || !profile) return;
    setIsAnalyzing(true);
    setProgress("Initializing analysis...");
    setResults(null);
    try {
      const response = await fetch("/api/ai/analyze-labs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, labText, labType: labType as any, goal: profile.goal, age: profile.age, sex: profile.sex })
      });
      if (!response.ok) throw new Error("Analysis failed");
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.type === 'progress') setProgress(data.message || "Analyzing...");
                else if (data.type === 'result') { setResults(data.data); setIsAnalyzing(false); }
                else if (data.type === 'error') throw new Error(data.error);
              } catch { /* ignore partial chunks */ }
            }
          }
        }
      }
    } catch {
      toast({ title: "Analysis failed", description: "Please try again later.", variant: "destructive" });
      setIsAnalyzing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal": return "bg-green-100 text-green-700 border-green-200";
      case "low": case "high": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "critical_low": case "critical_high": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === "normal") return <CheckCircle className="w-4 h-4 mr-1 text-green-500" />;
    if (status.includes("critical")) return <AlertCircle className="w-4 h-4 mr-1 text-red-500" />;
    return <Info className="w-4 h-4 mr-1 text-yellow-500" />;
  };

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lab Analyzer</h1>
          <p className="text-muted-foreground">Upload your blood work for AI insights.</p>
        </div>

        {!results && (
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Lab Provider</Label>
                <Select value={labType} onValueChange={setLabType}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quest">Quest Diagnostics</SelectItem>
                    <SelectItem value="labcorp">LabCorp</SelectItem>
                    <SelectItem value="other">Other / Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-gray-50/50 relative">
                  <input type="file" accept=".pdf" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  <div className="flex flex-col items-center pointer-events-none">
                    {isParsing ? <Loader2 className="w-10 h-10 text-primary animate-spin mb-3" /> : <Upload className="w-10 h-10 text-primary mb-3" />}
                    <p className="font-semibold text-foreground">Upload PDF Results</p>
                    <p className="text-xs text-muted-foreground mt-1">Tap to browse files</p>
                  </div>
                </div>
                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-border"></div>
                  <span className="flex-shrink-0 mx-4 text-muted-foreground text-xs uppercase tracking-wider">OR PASTE TEXT</span>
                  <div className="flex-grow border-t border-border"></div>
                </div>
                <Textarea placeholder="Paste your lab results here..." className="min-h-[150px] resize-none" value={labText} onChange={(e) => setLabText(e.target.value)} />
              </div>
              <Button className="w-full h-12 text-lg font-semibold" onClick={handleAnalyze} disabled={!labText || isAnalyzing}>
                {isAnalyzing ? <span className="flex items-center"><Loader2 className="w-5 h-5 animate-spin mr-2" /> {progress}</span> : "Analyze Results"}
              </Button>
            </CardContent>
          </Card>
        )}

        {results && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Analysis Report</h2>
              <Button variant="outline" size="sm" onClick={() => setResults(null)}>New Analysis</Button>
            </div>
            {results.urgentFlags?.length > 0 && (
              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-red-700 flex items-center mb-2">
                    <AlertCircle className="w-5 h-5 mr-2" /> Urgent Flags
                  </h3>
                  <ul className="list-disc pl-5 text-red-600 text-sm space-y-1">
                    {results.urgentFlags.map((flag: string, i: number) => <li key={i}>{flag}</li>)}
                  </ul>
                </CardContent>
              </Card>
            )}
            <Card><CardContent className="p-5"><p className="text-sm text-foreground/80 leading-relaxed">{results.summary}</p></CardContent></Card>
            <h3 className="font-bold text-lg pt-2">Key Markers</h3>
            <div className="space-y-3">
              {results.markers.map((marker: any, i: number) => (
                <Card key={i} className="overflow-hidden">
                  <div className="p-4 bg-white">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-foreground">{marker.name}</h4>
                        <p className="text-xs text-muted-foreground">Range: {marker.referenceRange} {marker.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{marker.value} <span className="text-xs font-normal text-muted-foreground">{marker.unit}</span></p>
                      </div>
                    </div>
                    <Badge variant="outline" className={\`mt-1 \${getStatusColor(marker.status)} flex w-fit items-center\`}>
                      {getStatusIcon(marker.status)}
                      {marker.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 border-t text-sm text-muted-foreground">{marker.interpretation}</div>
                </Card>
              ))}
            </div>
            {results.recommendations?.length > 0 && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-primary mb-3">Action Plan</h3>
                  <ul className="space-y-2">
                    {results.recommendations.map((rec: string, i: number) => (
                      <li key={i} className="text-sm flex items-start">
                        <span className="text-primary mr-2 font-bold">&bull;</span>
                        <span className="text-foreground/80">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
            <p className="text-[10px] text-muted-foreground/60 text-center px-4 italic pb-8">
              {results.disclaimer || "This AI analysis is for informational purposes only and does not constitute medical advice."}
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// RESULTS SHAPE from POST /api/ai/analyze-labs:
// { summary, urgentFlags: string[], markers: [{ name, value, unit, referenceRange, status, interpretation }], recommendations: string[], disclaimer }
// status: "normal" | "low" | "high" | "critical_low" | "critical_high"
// SSE stream emits: { type: "progress" } every 25 chunks, then { type: "result", data: {...} }`,
  },
  {
    id: "cI",
    title: "Code I — Home Screen (FULL SOURCE)",
    desc: "Full Home.tsx — greeting, targets cards, goal progress tracker w/ % bar, quick actions, active workout banner",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Home.tsx

import React from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dumbbell, Utensils, Droplets, Activity, FileText, Users, ArrowRight, TrendingDown, TrendingUp, Minus } from "lucide-react";
import brand from "@/brand.config";

const GOAL_LABELS: Record<string, string> = {
  lose_fat: "Lose Fat", build_muscle: "Build Muscle",
  maintain: "Maintain", recomp: "Body Recomposition",
};

export default function Home() {
  const { state } = useAppContext();
  const { profile, activeWorkout, dailyMealPlan, weightEntries } = state;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const quickActions = [
    { name: "Supplements", icon: Droplets, href: "/supplements", color: "bg-blue-50 text-blue-500" },
    { name: "Lab Analysis", icon: FileText, href: "/labs", color: "bg-purple-50 text-purple-500" },
    { name: "Cardio Plan", icon: Activity, href: "/cardio", color: "bg-rose-50 text-rose-500" },
    { name: "Community", icon: Users, href: "/community", color: "bg-orange-50 text-orange-500" },
  ];

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        {/* Header: greeting + logo */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground">{getGreeting()},</p>
            <h1 className="text-3xl font-bold tracking-tight">{profile?.name || "Athlete"}</h1>
          </div>
          <img src={\`\${import.meta.env.BASE_URL}\${brand.logoFile}\`} alt={brand.appName} className="w-28 h-28 object-contain" />
        </div>

        {/* Today's Targets — 2-column grid */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight">Today's Targets</h2>
          <div className="grid grid-cols-2 gap-4">
            <Card className="shadow-sm">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center text-muted-foreground mb-2">
                  <Utensils className="w-4 h-4 mr-2 text-primary" />
                  <span className="text-xs font-medium uppercase tracking-wider">Nutrition</span>
                </div>
                {dailyMealPlan ? (
                  <>
                    <p className="text-2xl font-bold">{dailyMealPlan.calories ?? dailyMealPlan.totalCalories}</p>
                    <p className="text-sm text-muted-foreground">{dailyMealPlan.protein ?? dailyMealPlan.totalProtein}g pro · {dailyMealPlan.carbs ?? dailyMealPlan.totalCarbs}g carbs · {dailyMealPlan.fat ?? dailyMealPlan.totalFat}g fat</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold text-muted-foreground">Not set</p>
                    <Link href="/nutrition"><Button variant="link" size="sm" className="px-0 h-auto text-primary">Setup Plan</Button></Link>
                  </>
                )}
              </CardContent>
            </Card>
            <Card className="shadow-sm">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center text-muted-foreground mb-2">
                  <Dumbbell className="w-4 h-4 mr-2 text-accent" />
                  <span className="text-xs font-medium uppercase tracking-wider">Training</span>
                </div>
                {activeWorkout ? (
                  <>
                    <p className="text-sm font-medium line-clamp-1">{activeWorkout.name}</p>
                    <p className="text-xs text-muted-foreground">{activeWorkout.daysPerWeek} days/week</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold text-muted-foreground">Not set</p>
                    <Link href="/workouts"><Button variant="link" size="sm" className="px-0 h-auto text-accent">Generate</Button></Link>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Goal Progress Tracker — shown only when weightEntries.length >= 1 */}
        {profile && weightEntries.length >= 1 && (() => {
          const sorted = [...weightEntries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          const startW = sorted[0].weightLbs;        // Number (cast in AppContext)
          const currentW = sorted[sorted.length - 1].weightLbs;
          const change = currentW - startW;
          const isLoseFat = profile.goal === "lose_fat" || profile.goal === "recomp";
          const isBuild = profile.goal === "build_muscle";
          const isPositive = isLoseFat ? change < 0 : isBuild ? change > 0 : Math.abs(change) < 2;
          const isNeutral = profile.goal === "maintain" || profile.goal === "recomp";
          // Implied target: 10% loss (lose_fat), 5% gain (build_muscle)
          const targetChange = isLoseFat ? startW * -0.10 : isBuild ? startW * 0.05 : 0;
          const progress = targetChange !== 0
            ? Math.min(100, Math.max(0, Math.round(Math.abs(change) / Math.abs(targetChange) * 100)))
            : Math.max(0, Math.min(100, 100 - Math.round(Math.abs(change) / 5 * 100)));
          const TrendIcon = isLoseFat ? TrendingDown : isBuild ? TrendingUp : Minus;
          const progressColor = isPositive ? "bg-accent" : isNeutral ? "bg-primary" : "bg-rose-400";
          const changeLabel = change === 0 ? "No change yet" : \`\${change > 0 ? "+" : ""}\${change.toFixed(1)} lbs since start\`;
          const statusLabel = isPositive ? "On track" : isNeutral ? "Stable" : "Check in";
          return (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight">Goal Progress</h2>
              <Link href="/progress">
                <Card className="hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={isPositive ? "w-8 h-8 rounded-lg flex items-center justify-center bg-accent/10" : isNeutral ? "w-8 h-8 rounded-lg flex items-center justify-center bg-primary/10" : "w-8 h-8 rounded-lg flex items-center justify-center bg-rose-50"}>
                          <TrendIcon className={isPositive ? "w-4 h-4 text-accent" : isNeutral ? "w-4 h-4 text-primary" : "w-4 h-4 text-rose-500"} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{GOAL_LABELS[profile.goal]}</p>
                          <p className="text-xs text-muted-foreground">{changeLabel}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{currentW.toFixed(1)}</p>
                        <p className="text-xs text-muted-foreground">lbs now</p>
                      </div>
                    </div>
                    {targetChange !== 0 && (
                      <>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className={\`h-full rounded-full transition-all duration-700 \${progressColor}\`} style={{ width: \`\${progress}%\` }} />
                        </div>
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Start: {startW.toFixed(1)} lbs</span>
                          <span className={isPositive ? "font-semibold text-accent" : "font-semibold text-muted-foreground"}>{statusLabel} · {progress}%</span>
                          <span>Target: {(startW + targetChange).toFixed(1)} lbs</span>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </div>
          );
        })()}

        {/* Quick Actions — 4-column grid */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight">Quick Actions</h2>
          <div className="grid grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.name} href={action.href}>
                  <div className="flex flex-col items-center space-y-2 cursor-pointer group">
                    <div className={\`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 \${action.color}\`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-medium text-center leading-tight">{action.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Active Workout Banner — only shown when activeWorkout !== null */}
        {activeWorkout && (
          <Card className="bg-primary text-primary-foreground border-transparent shadow-md overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Dumbbell className="w-24 h-24" />
            </div>
            <CardContent className="p-6 relative z-10 space-y-4">
              <div>
                <p className="text-primary-foreground/80 text-sm font-medium mb-1">Active Program</p>
                <h3 className="text-xl font-bold">{activeWorkout.name}</h3>
              </div>
              <Link href="/workouts">
                <Button variant="secondary" className="w-full h-12 bg-white text-primary hover:bg-white/90">
                  View Workout <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}`,
  },
  {
    id: "cF",
    title: "Code F — Supplements Tab (full React source)",
    desc: "Complete Supplements.tsx — empty state, generate call, priority sections, buy links, discount banner",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Supplements.tsx

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGenerateSupplements } from "@workspace/api-client-react";
import { Droplets, Loader2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import brand from "@/brand.config";

export default function Supplements() {
  const { state, setSupplements } = useAppContext();
  const { profile, supplements } = state;
  const generateSupplements = useGenerateSupplements();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    if (!profile) return;
    setIsGenerating(true);
    generateSupplements.mutate({
      data: {
        goal: profile.goal,
        sex: profile.sex,
        age: profile.age,
        bodyFatPercent: profile.bodyFatPercent,
        activityLevel: profile.activityLevel,
      }
    }, {
      onSuccess: (data) => {
        setSupplements(data.supplements);
        setIsGenerating(false);
      },
      onError: () => {
        toast({ title: "Failed to generate supplements", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  const getPriorityColor = (priority: string) => {
    if (priority === 'essential') return "bg-red-100 text-red-700 border-red-200";
    if (priority === 'recommended') return "bg-blue-100 text-blue-700 border-blue-200";
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  if (!supplements) {
    return (
      <AppLayout>
        <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Supplement Stack</h1>
            <p className="text-muted-foreground">AI-curated recommendations based on your profile.</p>
          </div>
          <Card>
            <CardContent className="p-6 text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                  <Droplets className="w-8 h-8" />
                </div>
              </div>
              <div>
                <p className="font-medium text-foreground">Optimize Your Results</p>
                <p className="text-sm text-muted-foreground mt-2">We'll analyze your goal ({profile?.goal.replace('_', ' ')}) and biological profile to build the perfect stack.</p>
              </div>
              <Button className="w-full h-12 text-lg font-semibold" onClick={handleGenerate} disabled={isGenerating}>
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Generate Stack"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const essential = supplements.filter(s => s.priority === 'essential');
  const recommended = supplements.filter(s => s.priority === 'recommended');
  const optional = supplements.filter(s => s.priority === 'optional');

  const renderSection = (title: string, items: any[]) => {
    if (!items.length) return null;
    return (
      <div className="space-y-4 mb-6">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="space-y-3">
          {items.map((sup, i) => (
            <Card key={i} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 bg-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-foreground">{sup.name}</h3>
                      <p className="text-sm font-medium text-primary mt-1">{sup.dosage} &bull; {sup.timing}</p>
                    </div>
                    <Badge variant="outline" className={\`\${getPriorityColor(sup.priority)} capitalize\`}>
                      {sup.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3">{sup.benefit}</p>
                </div>
                <div className="bg-gray-50 p-3 border-t flex justify-end">
                  <a
                    href={\`\${brand.supplementPartner.storeUrl}/search?q=\${encodeURIComponent(sup.name)}\`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-primary hover:text-primary/80 flex items-center"
                  >
                    Find on {brand.supplementPartner.store} <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Stack</h1>
            <p className="text-muted-foreground">Curated for {{ lose_fat: "fat loss", build_muscle: "muscle gain", maintain: "maintenance", recomp: "body recomposition" }[profile?.goal ?? ""] ?? profile?.goal}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setSupplements([])}>Refresh</Button>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex items-start space-x-3">
            <Droplets className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-primary">Partner Discount</p>
              <p className="text-xs text-foreground/80 mt-1">Use code <span className="font-bold">{brand.supplementPartner.discountCode}</span> for {brand.supplementPartner.discountPct}% off all orders at {brand.supplementPartner.store}</p>
            </div>
          </CardContent>
        </Card>

        <div className="pb-8">
          {renderSection("Essential", essential)}
          {renderSection("Highly Recommended", recommended)}
          {renderSection("Optional Support", optional)}
        </div>
      </div>
    </AppLayout>
  );
}

// SUPPLEMENT ITEM SHAPE (returned by POST /api/ai/supplements):
// { name, dosage, timing, benefit, priority: "essential"|"recommended"|"optional", brand, url }
// ALL urls point to scoobyhealth.com — use Linking.openURL(url) on mobile
// setSupplements([]) → triggers re-generate (does not call API, just clears state)`,
  },
  {
    id: "cE",
    title: "Code E — All Remaining Routes",
    desc: "Users CRUD, weight entries, food logs, barcode scanner, workouts, progress photos, full route list",
    content: `// SOURCE: multiple route files

// ── users.ts ──

// GET /api/users/:userId
//   Returns user without passwordHash. 404 if not found.

// PUT /api/users/:userId
//   Strips passwordHash and username before update (cannot change these via this route)
//   Sets updatedAt = new Date()
//   Used to save AI plans: { nutritionPlan }, { activeWorkout }, { cardioPlan }, { supplements }
//   Also: { name, age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel, equipment, bio, avatarUri }
//   200: { ...UserObject without passwordHash }

// GET /api/users/:userId/weight-entries
//   Returns array ordered by createdAt ASC (oldest first)
//   weightLbs returned as string (numeric in DB) — parseFloat() on client

// POST /api/users/:userId/weight-entries
//   Body: { date: "YYYY-MM-DD", weightLbs: number, notes?: string }
//   200: { id, userId, date, weightLbs, notes, createdAt }

// DELETE /api/users/:userId/weight-entries/:entryId
//   entryId = integer id from weight_entries table
//   200: { ok: true }

// ── nutrition.ts ──

// GET /api/nutrition/barcode/:barcode
//   Calls Open Food Facts API: world.openfoodfacts.org/api/v0/product/:barcode.json
//   Returns: { barcode, name, brand, servingSize, calories, protein, carbs, fat, fiber, sugar, sodium }
//   404 if not found in Open Food Facts

// GET /api/nutrition/logs?userId=:userId&date=:date
//   date is optional. Omit to get all logs for that user.
//   Returns: [{ id, userId, date, mealName, item, portion, calories, protein, carbs, fat }]

// POST /api/nutrition/logs
//   Body: { userId, date, mealName, item, portion, calories, protein, carbs, fat }
//   201: { ...foodLog }

// DELETE /api/nutrition/logs/:id
//   200: { success: true }

// ── workouts.ts ──

// GET /api/workouts?userId=:userId
//   Returns all workout programs for user (id as string)
//   Each: { id, userId, program: { ...WorkoutPlan }, isActive, createdAt }

// POST /api/workouts
//   Body: { userId, program: { ...WorkoutPlan } }
//   First sets all existing workouts for userId to isActive: false
//   Then inserts new one with isActive: true
//   201: { id, userId, program, isActive, createdAt }

// ── progress.ts ──

// GET /api/progress/photos?userId=:userId
//   Returns all photos for user (id as string)
//   Each: { id, userId, date, photoUri: "data:image/jpeg;base64,...", label, createdAt }

// POST /api/progress/photos
//   Body: { userId, date: "YYYY-MM-DD", photoUri: "data:image/jpeg;base64,...", label?: string }
//   photoUri is stored as-is in the DB (base64 data URI)
//   The /api/ai/compare-photos endpoint reads photoUri from DB and sends to gpt-4o
//   201: { id, userId, date, photoUri, label, createdAt }

// DELETE /api/progress/photos/:id
//   200: { success: true }

// ── COMPLETE API ROUTE LIST ──
// Auth:
//   POST /api/auth/validate-code
//   POST /api/auth/register
//   POST /api/auth/login
//   POST /api/auth/logout
//   GET  /api/auth/me
//
// Users:
//   GET  /api/users/:userId
//   PUT  /api/users/:userId
//   GET  /api/users/:userId/weight-entries
//   POST /api/users/:userId/weight-entries
//   DEL  /api/users/:userId/weight-entries/:entryId
//
// AI:
//   POST /api/ai/nutrition
//   POST /api/ai/nutrition/refresh-meals
//   POST /api/ai/nutrition/regenerate-meal
//   POST /api/ai/rebalance-meals
//   POST /api/ai/workout
//   POST /api/ai/cardio
//   POST /api/ai/supplements
//   POST /api/ai/scan-food
//   POST /api/ai/compare-photos
//   POST /api/ai/analyze-labs  (SSE stream)
//
// Check-In:
//   POST /api/check-in
//   POST /api/check-in/apply-adjustment
//   GET  /api/check-in/history?userId=
//
// Nutrition Logs:
//   GET  /api/nutrition/barcode/:barcode
//   GET  /api/nutrition/logs?userId=&date=
//   POST /api/nutrition/logs
//   DEL  /api/nutrition/logs/:id
//
// Workouts:
//   GET  /api/workouts?userId=
//   POST /api/workouts
//
// Progress:
//   GET  /api/progress/photos?userId=
//   POST /api/progress/photos
//   DEL  /api/progress/photos/:id`,
  },
  {
    id: "cW",
    title: "Code W — App.tsx (Router + ProtectedRoute)",
    desc: "Full wouter router, all routes, ProtectedRoute guard logic — exact redirect conditions",
    content: `// FULL SOURCE: artifacts/web-app/src/App.tsx

import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider, useAppContext } from "@/context/AppContext";
import { Loader2 } from "lucide-react";
// (all page imports omitted for brevity — import each page component)

const queryClient = new QueryClient();

// ── PROTECTED ROUTE GUARD ──
// Shows spinner while state.loading === true
// ProtectedRoute redirect logic (in order):
//   1. state.loading → show spinner
//   2. !state.authorized && !accessValidated → <Redirect to="/access" />
//      (accessValidated = localStorage.getItem("@av/accessValidated") === "true")
//   3. !state.authorized && accessValidated && path !== "/onboarding" → <Redirect to="/onboarding" />
//   4. state.authorized && !state.onboarded && path !== "/onboarding" → <Redirect to="/onboarding" />
//   5. All checks pass → render <Component />

function ProtectedRoute({ component: Component, path }: { component: React.ComponentType; path?: string }) {
  const { state } = useAppContext();
  if (state.loading) {
    return <div className="flex items-center justify-center min-h-[100dvh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  const accessValidated = localStorage.getItem("@av/accessValidated") === "true";
  if (!state.authorized && !accessValidated)                              return <Redirect to="/access" />;
  if (!state.authorized && accessValidated && path !== "/onboarding")     return <Redirect to="/onboarding" />;
  if (state.authorized && !state.onboarded && path !== "/onboarding")     return <Redirect to="/onboarding" />;
  return <Component />;
}

// ── ROUTER: all routes ──
function Router() {
  const { state } = useAppContext();
  if (state.loading) {
    return <div className="flex items-center justify-center min-h-[100dvh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  return (
    <Switch>
      <Route path="/"              component={() => <Redirect to={state.authorized ? "/home" : "/access"} />} />
      <Route path="/access"        component={Access} />
      <Route path="/onboarding"    component={() => <ProtectedRoute component={Onboarding}     path="/onboarding" />} />
      <Route path="/home"          component={() => <ProtectedRoute component={Home} />} />
      <Route path="/workouts"      component={() => <ProtectedRoute component={Workouts} />} />
      <Route path="/nutrition"     component={() => <ProtectedRoute component={Nutrition} />} />
      <Route path="/progress"      component={() => <ProtectedRoute component={Progress} />} />
      <Route path="/more"          component={() => <ProtectedRoute component={More} />} />
      <Route path="/labs"          component={() => <ProtectedRoute component={Labs} />} />
      <Route path="/supplements"   component={() => <ProtectedRoute component={Supplements} />} />
      <Route path="/community"     component={() => <ProtectedRoute component={Community} />} />
      <Route path="/community/:id" component={() => <ProtectedRoute component={CommunityPost} />} />
      <Route path="/cardio"        component={() => <ProtectedRoute component={Cardio} />} />
      <Route path="/custom-macros" component={() => <ProtectedRoute component={CustomMacros} />} />
      <Route path="/weight-history"component={() => <ProtectedRoute component={WeightHistory} />} />
      <Route path="/profile"       component={() => <ProtectedRoute component={Profile} />} />
      <Route path="/check-in"      component={() => <ProtectedRoute component={CheckIn} />} />
      <Route path="/rork"          component={RorkReference} />
      <Route component={NotFound} />
    </Switch>
  );
}

// ── APP ROOT ──
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
export default App;

// ROUTE TABLE SUMMARY:
// /             → redirect to /home (auth) or /access (unauth)
// /access       → Access page (unprotected)
// /onboarding   → ProtectedRoute (allows accessValidated localStorage)
// /home         → ProtectedRoute
// /workouts     → ProtectedRoute
// /nutrition    → ProtectedRoute
// /progress     → ProtectedRoute
// /more         → ProtectedRoute
// /labs         → ProtectedRoute
// /supplements  → ProtectedRoute
// /community    → ProtectedRoute
// /community/:id→ ProtectedRoute (CommunityPost detail)
// /cardio       → ProtectedRoute
// /custom-macros→ ProtectedRoute
// /weight-history→ProtectedRoute
// /profile      → ProtectedRoute
// /check-in     → ProtectedRoute
// /rork         → unprotected (Rork reference doc)`,
  },
  {
    id: "cX",
    title: "Code X — AppLayout.tsx (BottomNav + Sidebar)",
    desc: "Full nav shell — 6-tab bottom bar (mobile), sidebar (md+), safe-area padding, active state logic",
    content: `// FULL SOURCE: artifacts/web-app/src/components/layout/AppLayout.tsx

import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Dumbbell, Activity, Utensils, TrendingUp, MoreHorizontal } from "lucide-react";
import brand from "@/brand.config";

// ── TAB DEFINITION (used by both BottomNav and Sidebar) ──
const tabs = [
  { name: "Home",      href: "/home",      icon: Home },
  { name: "Workouts",  href: "/workouts",  icon: Dumbbell },
  { name: "Cardio",    href: "/cardio",    icon: Activity },
  { name: "Nutrition", href: "/nutrition", icon: Utensils },
  { name: "Progress",  href: "/progress",  icon: TrendingUp },
  { name: "More",      href: "/more",      icon: MoreHorizontal },
];
// isActive = location.startsWith(tab.href)

// ── BOTTOM NAV (mobile only, md:hidden) ──
export function BottomNav() {
  const [location] = useLocation();
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden"
         style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const isActive = location.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href} className="flex-1 h-full">
              <div className={\`flex flex-col items-center justify-center h-full space-y-1 transition-colors \${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}\`}>
                <Icon className={\`w-5 h-5 \${isActive ? "fill-primary/20" : ""}\`} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{tab.name}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// ── SIDEBAR (desktop, md:flex, fixed left, w-56) ──
export function Sidebar() {
  const [location] = useLocation();
  return (
    <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-56 flex-col bg-card border-r border-border z-40">
      {/* Logo header */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-border shrink-0">
        <img src={\`\${import.meta.env.BASE_URL}\${brand.logoFile}\`} alt={brand.appName} className="w-8 h-8 rounded-lg object-contain" />
        <span className="font-semibold text-sm leading-tight text-foreground">
          {brand.appName.split(" ")[0]}<br />{brand.appName.split(" ").slice(1).join(" ")}
        </span>
      </div>
      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {tabs.map((tab) => {
          const isActive = location.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href}>
              <div className={\`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer \${isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted hover:text-foreground"}\`}>
                <Icon className={\`w-5 h-5 shrink-0 \${isActive ? "fill-primary/20" : ""}\`} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-sm">{tab.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      {/* Footer */}
      <div className="px-5 py-4 border-t border-border shrink-0">
        <p className="text-[10px] text-muted-foreground leading-snug">{brand.poweredBy}</p>
      </div>
    </aside>
  );
}

// ── APP LAYOUT SHELL ──
export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 md:ml-56 min-h-[100dvh]">
        <main className="flex-1 pb-16 md:pb-0 overflow-y-auto">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}

// MOBILE BUILD NOTES:
// Replace BottomNav with React Native bottom tab navigator (6 tabs)
// Tab order: Home | Workouts | Cardio | Nutrition | Progress | More
// Active: primary color (#06B6D4) + fill-primary/20 fill on icon
// Inactive: muted foreground + strokeWidth 2
// Safe area: paddingBottom = insets.bottom
// Replace Sidebar with drawer navigator on mobile (md:hidden equivalent)`,
  },
  {
    id: "cY",
    title: "Code Y — brand.config.ts (frontend + backend)",
    desc: "All brand values, colors, supplement partner, NuEthix catalog — used throughout app and AI prompts",
    content: `// ── FRONTEND: artifacts/web-app/src/brand.config.ts ──
const brand = {
  appName:     "Advanced Vitality",
  tagline:     "Your health, optimized by AI.",
  logoFile:    "av-logo.png",           // served from /app/public/av-logo.png
  website:     "advancedvitalityhrt.com",
  footerText:  "Powered by NuEthix Formulations · advancedvitalityhrt.com",
  poweredBy:   "Powered by NuEthix Formulations",

  colors: {
    primary:      "191 95% 36%",    // teal  #06B6D4 — HSL for Tailwind CSS vars
    accent:       "142 71% 45%",    // green #22C55E
    background:   "165 29% 97%",    // #F5F9F8
    border:       "172 35% 86%",
    ring:         "191 95% 36%",
    gradientFrom: "#0891B2",
    gradientTo:   "#06B6D4",
  },

  supplementPartner: {
    brand:             "NuEthix Formulations",
    store:             "ScoobyHealth.com",
    storeUrl:          "https://www.scoobyhealth.com",
    discountCode:      "SCOOBY10",
    discountPct:       10,
    shakeProduct:      "NuEthix ISO Perfect Protein",
    shakeProductShort: "NuEthix ISO Perfect",
  },

  loginFeatures: [
    { label: "AI-Powered Plans",    desc: "Personalized workouts and nutrition built around your body and goals" },
    { label: "HRT & GLP-1 Ready",   desc: "Programs specifically designed for hormone therapy and peptide patients" },
    { label: "Lab Analyzer",         desc: "Upload bloodwork and get instant AI insights on your markers" },
    { label: "NuEthix Supplements", desc: "Expert supplement stack recommendations with exclusive member discounts" },
  ],
};
export default brand;

// ── BACKEND: artifacts/api-server/src/brand.config.ts ──
// (Used in auth.ts for access code, and in ai.ts for supplement AI prompts)
const brand = {
  appName:                  "Advanced Vitality",
  accessCode:               "advancedvitality123",  // validated by POST /api/auth/validate-code
  supplementBrand:          "NuEthix",
  supplementBrandFull:      "NuEthix Formulations",
  supplementStore:          "ScoobyHealth.com",
  supplementStoreUrl:       "https://www.scoobyhealth.com",
  supplementDiscountCode:   "SCOOBY10",
  supplementDiscountPct:    10,
  shakeProduct:             "NuEthix ISO Perfect Protein",

  // Full catalog injected verbatim into AI supplement prompt:
  supplementCatalog: \`
NUETHIX PRODUCT CATALOG — ALL purchase links go to ScoobyHealth.com:
1.  Thyro-Boost by NuEthix | https://www.scoobyhealth.com/products/thyro-boost | Natural thyroid support, prevents metabolic slowdown during dieting — ESSENTIAL for fat loss and GLP-1 patients
2.  Liposomal L-Carnitine by NuEthix | https://www.scoobyhealth.com/products/liposomal-l-carnitine | Fat burning via fatty acid transport, mitochondrial energy — ESSENTIAL for fat loss and GLP-1 patients
3.  Nu-Creatine by NuEthix | https://www.scoobyhealth.com/products/nu-creatine | 5g creatine monohydrate, strength, muscle energy, performance — ESSENTIAL for muscle building
4.  Nu-D3 + K2 by NuEthix | https://www.scoobyhealth.com/products/nu-d3-k2-and-reishi | Vitamin D3 + K2 + Reishi mushroom, immunity, bone health, mood
5.  Nu-Glutamine by NuEthix | https://www.scoobyhealth.com/products/nu-glutamine | 5g L-glutamine, muscle recovery, gut lining health, immune resilience
6.  GDA-MAX Pro by NuEthix | https://www.scoobyhealth.com/products/gda-max-pro | Glucose disposal agent, blood sugar balance, insulin sensitivity
7.  Ashwagandha KSM-66 by NuEthix | https://www.scoobyhealth.com/products/ashwaganda-ksm-66 | 500mg KSM-66, cortisol control, stress adaptation
8.  Herbal Adrena+ by NuEthix | https://www.scoobyhealth.com/products/herbal-adrena | Adrenal gland support, sustained energy, stress response
9.  Prosorb+ Magnesium by NuEthix | https://www.scoobyhealth.com/products/prosorb-magnesium-flavored | Highly bioavailable magnesium, sleep quality, muscle function
10. Fatty Acids Pro by NuEthix | https://www.scoobyhealth.com/products/fatty-acids-pro | Ultra-concentrated omega-3 EPA+DHA, cardiovascular, brain health
11. Medipure DS by NuEthix | https://www.scoobyhealth.com/products/medipure | Liver detox support, digestion, bloating relief, nutrient absorption
12. DHEA Capsules by NuEthix | https://www.scoobyhealth.com/products/dhea-capsules | Liposomal DHEA, healthy aging hormone levels — for patients 35+, HRT patients
13. Estro-Cort by NuEthix | https://www.scoobyhealth.com/products/estro-cort | DIM + calcium D-glucarate, estrogen metabolism — HRT support, females
14. Nu-Woman by NuEthix | https://www.scoobyhealth.com/products/nu-woman | Perimenopause/menopause hormone balance (magnesium, zinc, B6, Shatavari, Dong Quai)
15. Cort-Eaze by NuEthix | https://www.scoobyhealth.com/products/cort-eaze | Cortisol and stress reduction, adrenal function, mood support
16. Bloat-Eaze Pro by NuEthix | https://www.scoobyhealth.com/products/bloat-eaze-pro | Bovine serum, gut mucosal lining, reduces bloat
17. Nu-Multi by NuEthix | https://www.scoobyhealth.com/products/nu-multi | Pharmaceutical-grade bioavailable multivitamin
18. Flora-Protect by NuEthix | https://www.scoobyhealth.com/products/flora-protect | Patented probiotic strains, gut microbiome fortification
19. NU-LYTES by NuEthix | https://www.scoobyhealth.com/products/essential-energy-bcaa-eaa-keto-salts-copy | Electrolytes, hydration, performance support
\`.trim(),
};
export default brand;

// KEY FACTS FOR MOBILE BUILD:
// - Access code: "advancedvitality123" (always lowercase)
// - Logo file: "av-logo.png" (fetch from server or bundle locally)
// - Primary color: #06B6D4 (teal), Accent: #22C55E (green), BG: #F5F9F8
// - Supplement purchase URL: https://www.scoobyhealth.com
// - Discount code: SCOOBY10 (10% off)
// - The AI uses supplementCatalog in the system prompt for /api/ai/supplements`,
  },
];


function CopyButton({ targetId, content }: { targetId: string; content: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  function handleCopy() {
    const el = document.getElementById(targetId) as HTMLTextAreaElement | null;
    if (el) {
      el.select();
      el.setSelectionRange(0, 99999);
    }
    const doFallback = () => {
      try {
        if (el) el.focus();
        const ok = document.execCommand("copy");
        setStatus(ok ? "copied" : "error");
      } catch {
        setStatus("error");
      }
      setTimeout(() => setStatus("idle"), 2500);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(content).then(() => {
        setStatus("copied");
        setTimeout(() => setStatus("idle"), 2500);
      }).catch(doFallback);
    } else {
      doFallback();
    }
  }

  return (
    <button
      onClick={handleCopy}
      style={{
        background: status === "copied" ? "#22C55E" : status === "error" ? "#f59e0b" : "#06B6D4",
        color: "white",
        border: "none",
        borderRadius: 8,
        padding: "8px 20px",
        fontSize: 13,
        fontWeight: 700,
        cursor: "pointer",
        flexShrink: 0,
        transition: "background 0.15s",
        whiteSpace: "nowrap",
      }}
    >
      {status === "copied" ? "✓ Copied!" : status === "error" ? "Select → Ctrl+C" : "Copy"}
    </button>
  );
}

function CopyAllButton() {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  function handleCopy() {
    const all = sections.map((s, i) => {
      const isCode = s.id.startsWith("c");
      const label = isCode ? s.id.toUpperCase() : `Section ${i + 1}`;
      return `\n\n${"=".repeat(60)}\n${label}: ${s.title}\n${"=".repeat(60)}\n\n${s.content}`;
    }).join("");

    const doFallback = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = all;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        setStatus(ok ? "copied" : "error");
      } catch {
        setStatus("error");
      }
      setTimeout(() => setStatus("idle"), 3000);
    };

    if (navigator.clipboard) {
      navigator.clipboard.writeText(all).then(() => {
        setStatus("copied");
        setTimeout(() => setStatus("idle"), 3000);
      }).catch(doFallback);
    } else {
      doFallback();
    }
  }

  return (
    <button
      onClick={handleCopy}
      style={{
        width: "100%",
        padding: "16px",
        fontSize: 16,
        fontWeight: 700,
        border: "none",
        borderRadius: 12,
        cursor: "pointer",
        marginBottom: 24,
        background: status === "copied" ? "#22C55E" : status === "error" ? "#f59e0b" : "#06B6D4",
        color: "white",
        transition: "background 0.15s",
        boxShadow: "0 2px 8px rgba(6,182,212,0.3)",
      }}
    >
      {status === "copied" ? "✓ All 27 Sections Copied — paste into Rork!" : status === "error" ? "Try again or use Ctrl+A, Ctrl+C below" : "Copy All 27 Sections at Once"}
    </button>
  );
}

export default function RorkReference() {
  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: "#F5F9F8", minHeight: "100vh", padding: "24px 16px" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: "#06B6D4", marginBottom: 4 }}>Advanced Vitality — Rork Reference</h1>
      <p style={{ fontSize: 13, color: "#555", marginBottom: 16 }}>
        27 sections total — sections 1–5 are specs, Code A–V are backend + every screen + AppContext + auth flow. Paste all into Rork before building.
      </p>
      <CopyAllButton />

      {sections.map((sec, i) => {
        const isCode = sec.id.startsWith("c");
        const label = isCode ? sec.id.toUpperCase() : `Section ${i + 1}`;
        return (
          <div key={sec.id} style={{ background: "white", borderRadius: 12, padding: 20, marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
            {i === 5 && (
              <div style={{ margin: "8px 0 20px", fontSize: 12, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 1 }}>
                Backend Source Code — paste so Rork knows exactly how the server works
              </div>
            )}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#06B6D4" }}>{label} — {sec.title.replace(/^(Section \d+ — |Code [A-E] — )/, "")}</div>
                <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{sec.desc}</div>
              </div>
              <CopyButton targetId={sec.id} content={sec.content} />
            </div>
            <textarea
              id={sec.id}
              readOnly
              value={sec.content}
              style={{
                width: "100%",
                height: 200,
                fontFamily: "'SF Mono', 'Fira Code', 'Menlo', monospace",
                fontSize: 11,
                lineHeight: 1.6,
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: 12,
                resize: "vertical",
                color: "#1a1a1a",
                background: "#f8fafc",
                outline: "none",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
