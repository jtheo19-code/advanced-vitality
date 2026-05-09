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
    title: "Code C — AI Nutrition & Workout (ai.ts part 1, FULL SOURCE)",
    desc: "Full source: workout route, calcMacros, nutrition route, shake integration, refresh-meals, regenerate-meal",
    content: `// FULL SOURCE: artifacts/api-server/src/routes/ai.ts (part 1, lines 1–434)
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

    const prompt = \`Create a detailed \${daysPerWeek}-day workout program for:
- Age: \${age}, Sex: \${sex}
- Weight: \${weightLbs} lbs, Body Fat: \${bodyFatPercent}%
- Goal: \${goalMap[goal] || goal}
- Activity Level: \${activityLevel}
- Equipment: \${equipMap[equipment] || equipment}

Return a JSON object with this exact structure:
{
  "name": "Program Name",
  "description": "Brief description",
  "daysPerWeek": \${daysPerWeek},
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
Return ONLY valid JSON, no markdown, no explanation.\`;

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
    sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9,
  };
  const tdee = Math.round(bmr * (activityMultipliers[activityLevel] ?? 1.55));

  let calories: number;
  let protein: number;
  let fatCalPct: number;
  const isMale = sex === "male";

  switch (goal) {
    case "lose_fat":
      calories = Math.round(tdee * 0.80); protein = Math.round(weightLbs * (isMale ? 1.25 : 1.0)); fatCalPct = 0.25; break;
    case "build_muscle":
      calories = Math.round(tdee * 1.10); protein = Math.round(weightLbs * (isMale ? 1.4 : 1.2)); fatCalPct = 0.28; break;
    case "recomp":
      calories = Math.round(tdee * 0.95); protein = Math.round(weightLbs * (isMale ? 1.25 : 1.0)); fatCalPct = 0.25; break;
    default:
      calories = tdee; protein = Math.round(weightLbs * (isMale ? 1.25 : 1.0)); fatCalPct = 0.28;
  }

  const fat   = Math.round((calories * fatCalPct) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  const deficit = calories - tdee;
  return { calories, protein, carbs, fat, tdee, deficit };
}

const SHAKE_BRAND = brand.shakeProduct;

router.post("/ai/nutrition", async (req: Request, res: Response) => {
  try {
    const { age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel, mealsPerDay,
      customCalories, customProtein, customCarbs, customFat, includeShakes, shakesPerDay } = req.body;
    const client = getOpenAIClient();
    const numMeals: number = [3, 4, 5].includes(mealsPerDay) ? mealsPerDay : 3;

    const hasCustom = customCalories && customProtein && customCarbs && customFat;
    const auto = hasCustom ? null : calcMacros(age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel);
    let calories = hasCustom ? Number(customCalories) : auto!.calories;
    let protein  = hasCustom ? Number(customProtein)  : auto!.protein;
    let carbs    = hasCustom ? Number(customCarbs)    : auto!.carbs;
    let fat      = hasCustom ? Number(customFat)      : auto!.fat;
    const tdee = auto?.tdee ?? calories;
    const deficit = hasCustom ? 0 : auto!.deficit;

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

    const dietStyleFoodRules: Record<string, string> = {
      balanced:    "Use a diverse mix of whole-food proteins (chicken, beef, fish, eggs, dairy), complex carbs (oats, rice, quinoa, sweet potato), and healthy fats (avocado, olive oil, nuts). Include colorful vegetables.",
      low_carb:    \`STRICT LOW CARB (max \${carbs}g carbs total): ELIMINATE all grains, bread, pasta, rice, potatoes, beans, and sugary foods. ONLY USE: meat, poultry, fish, eggs, full-fat dairy, non-starchy vegetables, nuts, seeds, avocado, olive oil. Every meal must stay under its carb allocation.\`,
      low_fat:     \`STRICT LOW FAT (max \${fat}g fat total): AVOID oils, butter, nuts, nut butters, fatty meats, full-fat dairy. ONLY USE: skinless chicken breast, turkey, white fish, egg whites, non-fat Greek yogurt, lentils, beans, whole grains, fruits, vegetables. Cook by steaming, baking, or dry-frying — no added fat.\`,
      ketogenic:   \`STRICT KETO (max \${carbs}g net carbs): USE ONLY keto-approved foods — fatty cuts of meat, salmon, eggs, hard cheese, cream cheese, heavy cream, butter, ghee, avocado, olive oil, macadamia nuts, leafy greens, broccoli, cauliflower, zucchini. ABSOLUTELY FORBIDDEN: ALL grains, ALL legumes, starchy vegetables, ALL fruit except small berries.\`,
      plant_based: "PLANT-BASED ONLY: Use exclusively plant-based protein sources — tofu, tempeh, seitan, edamame, lentils, chickpeas, black beans, kidney beans, nutritional yeast, hemp seeds, pea protein, quinoa, soy milk. NO meat, poultry, seafood, eggs, or dairy.",
    };

    const goalDescriptions: Record<string, string> = {
      lose_fat: "fat loss (calorie deficit, high protein to preserve muscle)",
      build_muscle: "muscle building (calorie surplus, moderate protein, higher carbs)",
      maintain: "maintenance (balanced macros at TDEE)",
      recomp: "body recomposition (slight deficit, very high protein)",
    };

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
    const snackSlots = allMealNames.filter(n => n.toLowerCase().includes("snack"));
    const shakeMealSlots: string[] = wantsShakes
      ? snackSlots.length >= numShakes
        ? snackSlots.slice(0, numShakes)
        : allMealNames.filter(n => n !== "Breakfast" && n !== "Dinner").slice(0, numShakes)
      : [];

    const shakeSection = wantsShakes && shakeMealSlots.length > 0 ? \`
PROTEIN SHAKE INTEGRATION:
For \${shakeMealSlots.length === 1 ? "this meal" : "these meals"}: \${shakeMealSlots.map(s => \`"\${s}"\`).join(" and ")}, use \${SHAKE_BRAND} as the PROTEIN SOURCE.

Rules for each shake-containing meal:
- Set isShake: true on that meal object
- Keep the meal's normal name (e.g. "\${shakeMealSlots[0]}" — do NOT rename to "Protein Shake")
- Include the shake as ONE item in the foods array:
  { "item": "\${SHAKE_BRAND}", "portion": "\${scoopLabel} mixed with 8–12 oz cold water or unsweetened almond milk", "calories": \${shakeCal}, "protein": \${shakePro}, "carbs": \${shakeCarb}, "fat": \${shakeFat} }
- The shake REPLACES traditional protein (no chicken, fish, meat, or eggs in that specific meal)
- Add REAL FOOD alongside the shake to fill that meal's remaining calorie/macro budget
\` : "";

    const prompt = \`Create a \${numMeals}-meal daily plan hitting EXACTLY these pre-calculated macro targets:
- Total Calories: \${calories} kcal/day
- Total Protein: \${protein}g | Total Carbs: \${carbs}g | Total Fat: \${fat}g
- Goal: \${goalDescriptions[goal] || goal}
- Diet Style: \${dietStyle.replace("_", " ").toUpperCase()}
- Person: \${age}yo \${sex}, \${weightLbs} lbs, \${bodyFatPercent}% body fat

Meal names for this plan: \${allMealNames.join(", ")}
\${shakeSection}
DIET STYLE FOOD RULES (MANDATORY):
\${dietStyleFoodRules[dietStyle] ?? dietStyleFoodRules.balanced}

STRICT RULES:
1. Use EXACTLY \${numMeals} meals named: \${allMealNames.join(", ")}
2. All \${numMeals} meals MUST sum to exactly \${calories} kcal, \${protein}g protein, \${carbs}g carbs, \${fat}g fat
3. Each food item: item name, portion (with grams/oz), calories, protein, carbs, fat

Return this JSON (NO deviation on top-level calorie/macro numbers):
{
  "calories": \${calories}, "protein": \${protein}, "carbs": \${carbs}, "fat": \${fat},
  "tdee": \${tdee}, "deficit": \${deficit},
  "meals": [
    {
      "name": "\${allMealNames[0]}", "time": "7:00 AM",
      "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "isShake": false,
      "foods": [ { "item": "Scrambled eggs", "portion": "3 large (150g)", "calories": 210, "protein": 18, "carbs": 2, "fat": 14 } ],
      "microbiomeTip": "<gut health note>"
    }
  ],
  "notes": ["<tip1>", "<tip2>"]
}
Return ONLY valid JSON.\`;

    const response = await client.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const plan = JSON.parse(response.choices[0].message.content || "{}");
    // Server-calculated macros always override AI numbers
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
      ? \`\\n- AVOID these foods used recently (for variety): \${avoidFoods.join(", ")}\`
      : "";
    const preferSection = preferFoods.length > 0
      ? \`\\n- Prioritize these preferred foods: \${preferFoods.join(", ")}\`
      : "";

    const prompt = \`Create a FRESH \${numMeals}-meal daily plan that hits these exact macro targets:
- Daily Calories: \${calories} kcal
- Protein: \${protein}g, Carbs: \${carbs}g, Fat: \${fat}g
- Goal: \${goal}\${age ? \`, Age: \${age}, Sex: \${sex}\` : ""}
\${avoidSection}\${preferSection}

Rules for microbiome diversity:
- Use DIFFERENT whole foods than recently consumed
- Include at least one fermented food (kefir, kimchi, sauerkraut, miso, tempeh, yogurt, kombucha)
- Include at least one high-fiber food (legumes, cruciferous veg, whole grains, seeds)
- Include colorful vegetables for polyphenols
- Vary protein sources (fish, eggs, legumes, lean meats, dairy)

Create EXACTLY \${numMeals} meals: \${mealNames}.
Each food item must have an exact portion with grams or volume.

Return JSON:
{
  "meals": [
    {
      "name": "Breakfast", "time": "7:00 AM",
      "calories": 450, "protein": 35, "carbs": 45, "fat": 14,
      "foods": [
        { "item": "Scrambled eggs", "portion": "3 large eggs", "calories": 210, "protein": 18, "carbs": 2, "fat": 14 }
      ],
      "microbiomeTip": "Avocado feeds beneficial gut bacteria with prebiotic fiber"
    }
  ],
  "totalCalories": \${calories}, "totalProtein": \${protein},
  "totalCarbs": \${carbs}, "totalFat": \${fat},
  "varietyNote": "Brief note about why today's variety benefits the gut microbiome"
}
Return ONLY valid JSON.\`;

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
      mealName, mealTime, targetCalories, targetProtein, targetCarbs, targetFat,
      preferredProtein, preferredCarbs, preferredFats,
      preferredVegetables = [], preferredFruits = [], preferredSpices = [],
      removedItems = [], goal,
    } = req.body;

    const client = getOpenAIClient();
    const veggies = (preferredVegetables as string[]).filter(Boolean);
    const fruits  = (preferredFruits as string[]).filter(Boolean);
    const spices  = (preferredSpices as string[]).filter(Boolean);
    const removed = (removedItems as string[]).filter(Boolean);
    const hasRemovals = removed.length > 0;

    const prefLines = [
      preferredProtein ? \`- Protein source: \${preferredProtein}\` : "",
      preferredCarbs   ? \`- Carb source: \${preferredCarbs}\` : "",
      preferredFats    ? \`- Fat source: \${preferredFats}\` : "",
      veggies.length   ? \`- Vegetables (use ONLY these): \${veggies.join(", ")}\` : "",
      fruits.length    ? \`- Fruits (use ONLY these): \${fruits.join(", ")}\` : "",
      spices.length    ? \`- Spices/herbs (use ONLY these): \${spices.join(", ")}\` : "",
    ].filter(Boolean).join("\\n");

    const removalRule = hasRemovals
      ? \`REMOVAL RULE (critical): The patient has permanently removed: \${removed.join(", ")}.
- Do NOT include these exact items in the rebuilt meal.
- Instead, increase the PORTIONS of the remaining foods to absorb the missing macros:
  • Carb/fruit removed → increase primary carb source portion
  • Veggie removed → increase protein or carb source slightly
  • Fat removed → increase remaining fat's portion or add small fat (1 tsp olive oil)
  • Protein removed → increase other proteins or carb portion
- The total macros MUST still hit the targets below.\`
      : "";

    const prompt = \`Regenerate a single meal called "\${mealName}" (\${mealTime}) that hits these EXACT macro targets:
- Calories: \${targetCalories} kcal
- Protein: \${targetProtein}g, Carbs: \${targetCarbs}g, Fat: \${targetFat}g
- Goal context: \${goal}

\${prefLines ? \`Patient's ingredient preferences:\\n\${prefLines}\\n\` : ""}\${removalRule ? \`\\n\${removalRule}\\n\` : ""}
Rules:
- Preferred protein/carb/fat MUST be the primary sources for those macros
- \${veggies.length ? \`Use ONLY the specified vegetable(s) — no substitutions\` : "Choose vegetables that complement the meal"}
- \${fruits.length ? \`Use ONLY the specified fruit(s)\` : "Include fruit only if it suits the meal style"}
- \${spices.length ? \`Use ONLY the specified spice(s)/herb(s)\` : "Choose complementary seasonings or omit"}
- Every food item must have exact portion with grams/oz
- Sum of food item macros must match targets (within ±3g protein, ±5g carbs, ±3g fat)
- Include a short microbiomeTip about gut health

Return ONLY this JSON, no markdown:
{
  "name": "\${mealName}", "time": "\${mealTime}",
  "calories": \${targetCalories}, "protein": \${targetProtein},
  "carbs": \${targetCarbs}, "fat": \${targetFat},
  "foods": [ { "item": "food name", "portion": "Xg / X oz", "calories": 0, "protein": 0, "carbs": 0, "fat": 0 } ],
  "microbiomeTip": "short gut health note"
}\`;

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
});`,
  },
  {
    id: "cD",
    title: "Code D — AI Supplements, Labs, Cardio, Photos, Rebalance, Scan (ai.ts part 2, FULL SOURCE)",
    desc: "Full source: supplements, analyze-labs SSE, cardio, compare-photos, rebalance-meals, scan-food, export default router",
    content: `// FULL SOURCE: artifacts/api-server/src/routes/ai.ts (part 2, lines 436–881)

// ── NOTE: router, MEAL_NAMES, calcMacros, brand imported from part 1 ──
// Models: supplements/cardio/nutrition/workout = gpt-5.1
//         analyze-labs = gpt-4.1-mini (streaming SSE)
//         compare-photos + scan-food = gpt-4o (vision)
//         rebalance-meals = gpt-4.1

router.post("/ai/supplements", async (req: Request, res: Response) => {
  try {
    const { goal, sex, age, bodyFatPercent, activityLevel } = req.body;
    const client = getOpenAIClient();

    const prompt = \`You are an expert supplement advisor for \${brand.appName}, a clinic specializing in HRT and GLP-1 weight-loss patients. Recommend 5-8 evidence-based supplements for:
- Goal: \${goal}, Sex: \${sex}, Age: \${age}
- Body Fat: \${bodyFatPercent}%, Activity Level: \${activityLevel}

CRITICAL RULE: NEVER recommend generic supplement brands. ALWAYS use \${brand.supplementBrandFull} products from the catalog below. Use the EXACT name, brand "\${brand.supplementBrand}", and URL listed for each product.

\${brand.supplementCatalog}
GOAL-BASED SELECTION RULES:
- Fat loss / GLP-1 patients: MUST include Thyro-Boost (essential) + Liposomal L-Carnitine (essential) + GDA-MAX Pro (recommended)
- Muscle building: MUST include Nu-Creatine (essential) + Nu-Glutamine (recommended) + GDA-MAX Pro (recommended)
- Female HRT: MUST include Estro-Cort (essential) + Nu-Woman if 40+ (essential) + DHEA if 35+ (recommended)
- Male HRT: MUST include DHEA Capsules (essential) + Nu-D3+K2 (essential)
- All patients: Nu-D3+K2 and Prosorb+ Magnesium are strongly recommended foundations
- High cortisol/stress: Add Ashwagandha KSM-66 + Cort-Eaze
- Gut/bloating issues: Add Bloat-Eaze Pro + Flora-Protect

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
      "url": "https://www.scoobyhealth.com/products/thyro-boost"
    }
  ],
  "notes": ["Actionable tip about stacking or timing", "Another practical tip"],
  "disclaimer": "These are general recommendations. Always consult your healthcare provider before starting any supplement regimen."
}
Priority: "essential" | "recommended" | "optional". Return ONLY valid JSON.\`;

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
  // SSE streaming — use EventSource on the client (NOT regular fetch/axios)
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const send = (data: object) => res.write(\`data: \${JSON.stringify(data)}\\n\\n\`);

  try {
    const { labText, labType, goal, age, sex } = req.body;
    const client = getOpenAIClient();
    const truncatedText = typeof labText === "string" ? labText.slice(0, 15000) : labText;

    const prompt = \`You are an expert medical lab analyzer. Analyze these \${labType} lab results for:
- Patient: \${sex}, age \${age}, fitness goal: \${goal}
- Lab text: \${truncatedText}

Extract all lab markers and provide analysis. Be concise — one sentence per interpretation.
Return JSON:
{
  "markers": [
    {
      "name": "Testosterone", "value": "650", "unit": "ng/dL",
      "referenceRange": "300-1000 ng/dL", "status": "normal",
      "interpretation": "Within optimal range for a male"
    }
  ],
  "summary": "Overall health summary in 2-3 sentences",
  "recommendations": ["recommendation1", "recommendation2"],
  "urgentFlags": ["any critical values that need immediate attention"],
  "disclaimer": "This analysis is for informational purposes only and not medical advice."
}
Status options: "normal", "low", "high", "critical_low", "critical_high"
Return ONLY valid JSON.\`;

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
      // Emit progress ping every 25 chunks to keep proxy connection alive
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
      steps: \`This is a STEPS / NEAT-focused plan. Do NOT include Zone 2, HIIT, or structured cardio sessions.
Focus entirely on:
- A daily step goal (e.g. 8,000–12,000 steps) calibrated to their weight and goal
- Post-meal 10–15 minute walks (especially after dinner) to aid glucose disposal
- General movement habits: parking farther away, taking stairs, standing breaks every hour, walking calls
- Each "session" in weeklyPlan should be a walk or movement habit, NOT a gym session
- Set hiitProtocol to null since HIIT does not apply
- Keep intensity "low" — conversational pace, no elevated heart rate targets\`,
      hiit: \`This is a HIIT-focused plan. Emphasize high-intensity intervals.
- Limit HIIT to 2–3 days/week max to allow recovery
- Include active recovery / walk days between HIIT sessions
- Provide a detailed hiitProtocol with work/rest intervals and exercises
- Complement with step goal for daily NEAT\`,
      zone2: \`This is a Zone 2 cardio plan. All sessions should be true Zone 2 (60–70% max HR, conversational pace, nasal breathing).
- Steady state only: treadmill walks, cycling, elliptical, rowing
- No HIIT. Set hiitProtocol to null.
- Longer duration sessions (40–60 min) are better than short intense ones
- Include a step goal for daily NEAT on top of sessions\`,
      liss: \`This is a LISS (Low Intensity Steady State) plan.
- Treadmill incline walks, bike, elliptical, swimming at easy pace
- No HIIT. Set hiitProtocol to null.
- 30–60 minute sessions at comfortable pace\`,
      mixed: \`This is a MIXED HIIT + LISS plan. Alternate HIIT and LISS sessions.
- HIIT sessions: 2x/week max — high-intensity intervals (sprints, bike, jump rope)
- LISS sessions: steady low-intensity cardio (incline walk, bike, elliptical at easy pace)
- Include a hiitProtocol with work/rest/rounds/exercises
- Include a step goal for daily NEAT movement on top of sessions\`,
    };

    const guidance = typeGuidance[type] || typeGuidance.mixed;

    const exampleSession = type === "hiit"
      ? \`{ "day": "Tuesday", "type": "HIIT Sprint Intervals", "duration": "25 minutes", "intensity": "90-100% max HR during work", "description": "Treadmill sprint intervals: 30s all-out, 90s walk recovery", "caloriesBurned": 280 }\`
      : type === "zone2"
      ? \`{ "day": "Monday", "type": "Zone 2 Bike", "duration": "45 minutes", "intensity": "60-70% max HR, conversational pace", "description": "Stationary bike at easy pace, able to hold full conversation", "caloriesBurned": 260 }\`
      : type === "liss"
      ? \`{ "day": "Monday", "type": "Incline Treadmill Walk", "duration": "40 minutes", "intensity": "Low — comfortable, relaxed pace", "description": "Treadmill at 10% incline, 3.0 mph, steady state", "caloriesBurned": 220 }\`
      : type === "steps"
      ? \`{ "day": "Every day", "type": "Post-dinner walk", "duration": "15 minutes", "intensity": "Easy, conversational pace", "description": "Short walk after dinner to lower blood sugar and hit daily step goal", "caloriesBurned": 65 }\`
      : \`{ "day": "Monday", "type": "Zone 2 Run", "duration": "35 minutes", "intensity": "65-75% max HR", "description": "Easy outdoor jog or treadmill at conversational pace", "caloriesBurned": 300 }\`;

    const hiitExample = (type === "hiit" || type === "mixed")
      ? \`"hiitProtocol": { "work": "30 seconds", "rest": "90 seconds", "rounds": 8, "exercises": ["Sprint", "Bike sprint", "Jump rope"] }\`
      : \`"hiitProtocol": null\`;

    const prompt = \`You are a fitness coach. Generate a cardio plan for this member:
- Goal: \${goal} | Sex: \${sex} | Age: \${age} | Weight: \${weightLbs}lbs
- Activity level: \${activityLevel} | Days/week: \${daysPerWeek}
- Cardio modality: \${type.toUpperCase()}

=== STRICT RULES FOR \${type.toUpperCase()} MODE ===
\${guidance}
=== END RULES ===

Output ONLY a JSON object with this shape (no markdown, no explanation):
{
  "weeklyPlan": [ \${exampleSession} ],
  "stepGoal": \${type === "steps" ? 10000 : type === "hiit" ? 8000 : 9000},
  "weeklyCardioMinutes": 150,
  "estimatedWeeklyCaloriesBurned": 900,
  \${hiitExample},
  "tips": ["specific tip 1", "specific tip 2", "specific tip 3"],
  "notes": "Why this plan fits this specific member"
}

CRITICAL: The weeklyPlan sessions MUST match the \${type.toUpperCase()} modality exactly.\`;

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

router.post("/ai/compare-photos", async (req: Request, res: Response) => {
  try {
    const { userId, goal } = req.body as { userId: string; goal: string };
    if (!userId) return res.status(400).json({ error: "userId required" });

    const { progressPhotosTable } = await import("@workspace/db");
    const { eq } = await import("drizzle-orm");
    const photos = await db.select().from(progressPhotosTable).where(eq(progressPhotosTable.userId, userId));

    if (photos.length < 2) return res.json({ eligible: false, reason: "not_enough_photos" });

    const sorted = [...photos].sort((a, b) =>
      new Date(b.date as string).getTime() - new Date(a.date as string).getTime()
    );

    const newest = sorted[0];
    const minOldDate = new Date(newest.date as string);
    minOldDate.setDate(minOldDate.getDate() - 21);

    const older = sorted.find(p => new Date(p.date as string) <= minOldDate);
    if (!older) return res.json({ eligible: false, reason: "too_soon", minWeeks: 3 });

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
              text: \`You are a professional physique coach reviewing client progress photos taken \${daysApart} days apart.
Patient goal: \${goalDesc}.
The LEFT image is the OLDER photo (baseline). The RIGHT image is the NEWER photo (most recent).

Evaluate these areas clinically and objectively:
1. Overall body composition trend
2. Midsection / waist / belly fat
3. Muscle fullness and definition
4. Upper body (shoulders, chest, arms)
5. Lower body (legs, glutes)

Be honest. Subtle improvements count. Small regressions should be noted.

Return ONLY valid JSON:
{
  "rating": "significant|moderate|minimal|none|regression",
  "daysApart": \${daysApart},
  "areasImproved": ["e.g. midsection", "shoulder definition"],
  "areasUnchanged": ["e.g. lower body"],
  "coachNote": "2-3 sentence professional assessment written directly to the patient",
  "engineSignal": "improving|stalled|regressing"
}\`,
            },
            { type: "image_url", image_url: { url: older.photoUri as string, detail: "low" } },
            { type: "image_url", image_url: { url: newest.photoUri as string, detail: "low" } },
          ],
        },
      ],
      max_tokens: 400,
    });

    const parsed = JSON.parse(response.choices[0].message.content ?? "{}");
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
        protein:  acc.protein  + (m.protein  || 0),
        carbs:    acc.carbs    + (m.carbs    || 0),
        fat:      acc.fat      + (m.fat      || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const remaining = {
      calories: Math.max(0, dailyTargets.calories - lockedSum.calories),
      protein:  Math.max(0, dailyTargets.protein  - lockedSum.protein),
      carbs:    Math.max(0, dailyTargets.carbs    - lockedSum.carbs),
      fat:      Math.max(0, dailyTargets.fat      - lockedSum.fat),
    };

    const lockedSummary = (lockedMeals || []).map((m: any) =>
      \`- \${m.name}: \${m.calories} kcal (\${m.protein}g P / \${m.carbs}g C / \${m.fat}g F)\`
    ).join("\\n");

    const mealsSummary = mealsToRebalance.map((m: any, i: number) =>
      \`Meal \${i + 1} — \${m.name} (\${m.time}): currently \${m.calories} kcal\\n  Foods: \${
        (m.foods || []).map((f: any) => \`\${f.item} (\${f.portion})\`).join(", ") || "TBD"
      }\`
    ).join("\\n");

    const prompt = \`You are a nutrition coach rebalancing a patient's remaining meals for the day.

DAILY TARGETS: \${dailyTargets.calories} kcal | \${dailyTargets.protein}g protein | \${dailyTargets.carbs}g carbs | \${dailyTargets.fat}g fat

ALREADY CONSUMED today:
\${lockedSummary || "None yet"}
→ Consumed so far: \${lockedSum.calories} kcal | \${lockedSum.protein}g P | \${lockedSum.carbs}g C | \${lockedSum.fat}g F

REMAINING BUDGET: \${remaining.calories} kcal | \${remaining.protein}g P | \${remaining.carbs}g C | \${remaining.fat}g F

MEALS TO REBALANCE (\${mealsToRebalance.length} meals must share the remaining budget):
\${mealsSummary}

Patient profile: \${profile?.sex || "unknown"}, \${profile?.weightLbs || "?"}lbs, goal: \${profile?.goal || "general health"}

Rebalance each meal so that together they hit exactly the remaining budget. Keep each meal's name and time slot.

Return ONLY this JSON, no markdown:
{
  "meals": [
    {
      "name": "meal name", "time": "original time",
      "calories": 0, "protein": 0, "carbs": 0, "fat": 0,
      "foods": [ { "item": "food name", "portion": "amount", "calories": 0, "protein": 0, "carbs": 0, "fat": 0 } ],
      "microbiomeTip": "brief tip or null"
    }
  ],
  "adjustmentNote": "one sentence explaining the key change made"
}\`;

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

    const prompt = \`You are a precise nutrition expert analyzing a photo of food or a meal. Identify every food item visible and estimate realistic portion sizes and macronutrients.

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
- confidence is "high" if food is clearly visible, "medium" if partially obscured, "low" if very hard to identify\`;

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

export default router;`,
  },
  {
    id: "cJ1",
    title: "Code J-1 — Nutrition: Logic + State (paste FIRST)",
    desc: "Nutrition.tsx lines 1–579: imports, constants, keyword arrays, guessCategory, parseMealIngredients, SwapSlot component, all useState hooks, all event handlers. Paste this first, then paste J-2 to complete the screen.",
    content: `// NUTRITION PART 1 OF 2 — Nutrition.tsx lines 1–579
// Paste this first. J-2 contains the full JSX return to finish the screen.
// After merging both parts, the file is 1331 lines.
import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import brand from "@/brand.config";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useGenerateNutrition, useRefreshDailyMeals } from "@workspace/api-client-react";
import { Utensils, RefreshCw, Loader2, ChevronDown, ChevronUp, Leaf, FlaskConical, RefreshCcw, Camera, CheckCircle2, AlertCircle, X, Scale, Settings } from "lucide-react";
import { useRef } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface PlanConfig {
  mealsPerDay: string;
  includeShakes: boolean;
  shakesPerDay: string;
  scoopsPerShake: string;
  dietStyle: string;
}

const DIET_STYLE_OPTIONS = [
  { value: "balanced",    label: "Balanced",     desc: "Variety of proteins, carbs & fats" },
  { value: "low_carb",    label: "Low Carb",      desc: "≤100g carbs · fat fills rest" },
  { value: "low_fat",     label: "Low Fat",       desc: "≤18% calories from fat" },
  { value: "ketogenic",   label: "Ketogenic",     desc: "~5% carbs · 70% fat" },
  { value: "plant_based", label: "Plant-Based",   desc: "No meat, dairy, or eggs" },
];

const DIET_STYLE_BADGES: Record<string, { bg: string; text: string }> = {
  balanced:    { bg: "bg-emerald-100", text: "text-emerald-700" },
  low_carb:    { bg: "bg-amber-100",   text: "text-amber-700"   },
  low_fat:     { bg: "bg-blue-100",    text: "text-blue-700"    },
  ketogenic:   { bg: "bg-purple-100",  text: "text-purple-700"  },
  plant_based: { bg: "bg-green-100",   text: "text-green-700"   },
};

const SCOOP_MACROS: Record<string, { cal: number; protein: number; carbs: number; fat: number; label: string }> = {
  "1":   { cal: 120, protein: 25,  carbs: 2, fat: 2, label: "1 scoop"   },
  "1.5": { cal: 180, protein: 38,  carbs: 3, fat: 3, label: "1½ scoops" },
  "2":   { cal: 240, protein: 50,  carbs: 4, fat: 4, label: "2 scoops"  },
};

function suggestScoops(sex: string, weightLbs: number, goal: string): string {
  if (sex === "female") return "1";
  if (goal === "build_muscle" || weightLbs >= 200) return "2";
  if (weightLbs >= 165) return "1.5";
  return "1";
}

const VEGGIE_KEYWORDS = [
  "broccoli","spinach","kale","asparagus","zucchini","cauliflower","peppers","bell pepper",
  "cucumber","tomato","lettuce","arugula","bok choy","cabbage","green beans","edamame",
  "celery","mushroom","carrot","beet","artichoke","brussels","squash","eggplant",
  "snap peas","radish","leek","chard","collard","mixed greens","mixed veg",
  "courgette","pak choi","watercress","endive","chicory","turnip","parsnip",
];

const FRUIT_KEYWORDS = [
  "apple","banana","berry","berries","strawberry","blueberry","raspberry","blackberry",
  "mango","pineapple","grape","orange","lemon","lime","watermelon","cantaloupe",
  "peach","plum","cherry","kiwi","papaya","fig","date","melon","pear","apricot",
  "grapefruit","pomegranate","tangerine","mandarin","passion fruit","guava","dragonfruit",
];

const SPICE_KEYWORDS = [
  "cinnamon","turmeric","ginger","cumin","paprika","oregano","basil","thyme",
  "rosemary","cayenne","cardamom","cloves","nutmeg","saffron","vanilla",
  "bay leaf","dill","mint","parsley","cilantro","coriander","allspice","sage",
  "tarragon","marjoram","black pepper","chili flake","curry powder","garam masala",
  "five spice","za'atar","sumac","fenugreek","mustard seed","star anise","fennel seed",
  "onion powder","garlic powder","smoked paprika","chipotle","harissa",
];

// Oils, nuts, seeds, and butters — always fat regardless of portion size / calories
const FAT_KEYWORDS = [
  "olive oil","extra virgin olive oil","coconut oil","mct oil","avocado oil",
  "sesame oil","flaxseed oil","walnut oil","canola oil","vegetable oil","ghee",
  "butter","heavy cream",
  "almond","almonds","walnut","walnuts","cashew","cashews","pecan","pecans",
  "macadamia","pistachio","pistachios","hazelnut","hazelnuts","peanut","peanuts",
  "brazil nut","brazil nuts","pine nut","pine nuts",
  "pumpkin seed","sunflower seed","chia seed","hemp seed","flaxseed","sesame seed",
  "pumpkin seeds","sunflower seeds","chia seeds","hemp seeds","flaxseeds","sesame seeds",
  "peanut butter","almond butter","cashew butter","tahini","sunflower butter",
  "avocado","dark chocolate","full-fat","whole milk","cheese","cream cheese","egg yolk",
];

type FoodCategory = "protein" | "carb" | "fat" | "veggie" | "fruit" | "spice";

/** Infer a food's macro role from name keywords first, then nutrient ratios. */
function guessCategory(food: any): FoodCategory {
  const name = (food.item ?? "").toLowerCase();
  if (SPICE_KEYWORDS.some(k => name.includes(k))) return "spice";
  if (FAT_KEYWORDS.some(k => name.includes(k))) return "fat";
  if (FRUIT_KEYWORDS.some(k => name.includes(k))) return "fruit";
  if (VEGGIE_KEYWORDS.some(v => name.includes(v))) return "veggie";
  const { protein = 0, carbs = 0, fat = 0, calories = 0 } = food;
  if (calories < 40) return "veggie";
  const pCal = protein * 4;
  const cCal = carbs * 4;
  const fCal = fat * 9;
  const total = pCal + cCal + fCal || 1;
  const pPct = pCal / total;
  const cPct = cCal / total;
  const fPct = fCal / total;
  if (pPct >= 0.35) return "protein";
  if (cPct >= 0.45) return "carb";
  if (fPct >= 0.40) return "fat";
  if (pPct > cPct && pPct > fPct) return "protein";
  if (cPct >= fPct) return "carb";
  return "fat";
}

interface ParsedIngredients {
  protein: string; carb: string; fat: string;
  veggies: string[]; fruits: string[]; spices: string[];
}

function parseMealIngredients(foods: any[]): ParsedIngredients {
  const result: ParsedIngredients = { protein: "", carb: "", fat: "", veggies: [], fruits: [], spices: [] };
  for (const f of foods) {
    const name = typeof f === "string" ? f : (f.item ?? "");
    const cat = guessCategory(typeof f === "string" ? { item: f, calories: 100 } : f);
    if      (cat === "protein" && !result.protein) result.protein = name;
    else if (cat === "carb"    && !result.carb)    result.carb    = name;
    else if (cat === "fat"     && !result.fat)     result.fat     = name;
    else if (cat === "veggie")  result.veggies.push(name);
    else if (cat === "fruit")   result.fruits.push(name);
    else if (cat === "spice")   result.spices.push(name);
  }
  // Always show at least 2 veggie slots
  while (result.veggies.length < 2) result.veggies.push("");
  return result;
}

const REMOVED = "__REMOVED__";

interface RegenerateState {
  mealIndex: number;
  mealName: string;
  mealTime: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
}

function SwapSlot({
  label, value, originalValue, onChange, onRemove, onUndo,
}: {
  label: string; value: string; originalValue: string;
  onChange: (v: string) => void; onRemove: () => void; onUndo: () => void;
}) {
  if (value === REMOVED) {
    return (
      <div className="flex items-center justify-between bg-muted/50 border border-dashed border-muted-foreground/30 rounded-lg px-3 py-2.5">
        <span className="text-sm text-muted-foreground">
          <span className="font-medium">{label}</span>
          {originalValue && <> — <span className="line-through opacity-60">{originalValue}</span></>}
          <span className="ml-1 text-rose-500 font-medium">removed</span>
        </span>
        <button type="button" onClick={onUndo} className="text-xs text-primary font-semibold hover:underline ml-3 shrink-0">Undo</button>
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">{label}</Label>
        <div className="flex gap-3 items-center">
          {value && (
            <button type="button" onClick={() => onChange("")} className="text-[11px] text-muted-foreground hover:text-foreground underline transition-colors">
              Clear (AI picks)
            </button>
          )}
          {originalValue && (
            <button type="button" onClick={onRemove} className="text-[11px] text-rose-500 hover:text-rose-700 font-semibold transition-colors">
              × Remove
            </button>
          )}
        </div>
      </div>
      <Input
        placeholder="Leave blank — AI will choose…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 text-sm"
      />
    </div>
  );
}

export default function Nutrition() {
  const { state, setNutritionPlan, setDailyMealPlan } = useAppContext();
  const { profile, nutritionPlan, dailyMealPlan, userId } = state;
  const generateNutrition = useGenerateNutrition();
  const refreshMeals = useRefreshDailyMeals();
  const { toast } = useToast();

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);

  const [mealsPerDay, setMealsPerDay] = useState("3");
  const [includeShakes, setIncludeShakes] = useState(false);
  const [shakesPerDay, setShakesPerDay] = useState("1");
  const [scoopsPerShake, setScoopsPerShake] = useState(() =>
    profile ? suggestScoops(profile.sex, profile.weightLbs, profile.goal) : "1"
  );
  const [dietStyle, setDietStyle] = useState("balanced");
  const [activePlanConfig, setActivePlanConfig] = useState<PlanConfig | null>(null);
  const [showRebuildPanel, setShowRebuildPanel] = useState(false);

  // Meal eaten tracking — resets each new day
  const todayKey = new Date().toISOString().split("T")[0];
  const [eatenMeals, setEatenMeals] = useState<Set<number>>(() => {
    try {
      const stored = localStorage.getItem(\`@av/eatenMeals_\${todayKey}\`);
      return stored ? new Set(JSON.parse(stored)) : new Set<number>();
    } catch { return new Set<number>(); }
  });

  const toggleEaten = (index: number) => {
    setEatenMeals(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index); else next.add(index);
      localStorage.setItem(\`@av/eatenMeals_\${todayKey}\`, JSON.stringify([...next]));
      return next;
    });
  };

  const suggestedScoops = profile ? suggestScoops(profile.sex, profile.weightLbs, profile.goal) : "1";

  const scanInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string>("");
  const [replaceMealIndex, setReplaceMealIndex] = useState<string>("");

  const handleScanPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      setScanPreviewUrl(dataUrl);
      setScanResult(null);
      setReplaceMealIndex("");
      setIsScanning(true);
      try {
        const res = await fetch("/api/ai/scan-food", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ imageBase64: dataUrl }),
        });
        if (!res.ok) throw new Error("Scan failed");
        const data = await res.json();
        setScanResult(data);
      } catch {
        toast({ title: "Couldn't analyze photo", description: "Try a clearer photo with good lighting.", variant: "destructive" });
        setScanPreviewUrl("");
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleReplaceMeal = async () => {
    if (!scanResult || replaceMealIndex === "" || !dailyMealPlan) return;
    const idx = parseInt(replaceMealIndex);
    const original = dailyMealPlan.meals[idx];

    const scannedMeal = {
      ...original,
      calories: scanResult.totals.calories,
      protein: scanResult.totals.protein,
      carbs: scanResult.totals.carbs,
      fat: scanResult.totals.fat,
      foods: scanResult.items.map((item: any) => ({
        item: item.item, portion: item.portion,
        calories: item.calories, protein: item.protein, carbs: item.carbs, fat: item.fat,
      })),
      microbiomeTip: "Scanned meal — macros are AI-estimated from your photo.",
      isScanned: true,
    };

    const updatedMeals = [...dailyMealPlan.meals];
    updatedMeals[idx] = scannedMeal;
    setDailyMealPlan({ ...dailyMealPlan, meals: updatedMeals });
    setScanResult(null);
    setScanPreviewUrl("");

    const remainingIndices = updatedMeals.map((_, i) => i).filter(i => i !== idx);
    if (remainingIndices.length === 0) {
      // Last meal — end-of-day summary toast
      const dayTotals = updatedMeals.reduce(
        (acc, m) => ({ calories: acc.calories + (m.calories || 0), protein: acc.protein + (m.protein || 0), carbs: acc.carbs + (m.carbs || 0), fat: acc.fat + (m.fat || 0) }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );
      const targets = {
        calories: dailyMealPlan.calories ?? dailyMealPlan.totalCalories ?? 2000,
        protein: dailyMealPlan.protein ?? dailyMealPlan.totalProtein ?? 150,
      };
      const calDiff = dayTotals.calories - targets.calories;
      const protDiff = dayTotals.protein - targets.protein;
      const calLabel = calDiff > 0 ? \`+\${calDiff} kcal over\` : \`\${Math.abs(calDiff)} kcal under\`;
      const protLabel = protDiff > 0 ? \`+\${protDiff}g protein over\` : \`\${Math.abs(protDiff)}g protein under\`;
      const isOver = calDiff > 50;
      const isUnder = calDiff < -50;
      toast({
        title: isOver
          ? \`Day complete — \${calLabel} target\`
          : isUnder
          ? \`Day complete — \${calLabel} target\`
          : "Day complete — right on target!",
        description: isOver
          ? \`You finished \${calLabel} and \${protLabel}. Balance it out tomorrow.\`
          : isUnder
          ? \`You finished \${calLabel} and \${protLabel}. Consider a small snack if you're hungry.\`
          : \`Great day — calories and protein landed right where they needed to be.\`,
      });
      return;
    }

    setIsRebalancing(true);
    try {
      const dailyTargets = {
        calories: dailyMealPlan.calories ?? dailyMealPlan.totalCalories ?? nutritionPlan?.targetCalories ?? 2000,
        protein: dailyMealPlan.protein ?? dailyMealPlan.totalProtein ?? nutritionPlan?.targetProtein ?? 150,
        carbs: dailyMealPlan.carbs ?? dailyMealPlan.totalCarbs ?? nutritionPlan?.targetCarbs ?? 200,
        fat: dailyMealPlan.fat ?? dailyMealPlan.totalFat ?? nutritionPlan?.targetFat ?? 70,
      };
      const res = await fetch("/api/ai/rebalance-meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ dailyTargets, lockedMeals: [scannedMeal], mealsToRebalance: remainingIndices.map(i => updatedMeals[i]), profile }),
      });
      if (!res.ok) throw new Error("Rebalance failed");
      const data = await res.json();
      if (data.meals?.length === remainingIndices.length) {
        const rebalanced = [...updatedMeals];
        remainingIndices.forEach((mealIdx, i) => {
          rebalanced[mealIdx] = { ...updatedMeals[mealIdx], ...data.meals[i], isRebalanced: true };
        });
        setDailyMealPlan(prev => ({ ...prev, meals: rebalanced }));
        toast({ title: "Meals rebalanced", description: data.adjustmentNote || "Remaining meals adjusted to hit your daily targets." });
      }
    } catch {
      toast({ title: \`\${original.name} updated\`, description: "Couldn't rebalance — check remaining meals manually." });
    } finally {
      setIsRebalancing(false);
    }
  };

  const [regenTarget, setRegenTarget] = useState<RegenerateState | null>(null);
  const [regenProtein, setRegenProtein] = useState("");
  const [regenCarbs, setRegenCarbs] = useState("");
  const [regenFats, setRegenFats] = useState("");
  const [regenVeggies, setRegenVeggies] = useState<string[]>([]);
  const [regenFruits, setRegenFruits] = useState<string[]>([]);
  const [regenSpices, setRegenSpices] = useState<string[]>([]);
  const [removedItems, setRemovedItems] = useState<string[]>([]);
  const [slotOriginals, setSlotOriginals] = useState<Record<string, string>>({});
  const [isRegenerating, setIsRegenerating] = useState(false);

  const runGenerate = (cfg: PlanConfig) => {
    if (!profile) return;
    setIsGenerating(true);
    const hasOverride = !!(nutritionPlan as any)?.calorieOverride;
    const overrideMacros = hasOverride ? {
      customCalories: (nutritionPlan as any).calories,
      customProtein:  (nutritionPlan as any).protein,
      customCarbs:    (nutritionPlan as any).carbs,
      customFat:      (nutritionPlan as any).fat,
    } : {};

    generateNutrition.mutate({
      data: {
        userId, age: profile.age, sex: profile.sex, weightLbs: profile.weightLbs,
        heightFt: profile.heightFt, heightIn: profile.heightIn,
        bodyFatPercent: profile.bodyFatPercent, goal: profile.goal,
        activityLevel: profile.activityLevel, mealsPerDay: parseInt(cfg.mealsPerDay),
        includeShakes: cfg.includeShakes,
        shakesPerDay: cfg.includeShakes ? parseInt(cfg.shakesPerDay) : 0,
        scoopsPerShake: cfg.scoopsPerShake, dietStyle: cfg.dietStyle,
        ...overrideMacros,
      } as any
    }, {
      onSuccess: (data) => {
        setNutritionPlan({ ...data, ...(hasOverride ? { calorieOverride: true } : {}) });
        setDailyMealPlan(data);
        setActivePlanConfig(cfg);
        setIsGenerating(false);
        if (hasOverride) {
          toast({ title: "Meal plan updated", description: \`Meals rebuilt around your adjusted \${(nutritionPlan as any).calories} kcal target.\` });
        }
      },
      onError: () => {
        toast({ title: "Failed to generate nutrition plan", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  const handleGenerate = () => runGenerate({ mealsPerDay, includeShakes, shakesPerDay, scoopsPerShake, dietStyle });

  const handleResetOverride = () => {
    const plan = { ...(nutritionPlan as any) };
    delete plan.calorieOverride;
    const tdee = plan.tdee ?? 0;
    const deficit = plan.deficit ?? 0;
    plan.calories = tdee + deficit;
    setNutritionPlan(plan);
    toast({ title: "Calorie target reset", description: \`Restored to your original \${plan.calories} kcal target.\` });
  };

  const handleRefreshMeals = () => {
    if (!nutritionPlan || !profile) return;
    setIsRefreshing(true);
    const recentFoods = dailyMealPlan?.meals?.flatMap((m: any) =>
      m.foods.map((f: any) => typeof f === 'string' ? f : f.item)
    ) ?? [];
    refreshMeals.mutate({
      data: {
        calories: nutritionPlan.calories, protein: nutritionPlan.protein,
        carbs: nutritionPlan.carbs, fat: nutritionPlan.fat,
        goal: profile.goal, age: profile.age, sex: profile.sex,
        mealsPerDay: activePlanConfig ? parseInt(activePlanConfig.mealsPerDay) : 3,
        avoidFoods: recentFoods.slice(0, 15), preferFoods: [],
      }
    }, {
      onSuccess: (data) => { setDailyMealPlan({ ...nutritionPlan, ...data }); setIsRefreshing(false); },
      onError: () => { toast({ title: "Failed to refresh meals", variant: "destructive" }); setIsRefreshing(false); }
    });
  };

  const handleSwapToFoodProtein = () => {
    if (!nutritionPlan || !profile || !activePlanConfig) return;
    runGenerate({ ...activePlanConfig, includeShakes: false });
  };

  const openRegenDialog = (e: React.MouseEvent, meal: any, index: number) => {
    e.stopPropagation();
    const foods = meal.foods ?? [];
    const parsed = parseMealIngredients(foods);
    setRegenProtein(parsed.protein); setRegenCarbs(parsed.carb); setRegenFats(parsed.fat);
    setRegenVeggies(parsed.veggies); setRegenFruits(parsed.fruits); setRegenSpices(parsed.spices);
    setRemovedItems([]);
    const origMap: Record<string, string> = { protein: parsed.protein, carbs: parsed.carb, fats: parsed.fat };
    parsed.veggies.forEach((v, i) => { origMap[\`veggie-\${i}\`] = v; });
    parsed.fruits.forEach((v, i) => { origMap[\`fruit-\${i}\`] = v; });
    parsed.spices.forEach((v, i) => { origMap[\`spice-\${i}\`] = v; });
    setSlotOriginals(origMap);
    setRegenTarget({ mealIndex: index, mealName: meal.name, mealTime: meal.time,
      targetCalories: meal.calories, targetProtein: meal.protein, targetCarbs: meal.carbs, targetFat: meal.fat });
  };

  const handleRegenerate = async () => {
    if (!regenTarget || !profile) return;
    setIsRegenerating(true);
    const clean = (v: string) => (v && v !== REMOVED) ? v.trim() || undefined : undefined;
    const cleanArr = (arr: string[]) => arr.filter(v => v && v !== REMOVED).map(v => v.trim()).filter(Boolean);
    try {
      const res = await fetch("/api/ai/nutrition/regenerate-meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mealName: regenTarget.mealName, mealTime: regenTarget.mealTime,
          targetCalories: regenTarget.targetCalories, targetProtein: regenTarget.targetProtein,
          targetCarbs: regenTarget.targetCarbs, targetFat: regenTarget.targetFat,
          preferredProtein: clean(regenProtein), preferredCarbs: clean(regenCarbs),
          preferredFats: clean(regenFats), preferredVegetables: cleanArr(regenVeggies),
          preferredFruits: cleanArr(regenFruits), preferredSpices: cleanArr(regenSpices),
          removedItems, goal: profile.goal,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const newMeal = await res.json();
      const updatedMeals = [...dailyMealPlan.meals];
      updatedMeals[regenTarget.mealIndex] = { ...newMeal, isShake: false };
      setDailyMealPlan({ ...dailyMealPlan, meals: updatedMeals });
      setRegenTarget(null);
      const mainIngredient = clean(regenProtein) ?? clean(regenCarbs) ?? "your preferences";
      toast({ title: \`\${regenTarget.mealName} rebuilt\`, description: \`Built around \${mainIngredient}\` });
    } catch {
      toast({ title: "Couldn't regenerate meal", variant: "destructive" });
    } finally {
      setIsRegenerating(false);
    }
  };
}`,
  },
  {
    id: "cJ2",
    title: "Code J-2 — Nutrition: Full JSX Return (paste SECOND)",
    desc: "Nutrition.tsx lines 580–1331: config form, macro summary bar, scan plate button, meal cards, eaten toggle, rebuild panel, swap ingredients dialog. This continues the Nutrition() function body from J-1.",
    content: `// NUTRITION PART 2 OF 2 — Nutrition.tsx lines 580–1331
// IMPORTANT: This is the continuation of the Nutrition() component from J-1.
// All state and handlers declared in J-1 are used here.
// The function closes with the final } at the very end.

export default function Nutrition() {
  // ... (all imports, state, and handlers from J-1 above)

  if (!nutritionPlan || !dailyMealPlan) {
    return (
      <AppLayout>
        <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Nutrition</h1>
            <p className="text-muted-foreground">AI-powered meal plan built for your macros</p>
          </div>

          <Card>
            <CardContent className="p-5 space-y-5">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Meals per Day</Label>
                <Select value={mealsPerDay} onValueChange={setMealsPerDay}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Meals</SelectItem>
                    <SelectItem value="4">4 Meals</SelectItem>
                    <SelectItem value="5">5 Meals</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Diet Style</Label>
                <div className="space-y-1.5">
                  {DIET_STYLE_OPTIONS.map(opt => {
                    const badge = DIET_STYLE_BADGES[opt.value];
                    const isSelected = dietStyle === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setDietStyle(opt.value)}
                        className={\`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 text-left transition-all \${
                          isSelected ? "border-primary bg-primary/5" : "border-border bg-white hover:border-primary/30"
                        }\`}
                      >
                        <div>
                          <span className="text-sm font-semibold">{opt.label}</span>
                          <span className="text-xs text-muted-foreground ml-2">{opt.desc}</span>
                        </div>
                        {isSelected && (
                          <span className={\`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 \${badge.bg} \${badge.text}\`}>✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Include Protein Shakes</p>
                    <p className="text-xs text-muted-foreground">{brand.supplementPartner.shakeProductShort}</p>
                  </div>
                  <Switch checked={includeShakes} onCheckedChange={setIncludeShakes} />
                </div>
                {includeShakes && (
                  <div className="space-y-4 pl-1">
                    <div className="space-y-2">
                      <Label className="text-sm">Shakes Per Day</Label>
                      <Select value={shakesPerDay} onValueChange={setShakesPerDay}>
                        <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Shake — replaces protein in 1 meal</SelectItem>
                          <SelectItem value="2">2 Shakes — replaces protein in 2 meals</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Scoops Per Shake</Label>
                        {scoopsPerShake === suggestedScoops && (
                          <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">Suggested for you</span>
                        )}
                      </div>
                      <Select value={scoopsPerShake} onValueChange={setScoopsPerShake}>
                        <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Scoop — 120 cal · 25g protein</SelectItem>
                          <SelectItem value="1.5">1½ Scoops — 180 cal · 38g protein</SelectItem>
                          <SelectItem value="2">2 Scoops — 240 cal · 50g protein</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-[11px] text-muted-foreground pl-0.5">
                        Women: 1 scoop · Men 165–200 lbs: 1½ · Men 200+ or bulking: 2
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {(nutritionPlan as any)?.calorieOverride && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-amber-800">Check-In Adjustment Active</p>
                      <p className="text-xs text-amber-700 mt-0.5">
                        Your calorie target was adjusted to <strong>{(nutritionPlan as any).calories} kcal</strong> from your weekly check-in.
                      </p>
                    </div>
                  </div>
                  <button className="text-xs text-amber-700 underline w-full text-center" onClick={handleResetOverride}>
                    Reset to original calories ({((nutritionPlan as any).tdee ?? 0) + ((nutritionPlan as any).deficit ?? 0)} kcal)
                  </button>
                </div>
              )}

              <Button className="w-full h-12 text-lg font-semibold shadow-md" onClick={handleGenerate} disabled={isGenerating}>
                {isGenerating ? (
                  <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Building your plan…</>
                ) : (nutritionPlan as any)?.calorieOverride ? (
                  <><RefreshCw className="w-5 h-5 mr-2" /> Rebuild at {(nutritionPlan as any).calories} kcal</>
                ) : (
                  <><Utensils className="w-5 h-5 mr-2" /> Generate My Plan</>
                )}
              </Button>
            </CardContent>
          </Card>

          {profile?.customCalories && (
            <div className="text-center">
              <Link href="/custom-macros">
                <Button variant="ghost" size="sm" className="text-muted-foreground text-xs">Using custom macros · Edit</Button>
              </Link>
            </div>
          )}
        </div>
      </AppLayout>
    );
  }

  // ═══════════════════════════════════════════════
  // PLAN VIEW — nutritionPlan && dailyMealPlan exist
  // ═══════════════════════════════════════════════
  const hasShakes = dailyMealPlan.meals.some((m: any) => m.isShake);

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Today's Fuel</h1>
            <p className="text-muted-foreground">TDEE: {nutritionPlan.tdee} kcal &bull; Deficit: {nutritionPlan.deficit} kcal</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setShowRebuildPanel(v => !v)} title="Rebuild plan settings">
              <Settings className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleRefreshMeals} disabled={isRefreshing} title="Refresh daily meals">
              {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Rebuild panel */}
        {showRebuildPanel && (
          <Card className="border-2 border-primary/20">
            <CardContent className="p-5 space-y-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">Rebuild Plan Settings</p>
                <button onClick={() => setShowRebuildPanel(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Meals per Day</Label>
                <Select value={mealsPerDay} onValueChange={setMealsPerDay}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Meals</SelectItem>
                    <SelectItem value="4">4 Meals</SelectItem>
                    <SelectItem value="5">5 Meals</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Diet Style</Label>
                <div className="space-y-1.5">
                  {DIET_STYLE_OPTIONS.map(opt => {
                    const badge = DIET_STYLE_BADGES[opt.value];
                    const isSelected = dietStyle === opt.value;
                    return (
                      <button key={opt.value} type="button" onClick={() => setDietStyle(opt.value)}
                        className={\`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 text-left transition-all \${
                          isSelected ? "border-primary bg-primary/5" : "border-border bg-white hover:border-primary/30"
                        }\`}
                      >
                        <div>
                          <span className="text-sm font-semibold">{opt.label}</span>
                          <span className="text-xs text-muted-foreground ml-2">{opt.desc}</span>
                        </div>
                        {isSelected && <span className={\`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 \${badge.bg} \${badge.text}\`}>✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-4 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Include Protein Shakes</p>
                    <p className="text-xs text-muted-foreground">{brand.supplementPartner.shakeProductShort}</p>
                  </div>
                  <Switch checked={includeShakes} onCheckedChange={setIncludeShakes} />
                </div>
                {includeShakes && (
                  <div className="space-y-4 pl-1">
                    <div className="space-y-2">
                      <Label className="text-sm">Shakes Per Day</Label>
                      <Select value={shakesPerDay} onValueChange={setShakesPerDay}>
                        <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Shake — replaces protein in 1 meal</SelectItem>
                          <SelectItem value="2">2 Shakes — replaces protein in 2 meals</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm">Scoops Per Shake</Label>
                      <Select value={scoopsPerShake} onValueChange={setScoopsPerShake}>
                        <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Scoop — 120 cal · 25g protein</SelectItem>
                          <SelectItem value="1.5">1½ Scoops — 180 cal · 38g protein</SelectItem>
                          <SelectItem value="2">2 Scoops — 240 cal · 50g protein</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-[11px] text-muted-foreground pl-0.5">
                        Women: 1 scoop · Men 165–200 lbs: 1½ · Men 200+ or bulking: 2
                      </p>
                    </div>
                  </div>
                )}
              </div>
              {profile?.customCalories && (
                <div className="pt-1 border-t border-border">
                  <Link href="/custom-macros">
                    <Button variant="ghost" size="sm" className="w-full text-muted-foreground text-xs">Using custom macros · Edit</Button>
                  </Link>
                </div>
              )}
              <Button className="w-full h-12 font-semibold" onClick={() => { setShowRebuildPanel(false); handleGenerate(); }} disabled={isGenerating}>
                {isGenerating
                  ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Building your plan…</>
                  : <><Utensils className="w-4 h-4 mr-2" />
                    {(nutritionPlan as any)?.calorieOverride
                      ? \`Rebuild at \${(nutritionPlan as any).calories} kcal\`
                      : "Rebuild My Plan"}
                  </>
                }
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Calorie override banner */}
        {(nutritionPlan as any)?.calorieOverride && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-800">Check-In Adjustment Active</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Your calorie target was adjusted to <strong>{(nutritionPlan as any).calories} kcal</strong> from your weekly check-in.
                </p>
              </div>
            </div>
            <Button className="w-full h-10 text-sm font-semibold" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating
                ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Building…</>
                : <><RefreshCw className="w-4 h-4 mr-2" /> Rebuild at {(nutritionPlan as any).calories} kcal</>
              }
            </Button>
            <button className="text-xs text-amber-700 underline w-full text-center" onClick={handleResetOverride}>
              Reset to original calories ({((nutritionPlan as any).tdee ?? 0) + ((nutritionPlan as any).deficit ?? 0)} kcal)
            </button>
          </div>
        )}

        {/* Daily progress bars — calculated from eatenMeals */}
        {(() => {
          const tCal  = dailyMealPlan.calories    ?? dailyMealPlan.totalCalories  ?? 0;
          const tPro  = dailyMealPlan.protein     ?? dailyMealPlan.totalProtein   ?? 0;
          const tCarb = dailyMealPlan.carbs       ?? dailyMealPlan.totalCarbs     ?? 0;
          const tFat  = dailyMealPlan.fat         ?? dailyMealPlan.totalFat       ?? 0;
          const aCal  = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.calories ?? 0) : s, 0);
          const aPro  = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.protein  ?? 0) : s, 0);
          const aCarb = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.carbs    ?? 0) : s, 0);
          const aFat  = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.fat      ?? 0) : s, 0);
          const pct   = (a: number, t: number) => Math.min(100, t > 0 ? Math.round(a / t * 100) : 0);
          const rows = [
            { label: "Calories", actual: aCal,  target: tCal,  unit: "kcal", color: "bg-primary" },
            { label: "Protein",  actual: aPro,  target: tPro,  unit: "g",    color: "bg-blue-500" },
            { label: "Carbs",    actual: aCarb, target: tCarb, unit: "g",    color: "bg-amber-400" },
            { label: "Fat",      actual: aFat,  target: tFat,  unit: "g",    color: "bg-rose-400" },
          ];
          return (
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Daily Progress</p>
                  {activePlanConfig?.dietStyle && activePlanConfig.dietStyle !== "balanced" && (() => {
                    const b = DIET_STYLE_BADGES[activePlanConfig.dietStyle] ?? DIET_STYLE_BADGES.balanced;
                    const label = DIET_STYLE_OPTIONS.find(o => o.value === activePlanConfig.dietStyle)?.label ?? activePlanConfig.dietStyle;
                    return <span className={\`text-[10px] font-bold px-2 py-0.5 rounded-full \${b.bg} \${b.text}\`}>{label}</span>;
                  })()}
                </div>
                {rows.map(({ label, actual, target, unit, color }) => (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{label}</span>
                      <span className="text-muted-foreground">{actual}{unit} <span className="text-foreground font-semibold">/ {target}{unit}</span></span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className={\`h-full rounded-full transition-all duration-500 \${color}\`} style={{ width: \`\${pct(actual, target)}%\` }} />
                    </div>
                  </div>
                ))}
                {eatenMeals.size === 0 && (
                  <p className="text-[11px] text-muted-foreground text-center pt-1">Tap <strong>✓ Eaten</strong> on each meal as you finish it</p>
                )}
              </CardContent>
            </Card>
          );
        })()}

        {/* Scan Your Plate */}
        <div>
          <input ref={scanInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleScanPhoto} />
          <button
            onClick={() => scanInputRef.current?.click()}
            disabled={isScanning}
            className="w-full flex items-center justify-center gap-2.5 h-12 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 text-primary hover:bg-primary/10 active:scale-95 transition-all text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isScanning ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing your plate…</>
            ) : (
              <><Camera className="w-4 h-4" /> Scan Your Plate</>
            )}
          </button>
        </div>

        {/* Scan result card */}
        {(scanPreviewUrl && (isScanning || scanResult)) && (
          <Card className="overflow-hidden border-primary/20">
            <div className="flex items-start gap-3 p-4 border-b border-border/50">
              <img src={scanPreviewUrl} alt="Scanned meal" className="w-16 h-16 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                {isScanning ? (
                  <div className="space-y-1.5 pt-1">
                    <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                  </div>
                ) : scanResult ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm">AI Nutrition Estimate</h3>
                      <div className={\`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full \${
                        scanResult.confidence === "high" ? "bg-green-100 text-green-700" :
                        scanResult.confidence === "medium" ? "bg-amber-100 text-amber-700" :
                        "bg-rose-100 text-rose-600"
                      }\`}>
                        {scanResult.confidence === "high" ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                        {scanResult.confidence} confidence
                      </div>
                    </div>
                    <div className="flex gap-3 mt-1.5 text-xs">
                      <span className="font-bold text-primary">{scanResult.totals.calories} kcal</span>
                      <span className="text-muted-foreground">{scanResult.totals.protein}g pro</span>
                      <span className="text-muted-foreground">{scanResult.totals.carbs}g carbs</span>
                      <span className="text-muted-foreground">{scanResult.totals.fat}g fat</span>
                    </div>
                    {scanResult.notes && <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{scanResult.notes}</p>}
                  </>
                ) : null}
              </div>
              <button onClick={() => { setScanResult(null); setScanPreviewUrl(""); }} className="text-muted-foreground hover:text-foreground mt-0.5">
                <X className="w-4 h-4" />
              </button>
            </div>
            {scanResult && (
              <>
                <div className="px-4 py-3 space-y-2 max-h-52 overflow-y-auto">
                  {scanResult.items?.map((item: any, i: number) => (
                    <div key={i} className="flex items-baseline justify-between gap-2 text-sm">
                      <div className="flex-1 min-w-0">
                        <span className="font-medium truncate">{item.item}</span>
                        <span className="text-muted-foreground text-xs ml-1.5">{item.portion}</span>
                      </div>
                      <div className="flex gap-2 text-xs text-muted-foreground shrink-0">
                        <span className="font-semibold text-foreground">{item.calories} cal</span>
                        <span>{item.protein}p</span><span>{item.carbs}c</span><span>{item.fat}f</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 pb-4 pt-2 border-t border-border/50 space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">Replace a meal with this scan:</p>
                  <div className="flex gap-2">
                    <Select value={replaceMealIndex} onValueChange={setReplaceMealIndex}>
                      <SelectTrigger className="h-9 flex-1 text-sm"><SelectValue placeholder="Pick a meal…" /></SelectTrigger>
                      <SelectContent>
                        {dailyMealPlan.meals.map((m: any, i: number) => (
                          <SelectItem key={i} value={String(i)}>{m.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button size="sm" className="h-9 px-4 shrink-0" disabled={replaceMealIndex === "" || isRebalancing} onClick={handleReplaceMeal}>
                      {isRebalancing ? <><Loader2 className="w-3 h-3 animate-spin mr-1" />Rebalancing…</> : "Sub It"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        )}

        {/* ISO Shake banner */}
        {hasShakes && (
          <div className="flex items-center justify-between bg-violet-50 border border-violet-200 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-violet-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-violet-900">{brand.supplementPartner.shakeProductShort} included</p>
                <p className="text-xs text-violet-600">120 cal · 25g protein per shake</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="text-xs border-violet-300 text-violet-700 hover:bg-violet-100 shrink-0" onClick={handleSwapToFoodProtein} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
              No Shakes
            </Button>
          </div>
        )}

        {/* Meal cards */}
        <div className="space-y-4">
          {dailyMealPlan.meals.map((meal: any, index: number) => {
            const isShakeMeal = Boolean(meal.isShake);
            const isExpanded = expandedMeal === meal.name;
            return (
              <Card key={index} className={\`overflow-hidden transition-all duration-200 \${isExpanded ? 'ring-2 ring-primary/20' : ''}\`}>
                <div className="p-4 flex items-center justify-between cursor-pointer bg-white" onClick={() => setExpandedMeal(isExpanded ? null : meal.name)}>
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className={\`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition-colors \${
                      eatenMeals.has(index) ? "bg-green-100 text-green-700" : "bg-primary/10 text-primary"
                    }\`}>
                      {eatenMeals.has(index) ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className={\`font-semibold \${eatenMeals.has(index) ? "text-muted-foreground line-through" : ""}\`}>{meal.name}</h3>
                        {isShakeMeal && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-violet-100 text-violet-600 px-1.5 py-0.5 rounded-full">
                            <FlaskConical className="w-2.5 h-2.5" /> ISO
                          </span>
                        )}
                        {meal.isScanned && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-cyan-100 text-cyan-700 px-1.5 py-0.5 rounded-full">
                            <Camera className="w-2.5 h-2.5" /> Scanned
                          </span>
                        )}
                        {meal.isRebalanced && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                            <Scale className="w-2.5 h-2.5" /> Rebalanced
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{meal.time} &bull; {meal.calories} kcal</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleEaten(index); }}
                      className={\`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all \${
                        eatenMeals.has(index)
                          ? "bg-green-100 text-green-700 border-green-200"
                          : "bg-white text-muted-foreground border-border hover:border-green-300 hover:text-green-600"
                      }\`}
                    >
                      {eatenMeals.has(index) ? "✓ Eaten" : "Mark Eaten"}
                    </button>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>
                {isExpanded && (
                  <div className="px-4 pb-4 bg-gray-50 border-t border-border">
                    <div className="flex gap-4 text-xs font-medium text-muted-foreground my-3 bg-white p-2 rounded border">
                      <span>P: {meal.protein}g</span>
                      <span>C: {meal.carbs}g</span>
                      <span>F: {meal.fat}g</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mt-3 mb-1 px-0.5">
                      <span>Food</span><span>Weight of Food</span>
                    </div>
                    <ul className="space-y-2">
                      {meal.foods.map((food: any, i: number) => (
                        <li key={i} className="text-sm flex items-center justify-between">
                          <span className="font-medium text-foreground">{typeof food === 'string' ? food : food.item}</span>
                          <span className="text-muted-foreground">{typeof food === 'string' ? '' : food.portion}</span>
                        </li>
                      ))}
                    </ul>
                    {meal.microbiomeTip && (
                      <div className="mt-4 p-3 bg-accent/10 rounded-lg flex gap-2 items-start text-xs text-foreground">
                        <Leaf className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span>{meal.microbiomeTip}</span>
                      </div>
                    )}
                    {!isShakeMeal && (
                      <Button variant="outline" size="sm" className="w-full mt-4 text-xs gap-1.5 border-dashed" onClick={(e) => openRegenDialog(e, meal, index)}>
                        <RefreshCcw className="w-3.5 h-3.5" />
                        Swap Ingredients
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <div className="flex justify-center pt-4 pb-8">
          <Button variant="outline" className="w-full text-muted-foreground" onClick={() => { setNutritionPlan(null); setDailyMealPlan(null); setActivePlanConfig(null); }}>
            Recalculate Plan
          </Button>
        </div>
      </div>

      {/* Swap Ingredients Dialog */}
      <Dialog open={!!regenTarget} onOpenChange={(open) => { if (!open) setRegenTarget(null); }}>
        <DialogContent className="max-w-sm mx-4 rounded-2xl">
          <DialogHeader>
            <DialogTitle>Swap Ingredients</DialogTitle>
          </DialogHeader>
          <div className="bg-primary/5 border border-primary/20 rounded-lg px-3 py-2.5 text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground">Pre-filled with what's in this meal.</span>{" "}
            Edit to swap, clear to let AI pick, or tap × Remove to exclude it entirely.
          </div>
          <div className="flex gap-3 text-xs font-medium text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
            <span className="text-foreground font-semibold">Same macros:</span>
            <span>{regenTarget?.targetCalories} kcal</span>
            <span>{regenTarget?.targetProtein}g P</span>
            <span>{regenTarget?.targetCarbs}g C</span>
            <span>{regenTarget?.targetFat}g F</span>
          </div>
          <div className="space-y-3 py-1 max-h-[55vh] overflow-y-auto pr-0.5">
            <SwapSlot
              label="Protein" value={regenProtein} originalValue={slotOriginals.protein ?? ""}
              onChange={setRegenProtein}
              onRemove={() => { if (regenProtein && regenProtein !== REMOVED) setRemovedItems(r => [...r, regenProtein]); setRegenProtein(REMOVED); }}
              onUndo={() => { setRemovedItems(r => r.filter(x => x !== slotOriginals.protein)); setRegenProtein(slotOriginals.protein ?? ""); }}
            />
            <SwapSlot
              label="Carbs" value={regenCarbs} originalValue={slotOriginals.carbs ?? ""}
              onChange={setRegenCarbs}
              onRemove={() => { if (regenCarbs && regenCarbs !== REMOVED) setRemovedItems(r => [...r, regenCarbs]); setRegenCarbs(REMOVED); }}
              onUndo={() => { setRemovedItems(r => r.filter(x => x !== slotOriginals.carbs)); setRegenCarbs(slotOriginals.carbs ?? ""); }}
            />
            <SwapSlot
              label="Fats" value={regenFats} originalValue={slotOriginals.fats ?? ""}
              onChange={setRegenFats}
              onRemove={() => { if (regenFats && regenFats !== REMOVED) setRemovedItems(r => [...r, regenFats]); setRegenFats(REMOVED); }}
              onUndo={() => { setRemovedItems(r => r.filter(x => x !== slotOriginals.fats)); setRegenFats(slotOriginals.fats ?? ""); }}
            />
            {regenFruits.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Fruit</p>
                {regenFruits.map((fruit, i) => (
                  <SwapSlot
                    key={\`fruit-\${i}\`}
                    label={regenFruits.length > 1 ? \`Fruit \${i + 1}\` : "Fruit"}
                    value={fruit}
                    originalValue={slotOriginals[\`fruit-\${i}\`] ?? ""}
                    onChange={(val) => { const u = [...regenFruits]; u[i] = val; setRegenFruits(u); }}
                    onRemove={() => {
                      const orig = slotOriginals[\`fruit-\${i}\`] ?? fruit;
                      if (orig && fruit !== REMOVED) setRemovedItems(r => [...r, orig]);
                      const u = [...regenFruits]; u[i] = REMOVED; setRegenFruits(u);
                    }}
                    onUndo={() => {
                      const orig = slotOriginals[\`fruit-\${i}\`] ?? "";
                      setRemovedItems(r => r.filter(x => x !== orig));
                      const u = [...regenFruits]; u[i] = orig; setRegenFruits(u);
                    }}
                  />
                ))}
              </div>
            )}
            <div className="space-y-2 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Vegetables</p>
              {regenVeggies.map((veg, i) => (
                <SwapSlot
                  key={\`veg-\${i}\`}
                  label={regenVeggies.length > 1 ? \`Vegetable \${i + 1}\` : "Vegetable"}
                  value={veg}
                  originalValue={slotOriginals[\`veggie-\${i}\`] ?? ""}
                  onChange={(val) => { const u = [...regenVeggies]; u[i] = val; setRegenVeggies(u); }}
                  onRemove={() => {
                    const orig = slotOriginals[\`veggie-\${i}\`] ?? veg;
                    if (orig && veg !== REMOVED) setRemovedItems(r => [...r, orig]);
                    const u = [...regenVeggies]; u[i] = REMOVED; setRegenVeggies(u);
                  }}
                  onUndo={() => {
                    const orig = slotOriginals[\`veggie-\${i}\`] ?? "";
                    setRemovedItems(r => r.filter(x => x !== orig));
                    const u = [...regenVeggies]; u[i] = orig; setRegenVeggies(u);
                  }}
                />
              ))}
            </div>
            {regenSpices.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Spices & Herbs</p>
                {regenSpices.map((spice, i) => (
                  <SwapSlot
                    key={\`spice-\${i}\`}
                    label={regenSpices.length > 1 ? \`Spice \${i + 1}\` : "Spice / Herb"}
                    value={spice}
                    originalValue={slotOriginals[\`spice-\${i}\`] ?? ""}
                    onChange={(val) => { const u = [...regenSpices]; u[i] = val; setRegenSpices(u); }}
                    onRemove={() => {
                      const orig = slotOriginals[\`spice-\${i}\`] ?? spice;
                      if (orig && spice !== REMOVED) setRemovedItems(r => [...r, orig]);
                      const u = [...regenSpices]; u[i] = REMOVED; setRegenSpices(u);
                    }}
                    onUndo={() => {
                      const orig = slotOriginals[\`spice-\${i}\`] ?? "";
                      setRemovedItems(r => r.filter(x => x !== orig));
                      const u = [...regenSpices]; u[i] = orig; setRegenSpices(u);
                    }}
                  />
                ))}
              </div>
            )}
            {removedItems.length > 0 && (
              <div className="bg-rose-50 border border-rose-100 rounded-lg px-3 py-2 text-xs text-rose-600">
                <span className="font-semibold">Removed: </span>{removedItems.join(", ")}
                <span className="block mt-0.5 text-rose-400">Remaining foods will increase in portion to hit the same targets.</span>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setRegenTarget(null)} disabled={isRegenerating}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleRegenerate} disabled={isRegenerating}>
              {isRegenerating
                ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Building…</>
                : <><RefreshCcw className="w-4 h-4 mr-2" />Rebuild Meal</>
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}`,
  },
  {
    id: "cK",
    title: "Code K — Progress Screen (FULL SOURCE)",
    desc: "Full Progress.tsx — weight log form, photo upload w/ DB, collapsible guide, 2-col grid, AI eligibility",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Progress.tsx (279 lines)
import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Camera, Scale, History, Trash2, ChevronDown, ChevronUp,
  Sun, Shirt, MapPin, Clock, RotateCcw, Sparkles, Info
} from "lucide-react";
import { Link } from "wouter";

