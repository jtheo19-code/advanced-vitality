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
    content: `// SOURCE: artifacts/api-server/src/lib/checkInEngine.ts
// This is the EXACT engine called by POST /api/check-in

// STEP 1 — Adherence gate (runs first, before any logic)
// avgAdherence = (mealAdherence + cardioAdherence + trainingAdherence + stepsAdherence) / 4
// If avgAdherence < 85:
//   return { action: "hold", reason: "Adherence is X% — below 85% threshold",
//            recommendation: "Focus on consistency before adjusting calories or cardio." }

// STEP 2 — Red flag check (if any true → "coach_review")
//   sleepQuality === "very_poor"
//   energy === "very_low"
//   hunger === "extreme"
//   trainingPerformance === "significantly_worse"
//   digestion === "severe_bloating_or_constipation"
//   stress === "very_high"
//   symptomsReported === true

// STEP 3 — Weight trend calculation (last 14 days of weight entries)
// weeklyRate = netWeightChange / weeksDiff
// Trend flags:
//   isLosingAtTargetRate:    weeklyRate <= -0.5 AND >= -1.5
//   noLossForTwoWeeks:       netChange >= -0.25
//   trendingDown:            weeklyRate < -0.25
//   trendingUpForTwoWeeks:   weeklyRate > 0.5 AND daysDiff >= 10
//   isStable:                |netChange| <= 1.5
//   slightlyUp:              weeklyRate > 0.2 AND <= 1.0
//   trendingDownTooFast:     weeklyRate < -1.5
//   gainingAtTargetRate:     weeklyRate >= 0.25 AND <= 0.75
//   notGainingForTwoWeeks:   weeklyRate < 0.25
//   gainingTooFast:          weeklyRate > 0.75

// STEP 4 — Goal-specific logic:

// LOSE_FAT:
//   isLosingAtTargetRate → hold "On track"
//   clothesFit=looser OR lookLeaner OR waistTrend=down → hold "Body comp improving"
//   bloating OR waterRetention OR sleep=poor OR stress=high → hold "Water retention masking progress"
//   noLossForTwoWeeks AND (hunger=high OR energy=low OR performance=worse) → adjust_cardio +1 session
//   noLossForTwoWeeks (no symptoms) → adjust_diet -100 kcal
//   default → hold "Too early to judge"

// MAINTAIN:
//   isStable → hold
//   trendingDown → adjust_diet +75 kcal
//   trendingUpForTwoWeeks → adjust_diet_or_cardio (-75 kcal OR +2 cardio sessions)
//   default → hold "Normal fluctuation"

// RECOMP:
//   isStable + (waistTrend=down OR lookLeaner) + performance ok → hold "Classic recomp"
//   slightlyUp + performance=better → hold "Muscle gain signal"
//   trendingDownTooFast → adjust_diet +75 kcal (protect muscle)
//   trendingUpForTwoWeeks + waistTrend=up → adjust_diet_or_cardio (-75 kcal OR +1 cardio)
//   default → hold "Reassess in 2 weeks"

// BUILD_MUSCLE:
//   gainingAtTargetRate → hold
//   notGainingForTwoWeeks → adjust_diet +125 kcal
//   gainingTooFast → adjust_diet -75 kcal
//   digestion issues → coach_review
//   default → hold "Monitor trend"

// RESPONSE SHAPE:
// {
//   action: "hold"|"adjust_diet"|"adjust_cardio"|"adjust_diet_or_cardio"|"coach_review",
//   reason: "plain English explanation",
//   recommendation: "what to do next",
//   coachReviewNeeded: boolean,
//   calorieDelta: -100,    // present on adjust_diet
//   cardioSessionsDelta: 1, // present on adjust_cardio
//   weightTrend: { direction, avgWeeklyChange, dataPoints },
//   checkInId: number,
//   date: "YYYY-MM-DD"
// }

// UI RULES:
// Show Approve/Reject ONLY when action is: "adjust_diet" | "adjust_cardio" | "adjust_diet_or_cardio"
// For "hold", "adherence_focus", "coach_review" — info card only, no action buttons`,
  },
  {
    id: "cB",
    title: "Code B — Auth Route",
    desc: "Full source: validate-code, register, login, logout, me — with all validation rules",
    content: `// SOURCE: artifacts/api-server/src/routes/auth.ts

// POST /api/auth/validate-code
// Body: { code: string }
// code.trim().toLowerCase() must equal "advancedvitality123"
// 200: { valid: true }
// 400: { error: "Invalid access code" }

// POST /api/auth/register
// Body: { username, password, profile: { name, age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel, equipment } }
// Validation:
//   username.trim().length < 3 → 400 "Username must be at least 3 characters"
//   password.length < 6 → 400 "Password must be at least 6 characters"
//   !profile → 400 "Profile data required"
//   username already in DB → 400 "Username already taken"
// Process:
//   passwordHash = bcrypt.hash(password, 10)
//   id = "user_" + Date.now() + "_" + random7chars
//   isPremium set to TRUE for all registered users
//   Stores: username as username.trim().toLowerCase()
//   Sets req.session.userId = user.id
// 200: { user: { ...all fields except passwordHash }, weightEntries: [] }

// POST /api/auth/login
// Body: { username, password }
// Looks up by username.trim().toLowerCase()
// bcrypt.compare(password, user.passwordHash)
// Sets req.session.userId = user.id
// Fetches all weight entries ordered by createdAt ASC
// 200: { user: { ...fields without passwordHash }, weightEntries: [...] }
// 401: { error: "Invalid username or password" }

// POST /api/auth/logout
// req.session.destroy() then res.clearCookie("av.sid")
// 200: { ok: true }

// GET /api/auth/me
// Reads req.session.userId
// 401 if no session
// Fetches user + weight entries ordered by createdAt ASC
// 200: { user: { ...without passwordHash }, weightEntries: [...] }

// SESSION SETUP (express-session + connect-pg-simple):
// Cookie name: "av.sid"
// httpOnly: true
// secure: true in production, false in dev
// sameSite: "none" in production, "lax" in dev
// maxAge: 30 * 24 * 60 * 60 * 1000  (30 days)
// Store: PostgreSQL table named "session"

// IMPORTANT CLIENT-SIDE NOTES:
// 1. Always normalize username to lowercase before sending
// 2. Add credentials: "include" to every fetch request
// 3. On 401 from any endpoint, redirect to Access screen
// 4. weightLbs and bodyFatPercent come back as strings — parseFloat() before math`,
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
    content: `// SOURCE: artifacts/web-app/src/pages/CheckIn.tsx
// 4 steps: step 0 = Adherence, step 1 = Body Changes, step 2 = Biofeedback, step 3 = Results

// ── FORM DEFAULT VALUES (sent exactly as-is to POST /api/check-in) ──
// {
//   mealAdherence:      80,   // 0-100 slider, step 5
//   cardioAdherence:    80,
//   trainingAdherence:  80,
//   stepsAdherence:     80,
//   clothesFit:        "same",        // "looser"|"same"|"tighter"
//   lookLeaner:         false,         // boolean → sent as bool (not string)
//   waistTrend:        "same",        // "down"|"same"|"up"
//   hunger:            "normal",      // "low"|"normal"|"high"|"extreme"
//   energy:            "normal",      // "very_low"|"low"|"normal"|"high"
//   sleepQuality:      "okay",        // "very_poor"|"poor"|"okay"|"good"|"great"
//   stress:            "normal",      // "low"|"normal"|"high"|"very_high"
//   digestion:         "good",        // "good"|"okay"|"poor"|"severe_bloating_or_constipation"
//   bloating:           false,         // boolean
//   waterRetention:     false,         // boolean
//   trainingPerformance: "same",      // "significantly_worse"|"worse"|"same"|"better"
//   symptomsReported:   false,         // boolean
// }
// POST body = { ...form, userId, goal: profile.goal }

// ── STEP 0 — ADHERENCE ──
// 4 sliders (0-100, step 5):  Meal Plan, Cardio, Training, Step Goal
// avgAdherence = Math.round((meal + cardio + training + steps) / 4)
// Color thresholds on avg display:
//   >= 85 → emerald (green)
//   >= 70 → amber
//   < 70  → rose (red)
// Show note: "85%+ average required to trigger plan adjustments"
// Next button → step 1

// ── STEP 1 — BODY CHANGES ──
// SelectPill questions (pill button group, single select):
//   "How do your clothes fit?" → clothesFit: "looser"|"same"|"tighter"
//   "Do you look leaner?"     → lookLeaner: true/false  (pills: "Yes"/"No")
//   "Waist trend?"            → waistTrend: "down"|"same"|"up"  (labels: "Smaller"/"Same"/"Bigger")
//   "Noticeable bloating?"    → bloating: true/false
//   "Water retention?"        → waterRetention: true/false
// Back/Next buttons

// ── STEP 2 — BIOFEEDBACK ──
// SelectPill questions:
//   "Hunger levels"     → hunger: "low"|"normal"|"high"|"extreme"
//   "Energy levels"     → energy: "very_low"|"low"|"normal"|"high"
//   "Sleep quality"     → sleepQuality: "very_poor"|"poor"|"okay"|"good"|"great"
//   "Stress"            → stress: "low"|"normal"|"high"|"very_high"
//   "Digestion"         → digestion: "good"|"okay"|"poor"|"severe_bloating_or_constipation"
//   "Training perf"     → trainingPerformance: "significantly_worse"|"worse"|"same"|"better"
//   "Symptoms to report?" → symptomsReported: true/false
// Back → step 1  |  "Get My Results" → handleSubmit → step 3

// ── handleSubmit ──
// POST /api/check-in  with { ...form, userId, goal }
// On success: setResult(data), setStep(3)

// ── STEP 3 — RESULTS ──
// ACTION_CONFIG (color/icon per action):
//   hold                  → emerald,  "Hold — No Changes"
//   adjust_diet           → amber,    "Adjust Diet"
//   adjust_cardio         → blue,     "Adjust Cardio"
//   adjust_diet_or_cardio → orange,   "Adjust Diet or Cardio"
//   adherence_focus       → violet,   "Focus on Adherence"
//   coach_review          → rose,     "Coach Review Needed"

// isActionable = action is one of: adjust_diet | adjust_cardio | adjust_diet_or_cardio
// canChoose    = action === "adjust_diet_or_cardio"

// If canChoose: show two option cards:
//   "Reduce Calories by X kcal" → sets adjustChoice = "nutrition"
//   "Add X cardio session(s)/week" → sets adjustChoice = "cardio"
//   User must pick one before Approve button is enabled

// APPROVE BUTTON (only shown when isActionable):
//   → handleApply(resolvedChoice)  where resolvedChoice = adjustChoice OR
//     if adjust_diet → "nutrition", if adjust_cardio → "cardio"
//   Button disabled until choice is made (for adjust_diet_or_cardio)

// REJECT BUTTON: sets adjustStatus = "rejected", shows "No changes made" card

// ── handleApply(type: "nutrition" | "cardio") ──
// POST /api/check-in/apply-adjustment
// NUTRITION body:
//   { adjustmentType: "nutrition", userId, goal, sex, age, weightLbs, activityLevel,
//     currentCalories: nutritionPlan?.calories ?? 2000,
//     currentProtein:  nutritionPlan?.protein  ?? 150,
//     currentCarbs:    nutritionPlan?.carbs    ?? 200,
//     currentFat:      nutritionPlan?.fat      ?? 60,
//     calorieDelta:    result.calorieDelta }
// On success:
//   setNutritionPlan({ ...nutritionPlan, ...updated, calorieOverride: true })
//   setAdjustStatus("done")
//   setTimeout(() => navigate("/nutrition"), 1500)   ← auto-navigate after 1.5s

// CARDIO body:
//   { adjustmentType: "cardio", userId, goal, sex, age, weightLbs, activityLevel,
//     currentSessionsPerWeek: cardioPlan?.daysPerWeek ?? 3,
//     cardioSessionsDelta:    result.cardioSessionsDelta,
//     cardioType:             cardioPlan?.type ?? "mixed" }
// On success: setCardioPlan(updated), setAdjustStatus("done")

// ── PHOTO ANALYSIS (shown on Results screen if eligible) ──
// eligiblePhotoPair: need 2+ progress photos at least 21 days apart
// If eligible AND photoAnalysisStatus === "idle":
//   Show card: "Progress Photo Analysis Available — X days apart"
//   Button: "Analyze My Progress Photos" → handleAnalyzePhotos()
// handleAnalyzePhotos: POST /api/ai/compare-photos { userId, goal }
// On success: setPhotoAnalysis(data), setPhotoAnalysisStatus("done")
// Rating display:
//   significant → emerald, 5 stars
//   moderate    → emerald, 4 stars
//   minimal     → amber,   2 stars
//   none        → gray,    1 star
//   regression  → rose,    0 stars
// Shows: areasImproved list, coachNote, engineSignal badge`,
  },
  {
    id: "cH",
    title: "Code H — Labs Analyzer (SSE streaming)",
    desc: "PDF upload, paste text, lab type picker, ReadableStream SSE reader, results: markers, urgent flags, recommendations",
    content: `// SOURCE: artifacts/web-app/src/pages/Labs.tsx

// ── INPUT SCREEN (shown when results === null) ──
// Lab Provider dropdown:
//   "Quest Diagnostics" (value: "quest")
//   "LabCorp"           (value: "labcorp")
//   "Other / Unknown"   (value: "other")

// PDF Upload (web only — skip on mobile or use file picker):
//   POST /api/labs/parse-pdf with FormData { pdf: File }
//   Returns: { text: string }  → populate the text area
//   On mobile: skip PDF route, just show paste textarea

// Text area: "Paste your lab results here..."
// "Analyze Results" button (disabled when labText is empty or analyzing)

// ── handleAnalyze — SSE via ReadableStream (NOT EventSource) ──
// The web app reads SSE using response.body.getReader() — not EventSource.
// On mobile (React Native / Expo), use EventSource or fetch with stream.
//
// POST /api/ai/analyze-labs with:
//   { userId, labText, labType, goal, age, sex }
//
// SSE parsing pattern:
//   const reader = response.body.getReader()
//   const decoder = new TextDecoder()
//   while (true) {
//     const { value, done } = await reader.read()
//     if (done) break
//     const chunk = decoder.decode(value, { stream: true })
//     for each line starting with "data: ":
//       const data = JSON.parse(line.slice(6))
//       if data.type === "progress" → update progress message
//       if data.type === "result"   → setResults(data.data), stop loading
//       if data.type === "error"    → throw error
//
// For React Native / Expo: use EventSource polyfill or:
//   import EventSource from 'react-native-sse'
//   const es = new EventSource(url, { method: "POST", body, headers })
//   es.addEventListener("message", (e) => { ... })

// ── RESULTS DISPLAY ──
// results shape:
// {
//   summary: "plain text overview",
//   urgentFlags: ["Testosterone critically low", ...],  // may be empty []
//   markers: [
//     { name: "Testosterone", value: "245", unit: "ng/dL",
//       referenceRange: "300-1000", status: "low",
//       interpretation: "Below optimal range for age group..." }
//   ],
//   recommendations: ["Discuss with physician", "Consider vitamin D supplementation"],
//   disclaimer: "For informational purposes only..."
// }

// URGENT FLAGS (red card, shown only if urgentFlags.length > 0):
//   Red background, AlertCircle icon, bulleted list

// SUMMARY CARD: plain text

// MARKERS LIST:
//   Each marker card shows:
//     name + value+unit (large) | reference range (small muted)
//     Status badge with color:
//       normal       → green  (#DCF5E7 / #15803D)
//       low          → yellow (#FEF9C3 / #A16207)
//       high         → yellow (#FEF9C3 / #A16207)
//       critical_low → red    (#FEE2E2 / #B91C1C)
//       critical_high→ red    (#FEE2E2 / #B91C1C)
//     Status icon: normal=checkmark, critical=alert, else=info
//     interpretation text in gray footer

// RECOMMENDATIONS CARD (teal/primary bg):
//   Bulleted list of action items

// DISCLAIMER: tiny italic text at bottom

// "New Analysis" button → setResults(null) → shows input screen again`,
  },
  {
    id: "cI",
    title: "Code I — Home Screen (FULL SOURCE)",
    desc: "Full Home.tsx — greeting, targets cards, goal progress tracker w/ % bar, quick actions, active workout banner",
    content: `// FULL SOURCE: artifacts/web-app/src/pages/Home.tsx (202 lines)

const GOAL_LABELS = {
  lose_fat: "Lose Fat", build_muscle: "Build Muscle",
  maintain: "Maintain", recomp: "Body Recomposition",
};

const { profile, activeWorkout, dailyMealPlan, weightEntries } = state;

// GREETING (time-based):
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};
// Header row: left = greeting + profile.name, right = logo (w-28 h-28)

// TODAY'S TARGETS (grid grid-cols-2 gap-4):
// Card 1 — Nutrition (Utensils icon, text-primary):
//   If dailyMealPlan:
//     text-2xl font-bold: dailyMealPlan.calories ?? dailyMealPlan.totalCalories
//     text-sm muted: "{protein}g pro · {carbs}g carbs · {fat}g fat"
//       (try .protein first, fallback .totalProtein; same for carbs/fat)
//   Else: "Not set" + link "Setup Plan" → /nutrition

// Card 2 — Training (Dumbbell icon, text-accent):
//   If activeWorkout:
//     activeWorkout.name (line-clamp-1)
//     "{activeWorkout.daysPerWeek} days/week"
//   Else: "Not set" + link "Generate" → /workouts

// GOAL PROGRESS TRACKER (only when weightEntries.length >= 1):
{profile && weightEntries.length >= 1 && (() => {
  const sorted = [...weightEntries].sort((a, b) => new Date(a.date) - new Date(b.date));
  const startW = sorted[0].weightLbs;            // Number (already cast in AppContext)
  const currentW = sorted[sorted.length - 1].weightLbs;
  const change = currentW - startW;
  const isLoseFat = profile.goal === "lose_fat" || profile.goal === "recomp";
  const isBuild   = profile.goal === "build_muscle";
  const isPositive = isLoseFat ? change < 0 : isBuild ? change > 0 : Math.abs(change) < 2;
  const isNeutral  = profile.goal === "maintain" || profile.goal === "recomp";

  // Implied target: 10% loss for lose_fat, 5% gain for build_muscle
  const targetChange = isLoseFat ? startW * -0.10 : isBuild ? startW * 0.05 : 0;
  const progress = targetChange !== 0
    ? Math.min(100, Math.max(0, Math.round(Math.abs(change) / Math.abs(targetChange) * 100)))
    : Math.max(0, Math.min(100, 100 - Math.round(Math.abs(change) / 5 * 100)));

  const TrendIcon = isLoseFat ? TrendingDown : isBuild ? TrendingUp : Minus;
  const progressColor = isPositive ? "bg-accent" : isNeutral ? "bg-primary" : "bg-rose-400";
  const changeLabel = change === 0 ? "No change yet" : \`\${change > 0 ? "+" : ""}\${change.toFixed(1)} lbs since start\`;
  const statusLabel = isPositive ? "On track" : isNeutral ? "Stable" : "Check in";
  // Render: Link to /progress → Card → progress bar → start/target labels
})()}

// QUICK ACTIONS (grid grid-cols-4 gap-4):
const quickActions = [
  { name: "Supplements", icon: Droplets, href: "/supplements", color: "bg-blue-50 text-blue-500" },
  { name: "Lab Analysis", icon: FileText,  href: "/labs",         color: "bg-purple-50 text-purple-500" },
  { name: "Cardio Plan",  icon: Activity,  href: "/cardio",       color: "bg-rose-50 text-rose-500" },
  { name: "Community",    icon: Users,     href: "/community",    color: "bg-orange-50 text-orange-500" },
];
// Each: Link → div(flex-col items-center) → rounded-2xl(w-14 h-14) icon + label text-[11px]

// ACTIVE WORKOUT BANNER (only when activeWorkout !== null):
//   Card bg-primary text-primary-foreground, shadow-md, overflow-hidden
//   Large Dumbbell watermark (absolute top-0 right-0, w-24 h-24, opacity-10)
//   "Active Program" label (text-sm muted) + activeWorkout.name (text-xl bold)
//   "View Workout" secondary button (w-full h-12 bg-white text-primary) → /workouts

// NAVIGATION: bottom tab bar handled by AppLayout
// Tabs: Home(/home) | Nutrition(/nutrition) | Workouts(/workouts) | Progress(/progress) | More(/more)`,
  },
  {
    id: "cF",
    title: "Code F — Supplements Tab (full React source)",
    desc: "Complete Supplements.tsx — empty state, generate call, priority sections, buy links, discount banner",
    content: `// SOURCE: artifacts/web-app/src/pages/Supplements.tsx
// This is the EXACT web app Supplements tab. Build the mobile version to match this logic.

// STATE SHAPE (from AppContext):
//   supplements: SupplementItem[] | null
//   setSupplements(items): saves to localStorage + PUT /api/users/:id { supplements: items }

// SUPPLEMENT ITEM SHAPE:
// {
//   name: "Thyro-Boost by NuEthix",
//   dosage: "2 capsules/day",
//   timing: "Morning with food",
//   benefit: "Supports thyroid to prevent metabolic slowdown...",
//   priority: "essential",          // "essential" | "recommended" | "optional"
//   brand: "NuEthix",
//   url: "https://www.scoobyhealth.com/products/thyro-boost"
// }

// BRAND CONFIG (hardcoded values):
//   brand.supplementPartner.store       = "ScoobyHealth.com"
//   brand.supplementPartner.storeUrl    = "https://www.scoobyhealth.com"
//   brand.supplementPartner.discountCode = "SCOOBY10"
//   brand.supplementPartner.discountPct = 10

// ── EMPTY STATE (supplements === null) ──
// Shows a card with a water droplet icon, text about AI analysis,
// and a "Generate Stack" button.
// On tap: POST /api/ai/supplements with:
//   { goal, sex, age, bodyFatPercent, activityLevel }
// On success: call setSupplements(data.supplements)
// data.supplements is the array (NOT data itself — it's nested)

// ── PLAN VIEW (supplements is an array) ──
// Split into 3 priority groups:
//   essential    = items where priority === "essential"
//   recommended  = items where priority === "recommended"
//   optional     = items where priority === "optional"

// Render order:
//   1. Header: "Your Stack" + goal label + "Refresh" button (clears plan → shows empty state)
//   2. Discount banner card (always visible when plan exists):
//        "Use code SCOOBY10 for 10% off all orders at ScoobyHealth.com"
//   3. Section "Essential" → supplement cards
//   4. Section "Highly Recommended" → supplement cards
//   5. Section "Optional Support" → supplement cards
//   (skip any section with 0 items)

// SUPPLEMENT CARD LAYOUT:
//   Top row: name (bold) | priority badge (right-aligned)
//   Row 2: dosage • timing (teal color)
//   Body: benefit text (muted)
//   Footer (gray bg): "Find on ScoobyHealth.com →" link
//     → opens: brand.supplementPartner.storeUrl + /search?q= + encodeURIComponent(sup.name)
//     → on mobile use Linking.openURL()

// PRIORITY BADGE COLORS:
//   essential:   red bg   (#FEE2E2), red text   (#B91C1C)
//   recommended: blue bg  (#DBEAFE), blue text  (#1D4ED8)
//   optional:    gray bg  (#F3F4F6), gray text  (#374151)

// GOAL LABELS (map goal → display string):
//   lose_fat      → "fat loss"
//   build_muscle  → "muscle gain"
//   maintain      → "maintenance"
//   recomp        → "body recomposition"

// "Refresh" button:
//   Clears supplements state (set to null) → shows empty state again
//   User can then re-generate

// FULL COMPONENT FLOW:
// 1. On mount: supplements comes from AppContext (loaded from localStorage on app start)
// 2. If null → show empty state with Generate button
// 3. Tap Generate → POST /api/ai/supplements → setSupplements(response.supplements)
// 4. Show plan split into 3 priority groups
// 5. Each card footer links to ScoobyHealth search for that product
// 6. Discount banner always shows code SCOOBY10 for 10% off
// 7. Refresh button → setSupplements(null) → shows empty state

// IMPORTANT NOTES FOR MOBILE BUILD:
// - supplements data lives in the server (user.supplements jsonb column)
// - On login/register, server returns user.supplements in the user object
// - setSupplements() must BOTH update local state AND PUT to server
// - Use Linking.openURL(url) for the buy links on mobile
// - The "Refresh" button does NOT call the API — it just clears local state
//   so the user can generate a fresh plan on demand`,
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
