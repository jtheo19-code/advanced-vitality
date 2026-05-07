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
    desc: "Setup, calorie override banner, meal expand/collapse, food scan, meal swap dialog, eaten tracking, refresh/rebalance",
    content: `// SOURCE: artifacts/web-app/src/pages/Nutrition.tsx

// ── SETUP STATE (defaults) ──
// mealsPerDay:   "3"          // "3" | "4" | "5"
// includeShakes: false
// shakesPerDay:  "1"          // always "1" for now
// scoopsPerShake: auto from suggestScoops():
//   female → "1"
//   male + build_muscle OR weightLbs >= 200 → "2"
//   male + weightLbs >= 165 → "1.5"
//   else → "1"
// dietStyle: "balanced"       // see options below
// showRebuildPanel: false      // gear icon in header toggles this

// SCOOP MACROS (NuEthix ISO Perfect Protein):
//   "1"  → 120 cal, 25g protein, 2g carbs, 2g fat
//   "1.5"→ 180 cal, 38g protein, 3g carbs, 3g fat
//   "2"  → 240 cal, 50g protein, 4g carbs, 4g fat

// DIET STYLE OPTIONS:
//   balanced    → "Variety of proteins, carbs & fats"
//   low_carb    → "≤100g carbs · fat fills rest"
//   low_fat     → "≤18% calories from fat"
//   ketogenic   → "~5% carbs · 70% fat"
//   plant_based → "No meat, dairy, or eggs"

// ── EMPTY STATE (nutritionPlan === null) ──
// Setup card with:
//   Meals/day selector (3 | 4 | 5)
//   Diet style selector (5 options above)
//   Include Protein Shakes toggle
//   If toggle on: scoop selector (1 | 1.5 | 2) + live macro preview
//   "Generate Plan" button → handleGenerate()

// ── handleGenerate / runGenerate ──
// Checks nutritionPlan.calorieOverride flag first:
//   If calorieOverride=true → pass customCalories/Protein/Carbs/Fat to API
//   (rebuilds at adjusted targets, NOT original TDEE)
// POST /api/ai/nutrition with full profile + config
// On success: setNutritionPlan({ ...data, calorieOverride: true if had override })
//             setDailyMealPlan(data)
//             setActivePlanConfig(cfg)

// ── CALORIE OVERRIDE AMBER BANNER ──
// Shown when nutritionPlan.calorieOverride === true
// Content: "Check-In Adjustment Active — your target is X kcal"
// Two actions:
//   "Rebuild at X kcal" button → runGenerate(activePlanConfig) with override macros
//   "Reset to original calories" link → handleResetOverride()
//
// handleResetOverride():
//   Removes calorieOverride flag from plan
//   Recalculates: plan.calories = plan.tdee + plan.deficit
//   Calls setNutritionPlan(plan)
//   Toast: "Calorie target reset — restored to X kcal target"

// ── PLAN VIEW HEADER ──
// Title: "Your Nutrition Plan"
// Right side: gear icon (⚙) → toggles showRebuildPanel
// If showRebuildPanel:
//   Shows inline rebuild settings (same mealsPerDay/dietStyle/shakes pickers)
//   "Rebuild Plan" button → runGenerate(new config)

// ── MACRO SUMMARY BARS (4 bars) ──
// Calories  → teal    (#06B6D4)
// Protein   → green   (#22C55E)
// Carbs     → amber   (#F59E0B)
// Fat       → rose    (#F43F5E)
// Each bar: label | value | colored progress bar (fill = value/target %)

// ── MEALS LIST ──
// Each meal card:
//   Header row: meal name + time + total cal (tap to expand/collapse)
//   If expanded: foods list + microbiomeTip
//   Each food: item name | portion | cal | P/C/F macros
//   Tap food item → opens meal swap dialog (regenTarget)
//   Eat checkbox at top-right of card:
//     Mark eaten → stored in localStorage @av/eatenMeals_YYYY-MM-DD
//     Eaten meals get opacity-60 styling

// ── MEAL SWAP DIALOG ──
// Opens when user taps a food item in a meal
// Shows 4 SwapSlot inputs (pre-filled from meal's existing foods):
//   Protein slot, Carbs slot, Fat slot, 2x Veggie slots
// Each slot: text input (optional) + "Remove" button
// "Remove" marks item as REMOVED → AI increases other portions instead
// "Regenerate This Meal" button:
//   POST /api/ai/nutrition/regenerate-meal with:
//   { mealName, mealTime, targetCalories/Protein/Carbs/Fat (from original meal),
//     preferredProtein, preferredCarbs, preferredFats,
//     preferredVegetables: string[],
//     removedItems: string[] }
//   Replaces only that one meal in dailyMealPlan.meals[index]

// ── FOOD SCANNER ──
// Camera icon in header → triggers file input (image/*)
// handleScanPhoto: reads file as base64 → POST /api/ai/scan-food { imageBase64 }
// Shows scan result: items list + totals
// "Replace which meal?" dropdown → select meal index
// "Apply & Rebalance" button → handleReplaceMeal():
//   Replaces selected meal with scanned data
//   Then POST /api/ai/rebalance-meals with:
//     { dailyTargets, lockedMeals: [scannedMeal], mealsToRebalance: remainingMeals, profile }
//   Updates remaining meals in dailyMealPlan
//   If it was the last meal: shows end-of-day toast with cal diff vs target

// ── REFRESH ALL MEALS BUTTON ──
// handleRefreshMeals():
//   POST /api/ai/nutrition/refresh-meals with:
//     { calories, protein, carbs, fat, goal, age, sex, mealsPerDay,
//       avoidFoods: last 15 foods from current dailyMealPlan (for variety) }
//   Updates dailyMealPlan with new meals (same macro targets, different foods)`,
  },
  {
    id: "cK",
    title: "Code K — Progress Screen",
    desc: "Log weight form, photo upload, collapsible photo guide, 2-col grid, delete, AI Ready badge, 21-day eligibility check",
    content: `// SOURCE: artifacts/web-app/src/pages/Progress.tsx

// ── LOG WEIGHT SECTION ──
// Input (number, step 0.1) + "Log" button
// handleLogWeight: addWeightEntry({ id: uuid, date: new Date().toISOString(), weightLbs: Number(weight) })
// Shows latest weight in header of card
// "View Full History" link → /weight-history (shows full chart + all entries)

// ── PHOTOS SECTION ──
// Header: "Photos" + "AI Ready" badge (only if hasEligiblePair)
// "Add Photo" button → triggers hidden file input (accept="image/*")
// handlePhotoUpload: reads file as base64 DataURL → addProgressPhoto(...)
//   { id: uuid, date: new Date().toISOString(), dataUrl: base64, weightLbs: weightEntries[0]?.weightLbs }

// AI ELIGIBLE CHECK (hasEligiblePair):
//   Need 2+ photos where newest and at least one other are >= 21 days apart
//   If eligible: show "AI Ready" teal badge + info card:
//     "Your photos are far enough apart — run it from the Check-In page"
//     This is intentional: photo comparison runs from Check-In, NOT Progress

// ── PHOTO GUIDE (collapsible) ──
// Teal bordered card, starts open if no photos yet
// 6 rules: Morning only, Same spot, Even lighting, Same clothing, Three angles, Every 4 weeks
// "Why this matters" amber warning box inside
// Chevron up/down toggles guide visibility

// ── PHOTO GRID ──
// 2-column grid, aspect-ratio 3:4 per card
// Each card:
//   <img src={photo.dataUrl} object-cover />
//   Bottom gradient overlay: date + weight at time
//   Delete button (top-right, trash icon): appears on hover/tap
//   → deleteProgressPhoto(photo.id)
// Empty state: camera icon + "No photos yet" + "Upload First Photo" button

// ── DATA FLOW ──
// progressPhotos: comes from AppContext
//   On web: stored in localStorage (@av/progressPhotos) as base64
//   On mobile: store in AsyncStorage OR send to POST /api/progress/photos
//     { userId, date, photoUri: base64, label? }
// addProgressPhoto / deleteProgressPhoto update both local state + server
// weightEntries: array from server (GET /api/users/:id/weight-entries)
//   Sorted newest first in UI (reverse the array for display)
//   weightLbs is a STRING from server → parseFloat() before display

// IMPORTANT FOR MOBILE:
//   Use expo-image-picker or react-native-image-picker for photo selection
//   Convert to base64 and POST to /api/progress/photos
//   Store photoUri as base64 data URI in DB
//   Display grid with FlatList (2 columns), AspectRatio 3:4
//   Long-press to delete (not hover)`,
  },
  {
    id: "cL",
    title: "Code L — More / Settings Screen",
    desc: "Avatar initial, name, @username, goal badge, menu links list, Sign Out button",
    content: `// SOURCE: artifacts/web-app/src/pages/More.tsx
// This is the "More" tab — the 5th bottom tab. Acts as a settings/hub screen.

// ── HEADER ──
// App logo centered at top
// Avatar circle: first letter of profile.name, uppercase, in teal circle
// Name: profile.name (large bold)
// @username: profile.username shown as "@username" (smaller muted text)
// Goal badge (tappable → /profile):
//   lose_fat     → orange bg (#FED7AA), orange text
//   build_muscle → blue bg  (#DBEAFE), blue text
//   maintain     → green bg (#DCFCE7), green text
//   recomp       → purple bg (#F3E8FF), purple text
//   Shows: target icon + goal label + "· Change" link
// Premium badge: green dot (animated pulse) + "Premium" or "Standard Access"

// ── MENU LINKS ──
// Each item: icon (colored square) + title + subtitle + chevron-right
// ORDER:
//   My Profile        → /profile    (blue icon)   "Goal, body stats & activity level"
//   Weekly Check-In   → /check-in   (green icon)  "Log weight, energy & sleep"
//   Supplement Stack  → /supplements (blue icon)  "Your personalized stack"
//   Lab Analyzer      → /labs       (purple icon)  "Upload & interpret bloodwork"
//   Community         → /community  (orange icon)  "Connect with other patients"

// ── SIGN OUT ──
// Red/destructive ghost button at bottom
// Calls logout() from AppContext:
//   POST /api/auth/logout
//   Clears all localStorage keys:
//     @av/nutritionPlan, @av/activeWorkout, @av/dailyMealPlan,
//     @av/supplements, @av/cardioPlan, @av/progressPhotos
//   Resets all AppContext state to null
//   Navigates to /access (login screen)

// ── BOTTOM TAB BAR ORDER (AppLayout) ──
// Tab 1: Home      → /home
// Tab 2: Nutrition → /nutrition
// Tab 3: Workouts  → /workouts
// Tab 4: Progress  → /progress
// Tab 5: More      → /more

// NOTE: Cardio, Check-In, Labs, Supplements, Community, Profile
//   are ALL accessed via the More tab — not in the bottom bar directly.`,
  },
  {
    id: "cM",
    title: "Code M — Workouts Screen",
    desc: "Setup (days/week, equipment), generate AI program, collapsible day cards, exercises list, trainer notes",
    content: `// SOURCE: artifacts/web-app/src/pages/Workouts.tsx

// ── EMPTY STATE (activeWorkout === null) ──
// Two selectors:
//   Days Per Week: 2 | 3 | 4 | 5 | 6  (default "4")
//   Equipment: "full_gym" | "home_gym" | "bodyweight"
//     Labels: "Full Commercial Gym" | "Home Gym" | "Bodyweight Only"
//     Default: profile.equipment or "full_gym"
// "Generate AI Program" button → handleGenerate()

// handleGenerate():
//   POST /api/ai/workout (via useGenerateWorkout hook) with:
//   { userId, age, sex, weightLbs, bodyFatPercent, goal, activityLevel,
//     daysPerWeek: parseInt(daysPerWeek), equipment }
//   On success: setActiveWorkout(program) — stored in localStorage @av/activeWorkout

// ── ACTIVE WORKOUT VIEW ──
// Header: program.name (large bold) + "X Days/Week • Y Weeks" subtitle
// "New" button (top right) → setActiveWorkout(null) to regenerate
// Program description paragraph

// ── DAY CARDS (collapsible) ──
// Each card: numbered circle (1,2,3…) + day.name + day.focus
// Tap header → expand/collapse exercises
// When expanded (bg-gray-50):
//   List of exercises, each row:
//     Left: ex.name (bold) + "X sets × Y reps" + optional notes (italic, tiny)
//     Right: "Rest: Xs" pill badge

// ── TRAINER NOTES ──
// Shown at bottom if activeWorkout.tips.length > 0
// Teal card with bullet list of tips

// ── DATA SHAPE (activeWorkout) ──
// {
//   name: string,           // e.g. "Upper/Lower Power Split"
//   daysPerWeek: number,
//   durationWeeks: number,
//   description: string,
//   days: [{
//     day: string,          // "Day 1"
//     name: string,         // "Upper Body — Push"
//     focus: string,        // "Chest, Shoulders, Triceps"
//     exercises: [{
//       name: string,
//       sets: number,
//       reps: string,       // "8-10" or "12" or "To failure"
//       rest: string,       // "90s"
//       notes?: string
//     }]
//   }],
//   tips: string[]
// }`,
  },
  {
    id: "cN",
    title: "Code N — Cardio Screen",
    desc: "Setup (modality), generate plan, stat tiles, weekly schedule cards, HIIT protocol, trainer tips",
    content: `// SOURCE: artifacts/web-app/src/pages/Cardio.tsx
// Accessed via More tab → no bottom tab of its own
// Has back arrow → /more in sticky header

// ── EMPTY STATE (cardioPlan === null) ──
// Preferred Modality selector:
//   "mixed"  → "Mixed (HIIT & LISS)"
//   "hiit"   → "HIIT Focus"
//   "zone2"  → "Zone 2 Focus"
//   "liss"   → "Low Intensity (LISS)"
//   "steps"  → "Step Count Focus"
// "Generate Plan" button → handleGenerate()

// handleGenerate():
//   POST /api/ai/cardio with:
//   { userId, goal, sex, age, weightLbs, activityLevel, daysPerWeek: 3, cardioType }
//   On success: setCardioPlan(plan) — stored in localStorage @av/cardioPlan

// ── PLAN VIEW ──
// Header: "Your Plan" + modality subtitle + "New" button → setCardioPlan(null)

// STAT TILES ROW (up to 3 tiles):
//   cardioPlan.weeklyCardioMinutes  → "X Min/Week"
//   cardioPlan.stepGoal             → "X Daily Steps"  (if present)
//   cardioPlan.estimatedWeeklyCaloriesBurned → "X Cal/Week" (if present)

// WEEKLY SCHEDULE:
//   Array from: cardioPlan.weeklyPlan ?? cardioPlan.weeklySchedule
//   Each card: numbered rose circle + day.type (bold) + day.duration (teal) + day.intensity + day.description + "~X cal" (if caloriesBurned)

// HIIT PROTOCOL CARD (if cardioPlan.hiitProtocol exists):
//   Rose-tinted card showing: warmup, work interval, rest interval, rounds, cooldown, exercises list

// TRAINER TIPS (if cardioPlan.tips):
//   Bullet list with rose dots

// ── DATA SHAPE (cardioPlan) ──
// {
//   weeklyCardioMinutes: number,
//   stepGoal?: number,
//   estimatedWeeklyCaloriesBurned?: number,
//   weeklyPlan: [{
//     day?: string,
//     type: string,         // "HIIT", "Zone 2", "Rest", "LISS"
//     duration: string,     // "30 min"
//     intensity?: string,
//     description: string,
//     caloriesBurned?: number
//   }],
//   hiitProtocol?: {
//     warmup?: string,
//     work?: string, workInterval?: string,
//     rest?: string, restInterval?: string,
//     rounds: number,
//     cooldown?: string,
//     exercises?: string[]
//   },
//   tips: string[]
// }`,
  },
  {
    id: "cO",
    title: "Code O — Profile Edit Screen",
    desc: "Avatar photo, name, bio, body stats form, goal + activity selectors, macros-changed reset logic, body fat guide modal",
    content: `// SOURCE: artifacts/web-app/src/pages/Profile.tsx
// Accessed via More tab → back arrow → /more in sticky header

// ── AVATAR ──
// 112×112 circle — shows avatarUri (base64 img) or initial letter fallback
// Tap circle or camera button → triggers hidden file input
// handleAvatarChange: reads file as base64 DataURL → setAvatarUri(dataUrl)
// NOTE: avatarUri is saved as base64 string in DB via PUT /api/users/:id

// ── ABOUT ME CARD ──
// Display Name: text input
// Bio: textarea, maxLength=300, shows char counter "X/300"

// ── BODY STATS CARD (2-col grid) ──
// Age (number), Sex (Male/Female select)
// Weight (lbs, number), Body Fat % (number)
// Height ft (number), Height in (number)
// "Not sure? Estimate →" link next to Body Fat → opens BodyFatGuide modal
//   BodyFatGuide: shows visual reference photos, user selects range, auto-fills bodyFatPercent

// ── TRAINING CARD ──
// Primary Goal: lose_fat | build_muscle | maintain | recomp
// Activity Level: sedentary | light | moderate | active | very_active

// ── SAVE LOGIC ──
// handleSave():
//   Checks macrosChanged flag:
//     true if goal, activityLevel, sex, weightLbs, bodyFatPercent, age, height changed
//   Calls setProfile({...updated}) → PUT /api/users/:id persists to DB
//   If macrosChanged:
//     setNutritionPlan(null) + setDailyMealPlan(null) (force regenerate)
//     Toast: "Profile saved — nutrition plan reset. Go to Nutrition tab to regenerate."
//   Else: toast "Profile saved!"

// ── SAVE BUTTON ──
// Appears BOTH in sticky header (small) AND at bottom of page (full-width)
// Both call the same handleSave()`,
  },
  {
    id: "cP",
    title: "Code P — Community Screen",
    desc: "Live post feed, category filter pills, create post dialog, post cards with reply count",
    content: `// SOURCE: artifacts/web-app/src/pages/Community.tsx
// Accessed via More tab. Real-time posts stored in DB, not localStorage.

// ── CATEGORIES (horizontal scroll pills) ──
// all | general | progress | nutrition | supplements | labs | workouts
// Active pill: teal bg + white text. Inactive: gray bg.
// Selecting a category filters: GET /api/community/posts?category=X
//   "all" → no category param

// ── POST FEED ──
// useGetCommunityPosts(queryParams) — React Query, refetchInterval: 30s
// Each post card:
//   Avatar circle (first letter of username) + username + date
//   Category badge (color-coded):
//     progress→green, nutrition→orange, supplements→blue,
//     labs→purple, workouts→rose, general/other→gray
//   Title (1 line clamp) + content preview (2 lines)
//   "X Replies" count at bottom
//   Tap → navigate to /community/:postId (CommunityPost screen)

// ── CREATE POST ──
// "+" floating button (top right) → opens Dialog
// Form fields:
//   Category select (all categories except "all")
//   Title input (maxLength 100)
//   Content textarea (min 150px)
// Submit → POST /api/community/posts via useCreateCommunityPost:
//   { userId, username: profile.name, title, content, category }
// On success: close dialog, clear fields, refetch feed

// ── API SHAPE ──
// Post: { id, userId, username, title, content, category, repliesCount, createdAt }
// Reply: { id, postId, userId, username, content, createdAt }
// CommunityPost screen (/community/:id): shows full post + replies thread
//   GET /api/community/posts/:id + GET /api/community/posts/:id/replies
//   POST /api/community/posts/:id/replies to add a reply`,
  },
  {
    id: "cQ",
    title: "Code Q — Weight History Screen",
    desc: "Line chart (Recharts), full entry list, delete entry, total change stat, back to /progress",
    content: `// SOURCE: artifacts/web-app/src/pages/WeightHistory.tsx
// Accessed from Progress screen → "View Full History" link
// Back arrow → /progress in sticky header

// ── LINE CHART ──
// Library: Recharts (LineChart, ResponsiveContainer)
// Only shown if weightEntries.length > 0
// Data sorted oldest→newest for correct left-to-right trend
// chartData = entries.map(e => ({ date: format(e.date, "MMM d"), weight: e.weightLbs }))
// Line: teal (#06B6D4), strokeWidth 3, dots r=4
// XAxis: date labels, no axis line/tick line
// YAxis: domain auto (fits data), no axis line/tick line
// Tooltip: rounded card, teal text for weight value

// TOTAL CHANGE STAT (below chart, if 2+ entries):
//   diff = latest - oldest
//   Negative (loss): green TrendingDown icon
//   Positive (gain): orange TrendingUp icon
//   Zero: gray Minus icon
//   Shows: "X.X lbs"

// ── ENTRIES LIST ──
// Sorted newest→oldest
// Each row: weight bold + "lbs" + full date/time ("January 15, 2025 at 8:30 AM")
// Trash icon button → deleteWeightEntry(entry.id) → toast "Entry deleted"

// ── DATA FLOW ──
// weightEntries from AppContext — loaded from server on login (GET /api/users/:id/weight-entries)
// deleteWeightEntry: DELETE /api/users/:id/weight-entries/:entryId
// weightLbs comes from server as string — parseFloat() if doing math

// MOBILE NOTES:
//   Use Victory Native or react-native-chart-kit for the line chart
//   Or use a simple custom SVG path if those are too heavy
//   Long-press on entry row to delete (no hover state on mobile)`,
  },
  {
    id: "cR",
    title: "Code R — Custom Macros Screen",
    desc: "Manual protein/carbs/fat inputs, live calorie calc, generate meal plan at custom targets",
    content: `// SOURCE: artifacts/web-app/src/pages/CustomMacros.tsx
// Accessed from Nutrition screen (link on setup page or in rebuild panel)
// Back arrow → /nutrition in sticky header

// ── PURPOSE ──
// Lets advanced users set exact macro targets instead of using AI-calculated TDEE.
// These override the AI's calculated calorie/macro targets for meal generation.

// ── INPUTS (defaults) ──
// Protein: 150g
// Carbs:   200g
// Fat:     70g
// Meals Per Day: 3

// ── LIVE CALORIE CALC ──
// calories = (protein * 4) + (carbs * 4) + (fat * 9)
// Shown in large teal display card above the inputs, updates live as user types

// ── GENERATE ──
// handleGenerate():
//   POST /api/ai/nutrition via useGenerateNutrition with:
//   { userId, age, sex, weightLbs, heightFt, heightIn, bodyFatPercent,
//     goal, activityLevel, mealsPerDay,
//     customCalories: calories,
//     customProtein: parseInt(protein),
//     customCarbs: parseInt(carbs),
//     customFat: parseInt(fat) }
//   On success:
//     setNutritionPlan(plan)
//     setDailyMealPlan({ meals: plan.meals, totalCalories: plan.calories,
//       totalProtein: plan.protein, totalCarbs: plan.carbs, totalFat: plan.fat })
//     Navigate to /nutrition
//   This does NOT set calorieOverride — it's a fully manual plan with no override banner`,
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
    title: "Code I — Home Screen",
    desc: "Greeting, today's targets cards, goal progress tracker with % bar, quick actions grid, active workout banner",
    content: `// SOURCE: artifacts/web-app/src/pages/Home.tsx

// ── GREETING ──
// hour < 12  → "Good morning"
// hour < 18  → "Good afternoon"
// else       → "Good evening"
// Display: "{greeting}, {profile.name}"
// Logo in top-right corner

// ── TODAY'S TARGETS (2-column grid) ──
// Card 1: Nutrition
//   If dailyMealPlan exists:
//     Large number: calories  (use dailyMealPlan.calories ?? dailyMealPlan.totalCalories)
//     Sub: "{protein}g pro · {carbs}g carbs · {fat}g fat"
//     (support both .protein and .totalProtein field names)
//   If null: "Not set" + link "Setup Plan" → /nutrition

// Card 2: Training
//   If activeWorkout exists:
//     workout.name (truncated 1 line)
//     "{daysPerWeek} days/week"
//   If null: "Not set" + link "Generate" → /workouts

// ── GOAL PROGRESS TRACKER (only if weightEntries.length >= 1) ──
// Sort entries by date ASC
// startW = sorted[0].weightLbs      ← parse as number!
// currentW = sorted[last].weightLbs ← parse as number!
// change = currentW - startW
//
// isLoseFat  = goal === "lose_fat" || goal === "recomp"
// isBuild    = goal === "build_muscle"
// isPositive = isLoseFat ? change < 0 : isBuild ? change > 0 : Math.abs(change) < 2
// isNeutral  = goal === "maintain" || goal === "recomp"
//
// targetChange:
//   lose_fat:     startW * -0.10  (10% loss target)
//   build_muscle: startW *  0.05  (5% gain target)
//   else:         0               (no bar shown)
//
// progress % = Math.min(100, Math.max(0,
//   Math.round(Math.abs(change) / Math.abs(targetChange) * 100)))
//
// Progress bar color:
//   isPositive → accent green (#22C55E)
//   isNeutral  → primary teal (#06B6D4)
//   else       → rose (#F87171)
//
// Labels:
//   changeLabel = change === 0 ? "No change yet" : "+/-X.X lbs since start"
//   statusLabel = isPositive ? "On track" : isNeutral ? "Stable" : "Check in"
//
// Tapping the card → navigates to /progress

// ── QUICK ACTIONS (4-column grid) ──
// Supplements   → /supplements  (blue)
// Lab Analysis  → /labs         (purple)
// Cardio Plan   → /cardio       (rose)
// Community     → /community    (orange)
// Each: colored rounded square icon + label below

// ── ACTIVE WORKOUT BANNER (only if activeWorkout exists) ──
// Full-width teal card (bg-primary) with program name
// "View Workout" button → /workouts
// Large dumbbell icon watermark in background (opacity 10%)

// ── NAVIGATION (bottom tab bar via AppLayout) ──
// Tab order: Home, Nutrition, Workouts, Progress, More
// Home tab → /home
// More tab → /more (contains: Check-In, Labs, Profile, Supplements, Community, Cardio, Sign Out)

// ── DATA SOURCES (all from AppContext, loaded from server on login) ──
// profile          → user object from GET /api/auth/me
// activeWorkout    → user.activeWorkout (jsonb from DB)
// dailyMealPlan    → user.nutritionPlan (jsonb from DB)
// weightEntries    → from GET /api/users/:id/weight-entries
// IMPORTANT: weightLbs in entries comes back as STRING — always parseFloat() before math`,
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
      {status === "copied" ? "✓ All 14 Sections Copied — paste into Rork!" : status === "error" ? "Try again or use Ctrl+A, Ctrl+C below" : "Copy All 14 Sections at Once"}
    </button>
  );
}

export default function RorkReference() {
  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: "#F5F9F8", minHeight: "100vh", padding: "24px 16px" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: "#06B6D4", marginBottom: 4 }}>Advanced Vitality — Rork Reference</h1>
      <p style={{ fontSize: 13, color: "#555", marginBottom: 16 }}>
        23 sections total — sections 1–5 are specs, Code A–R are backend + every screen. Paste all into Rork before building.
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