const PHOTO_RULES = [
  {
    icon: <Clock className="w-5 h-5 text-primary" />,
    title: "Morning only",
    detail: "Right after waking up — post-bathroom, before food or water. Same hydration state every week.",
  },
  {
    icon: <MapPin className="w-5 h-5 text-primary" />,
    title: "Same exact spot",
    detail: "Use a blank wall or bathroom mirror. Mark your feet position with tape if needed. Consistent distance matters.",
  },
  {
    icon: <Sun className="w-5 h-5 text-primary" />,
    title: "Even lighting, no flash",
    detail: "Natural light from in front of you — not behind (no silhouettes). Avoid harsh shadows across your body.",
  },
  {
    icon: <Shirt className="w-5 h-5 text-primary" />,
    title: "Same clothing every time",
    detail: "Men: shorts only. Women: sports bra + shorts. No baggy clothing — the AI reads body shape, not fabric.",
  },
  {
    icon: <RotateCcw className="w-5 h-5 text-primary" />,
    title: "Three angles",
    detail: "Front, right side, back. Relaxed posture — don't flex or suck in. Natural stance gives the most accurate read.",
  },
  {
    icon: <Sparkles className="w-5 h-5 text-primary" />,
    title: "Every 4 weeks for AI analysis",
    detail: "The AI compares photos taken at least 3 weeks apart. Weekly uploads are fine, but comparisons run on a 4-week cycle for reliable results.",
  },
];

