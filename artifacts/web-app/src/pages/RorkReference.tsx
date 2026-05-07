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
    title: "Code K — Progress Screen",
    desc: "Log weight form, photo upload with DB persistence, collapsible guide, 2-col grid, delete, AI Ready badge, 21-day eligibility check",
    content: `// SOURCE: artifacts/web-app/src/pages/Progress.tsx
// SOURCE (data layer): artifacts/web-app/src/context/AppContext.tsx

// ══════════════════════════════════════════════════════
// WEIGHT LOG CARD
// ══════════════════════════════════════════════════════
// CardHeader row:
//   Left: Scale icon + "Log Weight"
//   Right: latest weight shown as large teal number + "lbs" (only if weightEntries.length > 0)
//
// Form: number input (step=0.1, placeholder "Weight in lbs") + "Log" button (h-12)
// handleLogWeight:
//   Calls addWeightEntry({ date: new Date().toISOString(), weightLbs: Number(weight) })
//   AppContext.addWeightEntry → POST /api/users/:id/weight-entries { date, weightLbs }
//   Server returns saved entry with DB-generated id
//   Prepends to weightEntries array, re-sorts newest first
//
// "View Full History →" link (bottom-right, only if entries exist) → /weight-history

// ══════════════════════════════════════════════════════
// PHOTOS SECTION
// ══════════════════════════════════════════════════════
// Section header row:
//   Left: Camera icon + "Photos" title
//         "AI Ready" teal badge (✦ Sparkles icon) — shown only if hasEligiblePair === true
//   Right: "＋ Add Photo" teal link → triggers hidden file input
//
// handlePhotoUpload(e):
//   Reads file as base64 DataURL via FileReader
//   Calls addProgressPhoto({
//     date: new Date().toISOString(),
//     dataUrl: base64String,           ← this becomes photoUri in DB
//     weightLbs: weightEntries[0]?.weightLbs  ← attaches most recent weight
//   })
//   AppContext.addProgressPhoto:
//     POST /api/progress/photos { userId, date, photoUri: imageData, weightLbs, notes }
//     Server saves to progressPhotosTable, returns saved record
//     Re-attaches dataUrl alias: { ...saved, dataUrl: saved.photoUri }
//     Sorts array newest first, saves to localStorage @av/progressPhotos
//     FALLBACK if server fails: saves to localStorage only
//
// deleteProgressPhoto(id):
//   Optimistic remove from state + localStorage immediately
//   DELETE /api/progress/photos/:id in background
//
// On login/session restore:
//   GET /api/progress/photos?userId=:id → fetches all photos from DB
//   Maps photoUri → dataUrl for display compatibility
//   Sorted newest first

// ══════════════════════════════════════════════════════
// AI ELIGIBILITY CHECK (hasEligiblePair)
// ══════════════════════════════════════════════════════
// Condition: progressPhotos.length >= 2
//   AND newest photo date vs at least one other photo >= 21 days apart
// Algorithm:
//   Sort photos newest first
//   Take newest[0].date, subtract 21 days → cutoff
//   If any photo.date <= cutoff → eligible
// If eligible:
//   Show "AI Ready" teal pill badge in section header
//   Show info card: "Your photos are far enough apart for an AI comparison
//                    — run it from the Check-In page."
//   (Photo comparison intentionally lives in Check-In, not here)

// ══════════════════════════════════════════════════════
// PHOTO GUIDE CARD (collapsible)
// ══════════════════════════════════════════════════════
// Teal-bordered card (border-primary/20 bg-primary/5)
// Default open: progressPhotos.length === 0  (first-time user)
// Toggle: chevron up/down in card header
// Header: info icon + "How to take photos for AI analysis"
//
// 6 rules (each has icon + title + detail text):
//   1. Morning only        — post-bathroom, before food/water
//   2. Same exact spot     — blank wall, mark feet with tape
//   3. Even lighting no flash — natural light from front, no shadows
//   4. Same clothing       — men: shorts; women: sports bra + shorts
//   5. Three angles        — front, right side, back; relaxed posture
//   6. Every 4 weeks       — AI compares photos 3+ weeks apart
//
// Amber warning box: "Why this matters — different angle/shadow can make fat loss look like gain"

// ══════════════════════════════════════════════════════
// PHOTO GRID
// ══════════════════════════════════════════════════════
// 2-column grid, each cell aspect-ratio 3:4
// Each photo card:
//   <img src={photo.dataUrl} object-cover fill />
//   Bottom overlay (gradient black/80→transparent):
//     Date: new Date(photo.date).toLocaleDateString()
//     Weight: "{photo.weightLbs} lbs" (shown if not null)
//   Delete button (top-right, 32×32 circle, black/50 bg):
//     Web: visible on hover (opacity-0 → group-hover:opacity-100)
//     Mobile: always visible OR trigger on long-press
//     → deleteProgressPhoto(photo.id)
//
// EMPTY STATE (no photos):
//   Dashed teal border card
//   Camera icon (large, faded teal) + "No photos yet"
//   "Read the guide above, then take your first set of three angles — front, side, back."
//   "Upload First Photo" primary button → triggers file input

// ══════════════════════════════════════════════════════
// MOBILE IMPLEMENTATION NOTES
// ══════════════════════════════════════════════════════
// Use expo-image-picker (launchImageLibraryAsync or launchCameraAsync)
//   mediaTypes: "Images", allowsEditing: true, base64: true, quality: 0.7
// Send base64 to POST /api/progress/photos as photoUri
// Display grid: FlatList numColumns={2} with aspectRatio: 3/4
// Long-press on photo → confirm delete alert → deleteProgressPhoto
// Weight input: numeric keyboard (keyboardType="numeric")`,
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