export default function Progress() {
  const { state, addWeightEntry, addProgressPhoto, deleteProgressPhoto } = useAppContext();
  const { weightEntries, progressPhotos } = state;
  const { toast } = useToast();

  const [weight, setWeight] = useState("");
  const [showGuide, setShowGuide] = useState(progressPhotos.length === 0);

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    addWeightEntry({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      weightLbs: Number(weight),
    });
    setWeight("");
    toast({ title: "Weight logged successfully" });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      addProgressPhoto({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        dataUrl: event.target?.result as string,
        weightLbs: weightEntries[0]?.weightLbs,
      });
      toast({ title: "Photo saved successfully" });
    };
    reader.readAsDataURL(file);
  };

  const hasEligiblePair = (() => {
    if (progressPhotos.length < 2) return false;
    const sorted = [...progressPhotos].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const newest = sorted[0];
    const cutoff = new Date(newest.date);
    cutoff.setDate(cutoff.getDate() - 21);
    return sorted.some(p => new Date(p.date) <= cutoff);
  })();

  const latestWeight = weightEntries[0]?.weightLbs;

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress</h1>
          <p className="text-muted-foreground">Track your physical transformation.</p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center">
                <Scale className="w-5 h-5 mr-2 text-primary" /> Log Weight
              </span>
              {latestWeight && (
                <span className="text-xl font-bold text-primary">
                  {latestWeight} <span className="text-sm font-normal text-muted-foreground">lbs</span>
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogWeight} className="flex gap-3">
              <Input
                type="number"
                step="0.1"
                placeholder="Weight in lbs"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="h-12"
              />
              <Button type="submit" className="h-12 px-6">Log</Button>
            </form>
            {weightEntries.length > 0 && (
              <div className="mt-4 pt-4 border-t flex justify-end">
                <Link href="/weight-history" className="text-sm text-primary font-medium flex items-center">
                  View Full History <History className="w-4 h-4 ml-1" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight flex items-center">
              <Camera className="w-5 h-5 mr-2 text-primary" /> Photos
              {hasEligiblePair && (
                <span className="ml-2 text-[11px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Ready
                </span>
              )}
            </h2>
            <div>
              <Label htmlFor="photo-upload" className="cursor-pointer">
                <div className="flex items-center text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                  <Plus className="w-4 h-4 mr-1" /> Add Photo
                </div>
              </Label>
              <Input
                id="photo-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </div>
          </div>

          <Card className="border-primary/20 bg-primary/5">
            <button
              type="button"
              className="w-full"
              onClick={() => setShowGuide(v => !v)}
            >
              <div className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm font-semibold text-foreground">How to take photos for AI analysis</span>
                </div>
                {showGuide
                  ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </div>
            </button>

            {showGuide && (
              <div className="px-5 pb-5 space-y-4 border-t border-primary/10 pt-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  The AI compares two photos side-by-side to detect body composition changes. Inconsistent photos produce unreliable results — follow these rules every single time.
                </p>
                <div className="space-y-3">
                  {PHOTO_RULES.map((rule) => (
                    <div key={rule.title} className="flex gap-3 items-start">
                      <div className="w-8 h-8 rounded-lg bg-white border border-primary/20 flex items-center justify-center shrink-0">
                        {rule.icon}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{rule.title}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{rule.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mt-2">
                  <p className="text-xs font-semibold text-amber-800 mb-0.5">Why this matters</p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    A different camera angle or shadow can make fat loss look like fat gain — and vice versa. The AI is reading shape, definition, and fat distribution, not just overall size. Consistency is what makes the comparison meaningful.
                  </p>
                </div>
              </div>
            )}
          </Card>

          {progressPhotos.length === 0 ? (
            <Card className="bg-primary/5 border-dashed border-2 border-primary/20">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Camera className="w-12 h-12 text-primary/40 mb-3" />
                <p className="font-semibold text-foreground mb-1">No photos yet</p>
                <p className="text-muted-foreground text-sm mb-5 max-w-[260px]">
                  Read the guide above, then take your first set of three angles — front, side, back.
                </p>
                <Label htmlFor="photo-upload-empty" className="cursor-pointer">
                  <div className="h-10 px-5 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                    Upload First Photo
                  </div>
                </Label>
                <Input
                  id="photo-upload-empty"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </CardContent>
            </Card>
          ) : (
            <>
              {hasEligiblePair && (
                <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-lg px-4 py-3">
                  <Sparkles className="w-4 h-4 text-primary shrink-0" />
                  <p className="text-xs text-primary font-medium">
                    Your photos are far enough apart for an AI comparison — run it from the <strong>Check-In</strong> page.
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                {progressPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative group rounded-xl overflow-hidden shadow-sm border border-border aspect-[3/4]"
                  >
                    <img src={photo.dataUrl} alt="Progress" className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                      <p className="text-white text-sm font-medium">
                        {new Date(photo.date).toLocaleDateString()}
                      </p>
                      {photo.weightLbs && (
                        <p className="text-white/80 text-xs">{photo.weightLbs} lbs</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteProgressPhoto(photo.id)}
                      className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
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
    title: "Code M — Workouts Screen (FULL SOURCE)",
    desc: "Full Workouts.tsx — setup card, AI generation hook, collapsible day cards, exercises, trainer notes",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Workouts.tsx (177 lines)
import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGenerateWorkout } from "@workspace/api-client-react";
import { Dumbbell, Plus, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Workouts() {
  const { state, setActiveWorkout } = useAppContext();
  const { profile, activeWorkout, userId } = state;
  const generateWorkout = useGenerateWorkout();
  const { toast } = useToast();

  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const [daysPerWeek, setDaysPerWeek] = useState("4");
  const [equipment, setEquipment] = useState(profile?.equipment || "full_gym");

  const handleGenerate = () => {
    if (!profile) return;
    setIsGenerating(true);
    
    generateWorkout.mutate({
      data: {
        userId,
        age: profile.age,
        sex: profile.sex,
        weightLbs: profile.weightLbs,
        bodyFatPercent: profile.bodyFatPercent,
        goal: profile.goal,
        activityLevel: profile.activityLevel,
        daysPerWeek: parseInt(daysPerWeek),
        equipment: equipment as any,
      }
    }, {
      onSuccess: (program) => {
        setActiveWorkout(program);
        setIsGenerating(false);
      },
      onError: () => {
        toast({ title: "Failed to generate program", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  if (!activeWorkout) {
    return (
      <AppLayout>
        <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Training</h1>
            <p className="text-muted-foreground">Let's build your perfect program.</p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Days Per Week</Label>
                <Select value={daysPerWeek} onValueChange={setDaysPerWeek}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 Days</SelectItem>
                    <SelectItem value="3">3 Days</SelectItem>
                    <SelectItem value="4">4 Days</SelectItem>
                    <SelectItem value="5">5 Days</SelectItem>
                    <SelectItem value="6">6 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Equipment Available</Label>
                <Select value={equipment} onValueChange={setEquipment}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full_gym">Full Commercial Gym</SelectItem>
                    <SelectItem value="home_gym">Home Gym</SelectItem>
                    <SelectItem value="bodyweight">Bodyweight Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full h-12 text-lg font-semibold shadow-md" 
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Dumbbell className="w-5 h-5 mr-2" />}
                Generate AI Program
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{activeWorkout.name}</h1>
            <p className="text-muted-foreground">{activeWorkout.daysPerWeek} Days/Week &bull; {activeWorkout.durationWeeks} Weeks</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setActiveWorkout(null)}>
            New
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">{activeWorkout.description}</p>

        <div className="space-y-4">
          {activeWorkout.days.map((day: any, i: number) => (
            <Card key={day.day} className={\`overflow-hidden transition-all duration-200 \${expandedDay === day.day ? 'ring-2 ring-primary/20' : ''}\`}>
              <div 
                className="p-4 flex items-center justify-between cursor-pointer bg-white"
                onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent font-bold text-sm">
                    {i + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold">{day.name}</h3>
                    <p className="text-xs text-muted-foreground">{day.focus}</p>
                  </div>
                </div>
                {expandedDay === day.day ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
              </div>
              
              {expandedDay === day.day && (
                <div className="px-4 pb-4 bg-gray-50 border-t border-border">
                  <div className="space-y-4 mt-4">
                    {day.exercises.map((ex: any, i: number) => (
                      <div key={i} className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm">{ex.name}</p>
                          <p className="text-xs text-muted-foreground">{ex.sets} sets &times; {ex.reps}</p>
                          {ex.notes && <p className="text-[10px] text-muted-foreground mt-1 italic">{ex.notes}</p>}
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-medium text-muted-foreground bg-white px-2 py-1 rounded border">Rest: {ex.rest}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {activeWorkout.tips && activeWorkout.tips.length > 0 && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-2 text-primary">Trainer Notes</h4>
              <ul className="space-y-1">
                {activeWorkout.tips.map((tip: string, i: number) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start">
                    <span className="mr-2 text-primary">&bull;</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}`,
  },
  {
    id: "cN",
    title: "Code N — Cardio Screen (FULL SOURCE)",
    desc: "Full Cardio.tsx — setup (modality), direct fetch, stat tiles, weekly schedule, HIIT protocol, trainer tips",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Cardio.tsx (207 lines)
// Accessed via More tab → /cardio (NOT in bottom tab bar)
import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Activity, Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Cardio() {
  const { state, setCardioPlan } = useAppContext();
  const { profile, userId, cardioPlan } = state;
  const { toast } = useToast();

  const [isGenerating, setIsGenerating] = useState(false);
  const [cardioType, setCardioType] = useState("mixed");

  const handleGenerate = async () => {
    if (!profile) return;
    setIsGenerating(true);

    try {
      const response = await fetch("/api/ai/cardio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          goal: profile.goal,
          sex: profile.sex,
          age: profile.age,
          weightLbs: profile.weightLbs,
          activityLevel: profile.activityLevel,
          daysPerWeek: 3,
          cardioType
        })
      });

      if (!response.ok) throw new Error("Failed to generate plan");
      const plan = await response.json();
      
      setCardioPlan(plan);
      toast({ title: "Cardio plan generated!" });
    } catch (error) {
      toast({ title: "Generation failed", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  if (!cardioPlan) {
    return (
      <AppLayout>
        <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
          <Link href="/more">
            <Button variant="ghost" size="icon" className="-ml-2 mr-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-semibold">AI Cardio Plan</h1>
        </div>

        <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cardio</h1>
            <p className="text-muted-foreground">Optimize your heart health and fat loss.</p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Preferred Modality</Label>
                <Select value={cardioType} onValueChange={setCardioType}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mixed">Mixed (HIIT & LISS)</SelectItem>
                    <SelectItem value="hiit">HIIT Focus</SelectItem>
                    <SelectItem value="zone2">Zone 2 Focus</SelectItem>
                    <SelectItem value="liss">Low Intensity (LISS)</SelectItem>
                    <SelectItem value="steps">Step Count Focus</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full h-12 text-lg font-semibold" 
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Activity className="w-5 h-5 mr-2" />}
                Generate Plan
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/more">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold">AI Cardio Plan</h1>
      </div>

      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Plan</h1>
            <p className="text-muted-foreground capitalize">{cardioType} Focus</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setCardioPlan(null)}>
            New
          </Button>
        </div>

        {cardioPlan.weeklyCardioMinutes && (
          <div className="flex gap-4">
            <Card className="flex-1">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">{cardioPlan.weeklyCardioMinutes}</p>
                <p className="text-xs text-muted-foreground mt-1">Min/Week</p>
              </CardContent>
            </Card>
            {cardioPlan.stepGoal && (
              <Card className="flex-1">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{cardioPlan.stepGoal.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Daily Steps</p>
                </CardContent>
              </Card>
            )}
            {cardioPlan.estimatedWeeklyCaloriesBurned && (
              <Card className="flex-1">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{cardioPlan.estimatedWeeklyCaloriesBurned.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Cal/Week</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-bold">Weekly Schedule</h2>
          {(cardioPlan.weeklyPlan ?? cardioPlan.weeklySchedule ?? []).map((day: any, i: number) => (
            <Card key={i}>
              <CardContent className="p-4 flex items-start">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center font-bold shrink-0 mr-4 text-sm">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-foreground">{day.type}</h3>
                    {day.day && <span className="text-xs text-muted-foreground">{day.day}</span>}
                  </div>
                  <p className="text-sm font-medium text-primary">{day.duration}</p>
                  {day.intensity && <p className="text-xs text-muted-foreground">{day.intensity}</p>}
                  <p className="text-sm text-muted-foreground mt-1">{day.description}</p>
                  {day.caloriesBurned && <p className="text-xs text-rose-500 mt-1">~{day.caloriesBurned} cal</p>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {cardioPlan.hiitProtocol && (
          <div className="space-y-4 pt-4 border-t border-border">
            <h2 className="text-xl font-bold">HIIT Protocol</h2>
            <Card className="bg-rose-50 border-rose-200">
              <CardContent className="p-5 space-y-2 text-rose-900">
                {cardioPlan.hiitProtocol.warmup && <p><span className="font-bold">Warmup:</span> {cardioPlan.hiitProtocol.warmup}</p>}
                <p><span className="font-bold">Work:</span> {cardioPlan.hiitProtocol.work ?? cardioPlan.hiitProtocol.workInterval} at max effort</p>
                <p><span className="font-bold">Rest:</span> {cardioPlan.hiitProtocol.rest ?? cardioPlan.hiitProtocol.restInterval} active recovery</p>
                <p><span className="font-bold">Rounds:</span> {cardioPlan.hiitProtocol.rounds}</p>
                {cardioPlan.hiitProtocol.cooldown && <p><span className="font-bold">Cooldown:</span> {cardioPlan.hiitProtocol.cooldown}</p>}
                {cardioPlan.hiitProtocol.exercises?.length > 0 && (
                  <p><span className="font-bold">Exercises:</span> {cardioPlan.hiitProtocol.exercises.join(", ")}</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {cardioPlan.tips && (
          <div className="space-y-4 pt-4 border-t border-border pb-8">
            <h2 className="text-xl font-bold">Trainer Tips</h2>
            <ul className="space-y-2">
              {cardioPlan.tips.map((tip: string, i: number) => (
                <li key={i} className="text-sm flex items-start">
                  <span className="text-rose-500 mr-2 font-bold">&bull;</span>
                  <span className="text-muted-foreground">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AppLayout>
  );
}`,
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
import React from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trash2, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function WeightHistory() {
  const { state, deleteWeightEntry } = useAppContext();
  const { weightEntries } = state;
  const { toast } = useToast();

  const sortedEntries = [...weightEntries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const chartData = sortedEntries.map(entry => ({
    date: format(new Date(entry.date), "MMM d"),
    weight: entry.weightLbs
  }));

  const handleDelete = (id: string) => {
    deleteWeightEntry(id);
    toast({ title: "Entry deleted" });
  };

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
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/progress">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold">Weight History</h1>
      </div>

      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        {weightEntries.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      dy={10}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: '#06B6D4', fontWeight: 'bold' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      stroke="#06B6D4"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#06B6D4', strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: '#06B6D4' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {stats && (
                <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total Change</span>
                  <div className={\`flex items-center font-bold \${stats.isLoss ? 'text-green-600' : stats.isGain ? 'text-orange-600' : 'text-muted-foreground'}\`}>
                    {stats.isLoss ? <TrendingDown className="w-4 h-4 mr-1" /> : stats.isGain ? <TrendingUp className="w-4 h-4 mr-1" /> : <Minus className="w-4 h-4 mr-1" />}
                    {Math.abs(stats.diff).toFixed(1)} lbs
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          <h2 className="text-lg font-bold">All Entries</h2>
          {weightEntries.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 bg-gray-50 rounded-xl border border-dashed">No weight entries yet.</p>
          ) : (
            <div className="space-y-2">
              {[...weightEntries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-border shadow-sm">
                  <div>
                    <p className="font-bold text-lg">{entry.weightLbs} <span className="text-sm font-normal text-muted-foreground">lbs</span></p>
                    <p className="text-xs text-muted-foreground">{format(new Date(entry.date), "MMMM d, yyyy 'at' h:mm a")}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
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
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Access.tsx (201 lines)
// Route: /access  (shown when authorized===false in App.tsx router)
// No AppLayout — full viewport layout
import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { ShieldCheck, Brain, Dumbbell, FlaskConical, Loader2, Eye, EyeOff } from "lucide-react";
import brand from "@/brand.config";

const featureIcons = [Brain, Dumbbell, FlaskConical, ShieldCheck];
const features = brand.loginFeatures.map((f, i) => ({ icon: featureIcons[i], ...f }));

const API = "/api";

type Tab = "new" | "returning";

export default function Access() {
  const [tab, setTab] = useState<Tab>("new");
  const [, setLocation] = useLocation();
  const { loadSession } = useAppContext();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [code, setCode] = useState("");

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  const handleNewPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(\`\${API}/auth/validate-code\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: code.trim() }),
      });
      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error || "Invalid access code");
      }
      localStorage.setItem("@av/accessValidated", "true");
      setLocation("/onboarding");
    } catch (err: any) {
      toast({ title: "Invalid Access Code", description: "Please check the code and try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleReturningPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword) {
      toast({ title: "Required", description: "Enter your username and password.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(\`\${API}/auth/login\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username: loginUsername.trim(), password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      localStorage.removeItem("@av/accessValidated");
      loadSession(data);
      setLocation("/home");
    } catch (err: any) {
      toast({ title: "Login Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] bg-background">
      <div className="hidden md:flex flex-col flex-1 text-white p-12 justify-between" style={{ background: \`linear-gradient(to bottom right, \${brand.colors.gradientFrom}, \${brand.colors.gradientTo})\` }}>
        <div className="flex items-center gap-3">
          <img src={\`\${import.meta.env.BASE_URL}\${brand.logoFile}\`} alt={brand.appName} className="h-20 w-auto object-contain" style={{ mixBlendMode: "multiply" }} />
        </div>
        <div className="space-y-8">
          <div>
            <h2 className="text-4xl font-bold leading-tight mb-3">{brand.tagline.replace(" by AI.", "")}<br />by AI.</h2>
            <p className="text-white/80 text-lg leading-relaxed max-w-md">Built for HRT and GLP-1 patients who want more than generic advice. Precision programs, real data, real results.</p>
          </div>
          <div className="grid grid-cols-1 gap-5 max-w-md">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4.5 h-4.5 text-white" strokeWidth={2} />
                </div>
                <div>
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-white/70 text-sm mt-0.5 leading-snug">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/50 text-xs">{brand.footerText}</p>
      </div>

      <div className="flex flex-col items-center justify-center w-full md:w-[480px] md:shrink-0 px-8 py-12 bg-background">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex flex-col items-center md:items-start space-y-4">
            <div className="md:hidden flex flex-col items-center mb-2">
              <img src={\`\${import.meta.env.BASE_URL}\${brand.logoFile}\`} alt={brand.appName} className="w-64 h-auto object-contain" style={{ mixBlendMode: "multiply" }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome to {brand.appName}</h1>
              <p className="text-muted-foreground mt-1 text-sm">Select how you'd like to continue</p>
            </div>
          </div>

          <div className="flex rounded-xl border border-border overflow-hidden">
            <button
              className={\`flex-1 py-2.5 text-sm font-semibold transition-colors \${tab === "new" ? "bg-primary text-white" : "bg-background text-muted-foreground hover:text-foreground"}\`}
              onClick={() => setTab("new")}
            >
              New Patient
            </button>
            <button
              className={\`flex-1 py-2.5 text-sm font-semibold transition-colors \${tab === "returning" ? "bg-primary text-white" : "bg-background text-muted-foreground hover:text-foreground"}\`}
              onClick={() => setTab("returning")}
            >
              Returning Patient
            </button>
          </div>

          {tab === "new" && (
            <form onSubmit={handleNewPatient} className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
              <p className="text-sm text-muted-foreground">Enter your access code to get started. You'll create your account during setup.</p>
              <div className="space-y-2">
                <Label htmlFor="code" className="text-sm font-medium">Access Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="Enter your access code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="h-12 px-4"
                  autoComplete="off"
                />
              </div>
              <Button type="submit" className="w-full h-12 font-semibold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md" disabled={loading}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Continue"}
              </Button>
            </form>
          )}

          {tab === "returning" && (
            <form onSubmit={handleReturningPatient} className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
              <div className="space-y-2">
                <Label htmlFor="login-username" className="text-sm font-medium">Username</Label>
                <Input
                  id="login-username"
                  type="text"
                  placeholder="Your username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="h-12 px-4"
                  autoComplete="username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-sm font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showLoginPw ? "text" : "password"}
                    placeholder="Your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="h-12 px-4 pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full h-12 font-semibold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md" disabled={loading}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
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
import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { Loader2, Eye, EyeOff } from "lucide-react";
import brand from "@/brand.config";
import { BodyFatGuide } from "@/components/BodyFatGuide";

const TOTAL_STEPS = 6;
const API = "/api";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const { loadSession } = useAppContext();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [showBFGuide, setShowBFGuide] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    sex: "male",
    weightLbs: "",
    heightFt: "5",
    heightIn: "10",
    bodyFatPercent: "",
    goal: "lose_fat",
    activityLevel: "sedentary",
    equipment: "full_gym",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const updateForm = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step === 1 && !formData.name.trim()) {
      toast({ title: "Name required", variant: "destructive" }); return;
    }
    if (step === 2 && (!formData.age || !formData.weightLbs || !formData.bodyFatPercent)) {
      toast({ title: "All fields required", variant: "destructive" }); return;
    }
    setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    const { username, password, confirmPassword } = formData;
    if (!username.trim() || username.trim().length < 3) {
      toast({ title: "Username must be at least 3 characters", variant: "destructive" }); return;
    }
    if (password.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" }); return;
    }
    if (password !== confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" }); return;
    }

    setSaving(true);
    try {
      const res = await fetch(\`\${API}/auth/register\`, {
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
      if (!res.ok) throw new Error(data.error || "Registration failed");
      localStorage.removeItem("@av/accessValidated");
      loadSession(data);
      setLocation("/home");
    } catch (err: any) {
      toast({ title: "Registration Failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      <div className="px-6 py-4">
        <div className="flex items-center gap-2 mb-8">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map(i => (
            <div key={i} className={\`h-1.5 flex-1 rounded-full \${i <= step ? 'bg-primary' : 'bg-primary/20'}\`} />
          ))}
        </div>

        <div className="space-y-8">
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome to {brand.appName}</h1>
                <p className="text-muted-foreground">What should we call you?</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Preferred Name</Label>
                <Input id="name" value={formData.name} onChange={(e) => updateForm("name", e.target.value)} placeholder="e.g. Alex" className="h-12 text-lg" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Body Stats</h1>
                <p className="text-muted-foreground">We need this to calibrate your AI models accurately.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input id="age" type="number" value={formData.age} onChange={(e) => updateForm("age", e.target.value)} placeholder="Years" className="h-12 text-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Biological Sex</Label>
                  <Select value={formData.sex} onValueChange={(val) => updateForm("sex", val)}>
                    <SelectTrigger className="h-12 text-lg"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="weight">Weight (lbs)</Label>
                  <Input id="weight" type="number" value={formData.weightLbs} onChange={(e) => updateForm("weightLbs", e.target.value)} placeholder="lbs" className="h-12 text-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Height (Ft)</Label>
                  <Input type="number" value={formData.heightFt} onChange={(e) => updateForm("heightFt", e.target.value)} className="h-12 text-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Height (In)</Label>
                  <Input type="number" value={formData.heightIn} onChange={(e) => updateForm("heightIn", e.target.value)} className="h-12 text-lg" />
                </div>
                <div className="space-y-2 col-span-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="bf">Estimated Body Fat %</Label>
                    <button type="button" onClick={() => setShowBFGuide(true)} className="text-xs text-primary font-medium underline underline-offset-2">
                      Not sure? Help me estimate →
                    </button>
                  </div>
                  <Input id="bf" type="number" value={formData.bodyFatPercent} onChange={(e) => updateForm("bodyFatPercent", e.target.value)} placeholder="e.g. 15" className="h-12 text-lg" />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Your Primary Goal</h1>
                <p className="text-muted-foreground">What are we focusing on right now?</p>
              </div>
              <RadioGroup value={formData.goal} onValueChange={(val) => updateForm("goal", val)} className="space-y-3">
                {[
                  { id: "lose_fat", label: "Fat Loss", desc: "Caloric deficit, preserve muscle" },
                  { id: "build_muscle", label: "Build Muscle", desc: "Caloric surplus, hypertrophy focus" },
                  { id: "maintain", label: "Maintenance", desc: "Maintain current composition" },
                  { id: "recomp", label: "Body Recomposition", desc: "Lose fat & gain muscle simultaneously" }
                ].map(opt => (
                  <div key={opt.id} className={\`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors \${formData.goal === opt.id ? 'border-primary bg-primary/5' : 'border-border'}\`} onClick={() => updateForm("goal", opt.id)}>
                    <RadioGroupItem value={opt.id} id={opt.id} />
                    <div>
                      <Label htmlFor={opt.id} className="text-base font-semibold cursor-pointer">{opt.label}</Label>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Activity Level</h1>
                <p className="text-muted-foreground">How active are you outside of workouts?</p>
              </div>
              <RadioGroup value={formData.activityLevel} onValueChange={(val) => updateForm("activityLevel", val)} className="space-y-3">
                {[
                  { id: "sedentary", label: "Sedentary", desc: "Desk job, little daily movement" },
                  { id: "light", label: "Lightly Active", desc: "Some walking or light chores" },
                  { id: "moderate", label: "Moderately Active", desc: "On your feet often during the day" },
                  { id: "active", label: "Active", desc: "Physical job or active lifestyle" },
                  { id: "very_active", label: "Very Active", desc: "Heavy physical labor" }
                ].map(opt => (
                  <div key={opt.id} className={\`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors \${formData.activityLevel === opt.id ? 'border-primary bg-primary/5' : 'border-border'}\`} onClick={() => updateForm("activityLevel", opt.id)}>
                    <RadioGroupItem value={opt.id} id={opt.id} />
                    <div>
                      <Label htmlFor={opt.id} className="text-base font-semibold cursor-pointer">{opt.label}</Label>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Equipment Access</h1>
                <p className="text-muted-foreground">Where will you be training?</p>
              </div>
              <RadioGroup value={formData.equipment} onValueChange={(val) => updateForm("equipment", val)} className="space-y-3">
                {[
                  { id: "full_gym", label: "Full Commercial Gym", desc: "Machines, cables, free weights" },
                  { id: "home_gym", label: "Home Gym", desc: "Dumbbells, bench, maybe a rack" },
                  { id: "bodyweight", label: "Bodyweight Only", desc: "No equipment required" }
                ].map(opt => (
                  <div key={opt.id} className={\`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors \${formData.equipment === opt.id ? 'border-primary bg-primary/5' : 'border-border'}\`} onClick={() => updateForm("equipment", opt.id)}>
                    <RadioGroupItem value={opt.id} id={opt.id} />
                    <div>
                      <Label htmlFor={opt.id} className="text-base font-semibold cursor-pointer">{opt.label}</Label>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Create Your Account</h1>
                <p className="text-muted-foreground">Choose a username and password so you can access your data from any device.</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    value={formData.username}
                    onChange={(e) => updateForm("username", e.target.value)}
                    placeholder="e.g. alexsmith"
                    className="h-12 text-lg"
                    autoComplete="username"
                    autoCapitalize="none"
                  />
                  <p className="text-xs text-muted-foreground">At least 3 characters, lowercase</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPw ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => updateForm("password", e.target.value)}
                      placeholder="At least 6 characters"
                      className="h-12 text-lg pr-11"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPw ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) => updateForm("confirmPassword", e.target.value)}
                      placeholder="Repeat your password"
                      className="h-12 text-lg pr-11"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto p-6 flex gap-4">
        {step > 1 && (
          <Button variant="outline" className="h-14 flex-1 text-lg rounded-xl" onClick={handleBack} disabled={saving}>
            Back
          </Button>
        )}
        {step < TOTAL_STEPS ? (
          <Button className="h-14 flex-1 text-lg rounded-xl" onClick={handleNext}>
            Continue
          </Button>
        ) : (
          <Button className="h-14 flex-1 text-lg rounded-xl" onClick={handleSubmit} disabled={saving}>
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
          </Button>
        )}
      </div>

      <BodyFatGuide
        open={showBFGuide}
        onClose={() => setShowBFGuide(false)}
        sex={formData.sex}
        onSelect={(val) => updateForm("bodyFatPercent", String(val))}
      />
    </div>
  );
}`,
  },
  {
    id: "cV",
    title: "Code V — Community Post Thread (FULL SOURCE)",
    desc: "Full CommunityPost.tsx — thread view, replies list, sticky reply input",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/CommunityPost.tsx (155 lines)
// Route: /community/:id  (dynamic route via wouter useRoute)
import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { useGetCommunityPost, useCreateReply, getGetCommunityPostQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Send } from "lucide-react";
import { useRoute, Link } from "wouter";

export default function CommunityPost() {
  const [, params] = useRoute("/community/:id");
  const postId = params?.id;

  const { state } = useAppContext();
  const { profile, userId } = state;
  const { toast } = useToast();

  const [replyContent, setReplyContent] = useState("");

  const { data: postData, isLoading, refetch } = useGetCommunityPost(postId || "", {
    query: {
      enabled: !!postId,
      queryKey: getGetCommunityPostQueryKey(postId || ""),
    }
  });

  const createReply = useCreateReply();

  const handleCreateReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent || !profile || !postId) return;

    createReply.mutate({ id: postId, data: { userId, username: profile.name, content: replyContent } } as any, {
      onSuccess: () => {
        setReplyContent("");
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to send reply", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!postData) {
    return (
      <AppLayout>
        <div className="px-6 py-8 text-center">
          <p className="text-muted-foreground">Post not found.</p>
          <Link href="/community">
            <Button className="mt-4">Back to Community</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const { post, replies } = postData as any;

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/community">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold truncate">Discussion</h1>
      </div>

      <div className="px-6 py-6 space-y-6 pb-32 animate-in fade-in duration-300">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
              {post.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium">{post.username}</p>
              <p className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleString()}</p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-2">{post.title}</h2>
            <p className="text-foreground/90 whitespace-pre-wrap">{post.content}</p>
          </div>
        </div>

        <div className="border-t border-border pt-6 space-y-4">
          <h3 className="font-semibold text-lg">{replies.length} Replies</h3>

          {replies.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No replies yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {replies.map((reply: any) => (
                <div key={reply.id} className="flex space-x-3 bg-gray-50 p-4 rounded-xl border border-border/50">
                  <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center font-bold text-sm shrink-0">
                    {reply.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between mb-1">
                      <p className="text-sm font-medium">{reply.username}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(reply.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="text-sm text-foreground/80">{reply.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-[64px] md:bottom-0 md:left-56 left-0 right-0 bg-background border-t border-border p-4">
        <form onSubmit={handleCreateReply} className="flex gap-2">
          <Input
            placeholder="Write a reply..."
            value={replyContent}
            onChange={e => setReplyContent(e.target.value)}
            className="flex-1 bg-gray-50"
          />
          <Button type="submit" size="icon" disabled={!replyContent || createReply.isPending}>
            {createReply.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </AppLayout>
  );
}`,
  },
  {
    id: "cG1",
    title: "Code G-1 — Check-In: Logic + State (paste FIRST)",
    desc: "CheckIn.tsx lines 1–204: imports, all useState hooks, step data constants, handleSubmit, handleApply, photo analysis handler. Paste this first, then paste G-2 for the full JSX.",
    content: `// CHECK-IN PART 1 OF 2 — CheckIn.tsx lines 1–204
// Paste this first. G-2 contains the full JSX return to finish the screen.
// After merging both parts, the file is 744 lines.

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
}`,
  },
  {
    id: "cG2",
    title: "Code G-2 — Check-In: Full JSX Return (paste SECOND)",
    desc: "CheckIn.tsx lines 203–744: hasEnoughWeightData derived value, full 3-step JSX (step 1 vitals, step 2 energy/sleep/mood, step 3 review & submit), progress photos panel, AI approve/reject UI, adjustment banners. Continues CheckIn() function from G-1.",
    content: `// CHECK-IN PART 2 OF 2 — CheckIn.tsx lines 203–744
// IMPORTANT: This continues the CheckIn() component function from G-1.
// All state and handlers from G-1 are used here.
// The function closes with the final } at the very end.

export default function CheckIn() {
  // ... (all imports, state, and handlers from G-1 above)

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
