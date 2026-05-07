# Advanced Vitality — Complete Reference for Rork
# Paste this entire file as your first message

---

## SECTION 1: WHAT YOU ARE BUILDING

An AI-powered fitness and health mobile app called **Advanced Vitality** for HRT and GLP-1 patients.
The backend API is already live and deployed. You only build the mobile UI — all data comes from the API.

- App name: **Advanced Vitality**
- Access code for new patients: `advancedvitality123`
- Brand colors: background `#F5F9F8`, primary teal `#06B6D4`, accent green `#22C55E`
- Supplement partner: **NuEthix Formulations** (purchased at ScoobyHealth.com, discount code SCOOBY10 saves 10%)
- Protein shake used in meal plans: **NuEthix ISO Perfect Protein**

---

## SECTION 2: API BASE URL & AUTH

```
Base URL: https://YOUR-DEPLOYED-DOMAIN/api
All requests: Content-Type: application/json
Auth method: Cookie sessions (cookie name: av.sid, httpOnly)
```

On iOS/React Native, cookies are handled automatically by URLSession.
If using fetch in React Native, add `credentials: "include"` to every request.

---

## SECTION 3: DATABASE SCHEMA (source of truth for all data models)

```sql
-- Users table
CREATE TABLE users (
  id               TEXT PRIMARY KEY,           -- "user_1234567890_abc1234"
  username         TEXT UNIQUE,                -- lowercase, min 3 chars
  password_hash    TEXT,
  email            TEXT,
  name             TEXT NOT NULL,
  age              INTEGER NOT NULL,
  sex              TEXT NOT NULL,              -- "male" | "female"
  weight_lbs       NUMERIC NOT NULL,
  height_ft        INTEGER NOT NULL,
  height_in        INTEGER NOT NULL,
  body_fat_percent NUMERIC NOT NULL,
  goal             TEXT NOT NULL,             -- "lose_fat" | "build_muscle" | "maintain" | "recomp"
  activity_level   TEXT NOT NULL,             -- "sedentary" | "light" | "moderate" | "active" | "very_active"
  equipment        TEXT,                      -- "full_gym" | "home_gym" | "bodyweight"
  bio              TEXT,
  avatar_uri       TEXT,
  is_premium       BOOLEAN DEFAULT false,
  nutrition_plan   JSONB,
  cardio_plan      JSONB,
  active_workout   JSONB,
  supplements      JSONB,
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);

-- Weight entries table
CREATE TABLE weight_entries (
  id          SERIAL PRIMARY KEY,
  user_id     TEXT NOT NULL,
  date        TEXT NOT NULL,              -- "2026-05-05" (ISO date)
  weight_lbs  NUMERIC NOT NULL,
  notes       TEXT,
  created_at  TIMESTAMP DEFAULT NOW()
);
```

---

## SECTION 4: DATA MODEL SHAPES (JSON)

### User object (returned from login/register/me — never includes password_hash)
```json
{
  "id": "user_1234567890_abc1234",
  "username": "jtheo19",
  "name": "John",
  "age": 35,
  "sex": "male",
  "weightLbs": "185.0",
  "heightFt": 5,
  "heightIn": 11,
  "bodyFatPercent": "18.0",
  "goal": "lose_fat",
  "activityLevel": "moderate",
  "equipment": "full_gym",
  "bio": null,
  "avatarUri": null,
  "isPremium": true,
  "nutritionPlan": { ...see NutritionPlan below },
  "cardioPlan": { ...see CardioPlan below },
  "activeWorkout": { ...see WorkoutPlan below },
  "supplements": { ...see Supplements below },
  "createdAt": "2026-05-01T00:00:00.000Z",
  "updatedAt": "2026-05-05T00:00:00.000Z"
}
```

### NutritionPlan (stored in users.nutritionPlan)
```json
{
  "calories": 2040,
  "protein": 158,
  "carbs": 200,
  "fat": 70,
  "tdee": 2550,
  "deficit": -510,
  "calorieOverride": true,
  "meals": [
    {
      "name": "Breakfast",
      "time": "7:00 AM",
      "calories": 510,
      "protein": 42,
      "carbs": 48,
      "fat": 16,
      "isShake": false,
      "foods": [
        {
          "item": "Scrambled eggs",
          "portion": "3 large eggs (150g)",
          "calories": 220,
          "protein": 18,
          "carbs": 2,
          "fat": 16
        },
        {
          "item": "Whole grain toast",
          "portion": "2 slices (60g)",
          "calories": 160,
          "protein": 6,
          "carbs": 30,
          "fat": 2
        },
        {
          "item": "Non-fat Greek yogurt",
          "portion": "1 cup (240g)",
          "calories": 130,
          "protein": 18,
          "carbs": 9,
          "fat": 0
        }
      ],
      "microbiomeTip": "Greek yogurt feeds beneficial gut bacteria"
    }
  ],
  "notes": ["Drink 1 gallon of water daily", "Take supplements with breakfast"]
}
```
Note: `calorieOverride: true` means a check-in adjusted the calories — show an amber banner in the app.

### WorkoutPlan (stored in users.activeWorkout)
```json
{
  "name": "4-Day Upper/Lower Split",
  "description": "Designed for fat loss with muscle preservation",
  "daysPerWeek": 4,
  "durationWeeks": 8,
  "days": [
    {
      "day": "Day 1",
      "name": "Upper Body",
      "focus": "chest, shoulders, triceps",
      "exercises": [
        {
          "name": "Bench Press",
          "sets": 4,
          "reps": "8-10",
          "rest": "90s",
          "notes": "Keep elbows at 45 degrees"
        }
      ]
    }
  ],
  "tips": ["Progressive overload each week", "Log all lifts"]
}
```

### CardioPlan (stored in users.cardioPlan)
```json
{
  "weeklyPlan": [
    {
      "day": "Monday",
      "type": "HIIT Sprint Intervals",
      "duration": "25 minutes",
      "intensity": "90-100% max HR during work intervals",
      "description": "Treadmill: 30s all-out sprint, 90s walk recovery × 8 rounds",
      "caloriesBurned": 280
    }
  ],
  "stepGoal": 9000,
  "weeklyCardioMinutes": 150,
  "estimatedWeeklyCaloriesBurned": 900,
  "hiitProtocol": {
    "work": "30 seconds",
    "rest": "90 seconds",
    "rounds": 8,
    "exercises": ["Sprint", "Bike sprint", "Jump rope"]
  },
  "tips": ["Stay hydrated", "Do cardio after weights if same day"],
  "notes": "Mixed HIIT + LISS plan for maximum fat loss"
}
```

### Supplements
```json
{
  "supplements": [
    {
      "name": "Thyro-Boost by NuEthix",
      "dosage": "2 capsules/day",
      "timing": "Morning with food",
      "benefit": "Supports thyroid to prevent metabolic slowdown during fat loss. Critical for GLP-1 patients.",
      "priority": "essential",
      "brand": "NuEthix",
      "url": "https://www.scoobyhealth.com/products/thyro-boost"
    }
  ],
  "notes": ["Take fat-soluble supplements with your largest meal"],
  "disclaimer": "These are general recommendations. Always consult your healthcare provider."
}
```
Priority values: `"essential"` | `"recommended"` | `"optional"`

### WeightEntry
```json
{
  "id": 1,
  "userId": "user_1234567890_abc1234",
  "date": "2026-05-05",
  "weightLbs": "179.0",
  "notes": "Morning, before food",
  "createdAt": "2026-05-05T08:00:00.000Z"
}
```

---

## SECTION 5: ALL API ENDPOINTS

### AUTH ROUTES

#### POST /api/auth/validate-code
Validate the patient access code before allowing onboarding.
```
Request:  { "code": "advancedvitality123" }
200:      { "valid": true }
400:      { "error": "Invalid access code" }
```

#### POST /api/auth/register
Create a new patient account. Must be called after validate-code.
```
Request:
{
  "username": "jtheo19",
  "password": "mypassword",
  "profile": {
    "name": "John",
    "age": 35,
    "sex": "male",
    "weightLbs": 185,
    "heightFt": 5,
    "heightIn": 11,
    "bodyFatPercent": 18,
    "goal": "lose_fat",
    "activityLevel": "moderate",
    "equipment": "full_gym"
  }
}

200: { "user": { ...UserObject }, "weightEntries": [] }
400: { "error": "Username must be at least 3 characters" }
400: { "error": "Password must be at least 6 characters" }
400: { "error": "Username already taken" }
```
Sets session cookie `av.sid` on response. User is now logged in.

#### POST /api/auth/login
Log in a returning patient.
```
Request:  { "username": "jtheo19", "password": "mypassword" }
200:      { "user": { ...UserObject }, "weightEntries": [ ...WeightEntry ] }
401:      { "error": "Invalid username or password" }
```
Sets session cookie `av.sid` on response.

#### GET /api/auth/me
Check if the session cookie is still valid. Call this on every app launch.
```
200: { "user": { ...UserObject }, "weightEntries": [ ...WeightEntry ] }
401: { "error": "Not authenticated" }
```

#### POST /api/auth/logout
Log out and destroy the session.
```
200: { "ok": true }
```
Clears cookie. Navigate to Access screen after.

---

### USER ROUTES

#### PUT /api/users/:userId
Update any user fields. Also used to save generated plans back to the server.
```
Request (any subset of user fields):
  { "name": "John T", "weightLbs": 182 }
  { "nutritionPlan": { ...NutritionPlan } }
  { "activeWorkout": { ...WorkoutPlan } }
  { "cardioPlan": { ...CardioPlan } }
  { "supplements": { ...Supplements } }
  { "bio": "Love hiking" }
  { "avatarUri": "data:image/jpeg;base64,..." }

Note: passwordHash and username are always ignored even if sent.
200: { ...UserObject }
```

#### GET /api/users/:userId/weight-entries
Get all weight entries for a user.
```
200: [ ...WeightEntry ]  (sorted oldest → newest)
```

#### POST /api/users/:userId/weight-entries
Log a new weight.
```
Request: { "date": "2026-05-05", "weightLbs": 179.2, "notes": "Morning" }
200:     { ...WeightEntry }
```

#### DELETE /api/users/:userId/weight-entries/:entryId
Delete a weight log entry.
```
200: { "ok": true }
```

---

### AI ROUTES
All AI routes call OpenAI and may take 5–15 seconds. Show a loading indicator.
After receiving a plan, save it via `PUT /api/users/:userId`.

#### POST /api/ai/nutrition
Generate a full daily meal plan.
```
Request:
{
  "age": 35,
  "sex": "male",
  "weightLbs": 185,
  "heightFt": 5,
  "heightIn": 11,
  "bodyFatPercent": 18,
  "goal": "lose_fat",
  "activityLevel": "moderate",
  "mealsPerDay": 4,
  "dietStyle": "balanced",
  "includeShakes": true,
  "shakesPerDay": 1,
  "scoopsPerShake": "1.5",

  -- OPTIONAL (only send when rebuilding after a check-in adjustment):
  "customCalories": 1940,
  "customProtein": 158,
  "customCarbs": 180,
  "customFat": 65
}

200: { ...NutritionPlan }

mealsPerDay options: 3 | 4 | 5
dietStyle options: "balanced" | "low_carb" | "low_fat" | "ketogenic" | "plant_based"
goal options: "lose_fat" | "build_muscle" | "maintain" | "recomp"
activityLevel options: "sedentary" | "light" | "moderate" | "active" | "very_active"
scoopsPerShake options: "1" | "1.5" | "2"
```

#### POST /api/ai/nutrition/refresh-meals
Get a brand-new set of meals with different foods (same macros). For daily variety.
```
Request:
{
  "calories": 2040,
  "protein": 158,
  "carbs": 200,
  "fat": 70,
  "goal": "lose_fat",
  "age": 35,
  "sex": "male",
  "mealsPerDay": 4,
  "avoidFoods": ["chicken breast", "oatmeal"],
  "preferFoods": ["salmon", "sweet potato"]
}
200: {
  "meals": [ ...MealObject ],
  "totalCalories": 2040,
  "totalProtein": 158,
  "totalCarbs": 200,
  "totalFat": 70,
  "varietyNote": "Why today's variety benefits the gut microbiome"
}
```

#### POST /api/ai/nutrition/regenerate-meal
Regenerate a single meal (food swap).
```
Request:
{
  "mealName": "Lunch",
  "mealTime": "12:30 PM",
  "targetCalories": 540,
  "targetProtein": 45,
  "targetCarbs": 55,
  "targetFat": 18,
  "goal": "lose_fat",
  "preferredProtein": "salmon",
  "preferredCarbs": "rice",
  "preferredFats": "avocado",
  "preferredVegetables": ["broccoli", "spinach"],
  "preferredFruits": [],
  "preferredSpices": ["garlic", "lemon"],
  "removedItems": ["chicken breast"]
}
200: { ...MealObject }
```
All preference fields are optional. Send only what the user has chosen.

#### POST /api/ai/workout
Generate a workout program.
```
Request:
{
  "age": 35,
  "sex": "male",
  "weightLbs": 185,
  "bodyFatPercent": 18,
  "goal": "lose_fat",
  "activityLevel": "moderate",
  "daysPerWeek": 4,
  "equipment": "full_gym"
}
200: { ...WorkoutPlan }

equipment options: "full_gym" | "home_gym" | "bodyweight"
daysPerWeek: 3 | 4 | 5 | 6
```

#### POST /api/ai/cardio
Generate a cardio plan.
```
Request:
{
  "goal": "lose_fat",
  "sex": "male",
  "age": 35,
  "weightLbs": 185,
  "activityLevel": "moderate",
  "daysPerWeek": 3,
  "cardioType": "mixed"
}
200: { ...CardioPlan }

cardioType options:
  "steps"  — daily step goals and light movement only, no structured cardio
  "zone2"  — 60–70% max HR steady state, 40–60 min sessions
  "liss"   — low intensity steady state, incline walks/bike/elliptical
  "mixed"  — alternates HIIT (2x/week max) and LISS sessions
  "hiit"   — high intensity intervals, 2–3 days/week with recovery days
```

#### POST /api/ai/supplements
Get personalized NuEthix supplement recommendations.
```
Request:
{
  "goal": "lose_fat",
  "sex": "male",
  "age": 35,
  "bodyFatPercent": 18,
  "activityLevel": "moderate"
}
200: { ...Supplements }
```

#### POST /api/ai/analyze-labs  (Server-Sent Events / streaming)
Analyze lab results from text input. Uses SSE — listen for events.
```
Request:
{
  "labText": "Testosterone: 650 ng/dL (ref 300-1000)...",
  "labType": "hormone panel",
  "goal": "lose_fat",
  "age": 35,
  "sex": "male"
}

SSE events:
  data: {"type":"progress"}          -- keep-alive during processing
  data: {"type":"result","data":{    -- final result
    "markers": [
      {
        "name": "Testosterone",
        "value": "650",
        "unit": "ng/dL",
        "referenceRange": "300-1000 ng/dL",
        "status": "normal",
        "interpretation": "Within optimal range"
      }
    ],
    "summary": "Overall health summary",
    "recommendations": ["tip1", "tip2"],
    "urgentFlags": [],
    "disclaimer": "Not medical advice"
  }}
  data: {"type":"error","error":"..."} -- on failure

status options: "normal" | "low" | "high" | "critical_low" | "critical_high"
```

---

### WEEKLY CHECK-IN ROUTES

#### POST /api/check-in
Submit a weekly check-in. Returns an AI-generated coaching recommendation.
```
Request:
{
  "userId": "user_1234567890_abc1234",
  "goal": "lose_fat",

  -- Adherence scores (0–100)
  "mealAdherence": 90,
  "cardioAdherence": 85,
  "trainingAdherence": 90,
  "stepsAdherence": 80,

  -- Body changes
  "clothesFit": "looser",
  "lookLeaner": "yes",
  "waistTrend": "smaller",

  -- Wellbeing
  "hunger": "satisfied",
  "energy": "high",
  "sleepQuality": "good",
  "stress": "low",
  "digestion": "normal",
  "bloating": "none",
  "waterRetention": "none",
  "trainingPerformance": "improving",
  "symptomsReported": "none"
}

201:
{
  "action": "adjust_diet",
  "reason": "Weight trending up despite good adherence",
  "recommendation": "Reduce calories by 100 kcal/day",
  "calorieDelta": -100,
  "cardioSessionsDelta": 1,
  "coachReviewNeeded": false,
  "isActionable": true,
  "weightTrend": {
    "direction": "up",
    "avgWeeklyChange": 0.4,
    "dataPoints": 4
  },
  "checkInId": 42,
  "date": "2026-05-05"
}

clothesFit options:  "much_looser" | "looser" | "same" | "tighter" | "much_tighter"
lookLeaner options:  "yes" | "no" | "unsure"
waistTrend options:  "smaller" | "same" | "larger"
hunger options:      "satisfied" | "slightly_hungry" | "very_hungry"
energy options:      "high" | "moderate" | "low" | "very_low"
sleepQuality:        "great" | "good" | "poor" | "terrible"
stress options:      "low" | "moderate" | "high" | "very_high"
digestion options:   "normal" | "sluggish" | "bloated" | "issues"
bloating options:    "none" | "mild" | "moderate" | "severe"
waterRetention:      "none" | "mild" | "moderate" | "significant"
trainingPerformance: "improving" | "maintaining" | "declining"
symptomsReported:    "none" | "fatigue" | "soreness" | "mood_changes" | "other"

action values:
  "hold"              — no change needed yet, keep going
  "adjust_diet"       — reduce/increase calories
  "adjust_cardio"     — add/reduce cardio sessions
  "adjust_diet_or_cardio" — patient can choose either
  "adherence_focus"   — not enough adherence data to make a call
  "coach_review"      — unusual signals, flag for manual review

IMPORTANT: Only show Approve/Reject buttons when action is NOT "hold" or "adherence_focus"
IMPORTANT: Adherence must average >= 85% to trigger diet/cardio adjustments
```

#### POST /api/check-in/apply-adjustment
Apply an approved check-in recommendation to the user's plan.
```
For nutrition adjustment:
Request:
{
  "adjustmentType": "nutrition",
  "userId": "user_1234567890_abc1234",
  "currentCalories": 2040,
  "calorieDelta": -100,
  "currentProtein": 158,
  "currentCarbs": 200,
  "currentFat": 70
}
200: { "calories": 1940, "protein": 158, "carbs": 185, "fat": 68 }
Note: Server saves this to the DB automatically. Also set calorieOverride=true in nutrition plan.

For cardio adjustment:
Request:
{
  "adjustmentType": "cardio",
  "userId": "user_1234567890_abc1234",
  "currentSessionsPerWeek": 3,
  "cardioSessionsDelta": 1,
  "cardioType": "mixed",
  "goal": "lose_fat",
  "sex": "male",
  "age": 35,
  "weightLbs": 185,
  "activityLevel": "moderate"
}
200: { ...new CardioPlan with updated daysPerWeek }
Note: Server saves this to the DB automatically.
```

#### GET /api/check-in/history?userId=:userId
Get the last 12 check-ins for a user.
```
200: [
  {
    "id": 42,
    "userId": "user_1234567890_abc1234",
    "date": "2026-05-05",
    "mealAdherence": "90",
    "cardioAdherence": "85",
    "trainingAdherence": "90",
    "stepsAdherence": "80",
    "action": "adjust_diet",
    "reason": "Weight trending up",
    "recommendation": "Reduce by 100 kcal",
    "coachReviewNeeded": false,
    "createdAt": "2026-05-05T10:00:00.000Z"
  }
]
```

---

## SECTION 6: SUPPLEMENT PRODUCT CATALOG

All supplements are from NuEthix, purchased at ScoobyHealth.com. Discount code SCOOBY10 saves 10%.

| # | Product | URL | Use Case |
|---|---------|-----|----------|
| 1 | Thyro-Boost | https://www.scoobyhealth.com/products/thyro-boost | Fat loss, GLP-1 patients — ESSENTIAL |
| 2 | Liposomal L-Carnitine | https://www.scoobyhealth.com/products/liposomal-l-carnitine | Fat burning — ESSENTIAL for fat loss |
| 3 | Nu-Creatine | https://www.scoobyhealth.com/products/nu-creatine | Muscle building — ESSENTIAL |
| 4 | Nu-D3 + K2 | https://www.scoobyhealth.com/products/nu-d3-k2-and-reishi | All patients, foundational |
| 5 | Nu-Glutamine | https://www.scoobyhealth.com/products/nu-glutamine | Recovery, gut health |
| 6 | GDA-MAX Pro | https://www.scoobyhealth.com/products/gda-max-pro | Blood sugar, insulin sensitivity |
| 7 | Ashwagandha KSM-66 | https://www.scoobyhealth.com/products/ashwaganda-ksm-66 | Cortisol, stress |
| 8 | Herbal Adrena+ | https://www.scoobyhealth.com/products/herbal-adrena | Adrenal support |
| 9 | Prosorb+ Magnesium | https://www.scoobyhealth.com/products/prosorb-magnesium-flavored | Sleep, recovery |
| 10 | Fatty Acids Pro | https://www.scoobyhealth.com/products/fatty-acids-pro | Omega-3, inflammation |
| 11 | Medipure DS | https://www.scoobyhealth.com/products/medipure | Liver, digestion |
| 12 | DHEA Capsules | https://www.scoobyhealth.com/products/dhea-capsules | HRT patients 35+, hormones |
| 13 | Estro-Cort | https://www.scoobyhealth.com/products/estro-cort | Female HRT, estrogen balance |
| 14 | Nu-Woman | https://www.scoobyhealth.com/products/nu-woman | Perimenopause, menopause |
| 15 | Cort-Eaze | https://www.scoobyhealth.com/products/cort-eaze | Cortisol, mood |
| 16 | Bloat-Eaze Pro | https://www.scoobyhealth.com/products/bloat-eaze-pro | Gut lining, bloating |
| 17 | Nu-Multi | https://www.scoobyhealth.com/products/nu-multi | Multivitamin |
| 18 | Flora-Protect | https://www.scoobyhealth.com/products/flora-protect | Probiotic, gut microbiome |
| 19 | NU-LYTES | https://www.scoobyhealth.com/products/essential-energy-bcaa-eaa-keto-salts-copy | Electrolytes, hydration |

---

## SECTION 7: SESSION MANAGEMENT LOGIC

```
On app launch:
  → GET /api/auth/me
  → 200: User logged in → load user + weightEntries → go to Home screen
  → 401: Not logged in → go to Access screen

After login or register:
  → Response contains { user, weightEntries }
  → Store user in app state
  → plans (nutritionPlan, activeWorkout, cardioPlan, supplements) are inside user object
  → Go to Home screen (or Onboarding for new patients)

Generating a plan:
  → POST /api/ai/nutrition (or workout, cardio, supplements)
  → Receive plan object
  → PUT /api/users/:userId with { nutritionPlan: plan } to save it
  → Update local state

Check-in approved adjustment:
  → POST /api/check-in/apply-adjustment
  → Server saves new macros/plan to DB automatically
  → Locally update user.nutritionPlan or user.cardioPlan with the returned data
  → Set calorieOverride: true on nutritionPlan if nutrition adjustment
  → Navigate to Nutrition screen, show amber banner

Logout:
  → POST /api/auth/logout
  → Clear all local state
  → Navigate to Access screen
```

---

## SECTION 8: APP SCREENS

### Screen 1: Access (launch screen, unauthenticated)
Two tabs:

**New Patient tab:**
- Single text field: "Enter access code"
- Button: "Continue"
- On submit: `POST /api/auth/validate-code` with `{ code: input }`
- On success: navigate to Onboarding screen
- On error: show error message

**Returning Patient tab:**
- Text field: Username
- Secure text field: Password
- Button: "Sign In"
- On submit: `POST /api/auth/login`
- On success: store session, navigate to Home
- On error: show "Invalid username or password"

---

### Screen 2: Onboarding (6 steps, new patients only)

**Step 1 — Your Name**
- Full name text field

**Step 2 — Body Stats**
- Weight in lbs (number input)
- Height: ft + in (two number inputs)
- Body fat % (number input, optional)

**Step 3 — Your Goal**
- Picker with options:
  - "Lose Fat" (value: `lose_fat`)
  - "Build Muscle" (value: `build_muscle`)
  - "Maintain" (value: `maintain`)
  - "Body Recomposition" (value: `recomp`)

**Step 4 — Activity Level**
- Picker with options:
  - "Sedentary — desk job, little movement" (value: `sedentary`)
  - "Lightly Active — light exercise 1–2x/week" (value: `light`)
  - "Moderately Active — exercise 3–4x/week" (value: `moderate`)
  - "Active — hard exercise 5–6x/week" (value: `active`)
  - "Very Active — physical job or 2x/day training" (value: `very_active`)

**Step 5 — Equipment**
- Picker with options:
  - "Full Gym" (value: `full_gym`)
  - "Home Gym" (value: `home_gym`)
  - "Bodyweight Only" (value: `bodyweight`)

**Step 6 — Create Account**
- Username field (min 3 chars, lowercase suggestion)
- Password field (min 6 chars, secure)
- Confirm password field
- Button: "Create My Account"
- On submit: `POST /api/auth/register` with all collected data
- On success: store session, navigate to Home

---

### Screen 3: Home (main dashboard)
- Header: "Good morning, [name]" with avatar
- Today's calorie target card: shows nutritionPlan.calories / goal
- Goal card: current weight vs goal, trend direction
- Quick-action cards (tappable, navigate to each screen):
  - Nutrition → Nutrition screen
  - Workouts → Workouts screen
  - Cardio → Cardio screen
  - Progress → Progress screen
  - Check-In → Check-In screen
  - Supplements → Supplements screen
  - Lab Analyzer → Lab Analyzer screen

---

### Screen 4: Nutrition
**If no nutrition plan exists:**
- "Generate Your Nutrition Plan" setup card
- Inputs: meals per day (3/4/5), diet style picker, include shakes toggle, scoops per shake (1/1.5/2)
- Button: "Generate Plan" → `POST /api/ai/nutrition` → save via `PUT /api/users/:id`

**If calorieOverride is true on nutrition plan:**
- Amber banner at top: "Check-In Adjustment Active — your target is [calories] kcal"
- "Rebuild at [calories] kcal" button → generates new plan with customCalories override
- "Reset to original calories" link → removes calorieOverride, recalculates from TDEE

**Meal plan view:**
- Daily macro summary (calories, protein, carbs, fat) as progress bars
- List of meals: name, time, calories
- Tap meal to expand food list with per-item macros
- Each food item: name, portion, calories
- "Swap this food" → opens food preferences sheet → calls `/api/ai/nutrition/regenerate-meal`
- Gear icon in header → opens "Rebuild Plan Settings" panel (meals/day, diet style, shakes) → Rebuild button
- "Refresh All Meals" button → calls `/api/ai/nutrition/refresh-meals` for daily variety

---

### Screen 5: Workouts
**If no workout plan exists:**
- "Generate Workout Plan" setup card
- Inputs: days per week (3–6), equipment picker
- Button: "Generate Plan" → `POST /api/ai/workout` → save via `PUT /api/users/:id`

**Plan view:**
- Program name and description
- Program stats: days/week, duration in weeks
- List of workout days: day label, workout name, focus muscles
- Tap a day → exercise list:
  - Exercise name, sets × reps, rest period, form note
- "Regenerate Program" button to get a fresh plan

---

### Screen 6: Cardio
**If no cardio plan exists:**
- "Generate Cardio Plan" setup card
- Inputs: days per week, cardio type picker (Steps/Zone 2/LISS/Mixed HIIT+LISS/HIIT)
- Button: "Generate Plan" → `POST /api/ai/cardio` → save via `PUT /api/users/:id`

**Plan view:**
- Daily step goal badge
- Weekly schedule: each session card shows day, type, duration, intensity, description, calories burned
- HIIT protocol card (if hiitProtocol is not null): work/rest/rounds/exercises
- Weekly stats: total minutes, estimated calories burned
- Tips section
- "Regenerate Plan" button

---

### Screen 7: Progress
- Line chart of all weight entries (x=date, y=weight in lbs)
- "Log Weight" button → bottom sheet with date picker + weight input + notes
  - `POST /api/users/:userId/weight-entries`
- Weight entry list below chart: date, weight, delete button
  - `DELETE /api/users/:userId/weight-entries/:entryId`
- Progress photos grid: store locally on device
  - Camera/library picker to add photos
  - Long-press to delete
  - "AI Compare" button (only active if 2+ photos at least 3 weeks apart) → `POST /api/ai/compare-photos`

---

### Screen 8: Supplements
**If no supplement plan exists:**
- "Get My Supplement Plan" button → `POST /api/ai/supplements`
- After generating: save via `PUT /api/users/:userId` with `{ supplements: result }`

**Plan view:**
- Priority sections: Essential first, then Recommended, then Optional
- Each supplement card:
  - Name, brand (NuEthix), dosage, timing, benefit text
  - Priority badge (color coded: essential=teal, recommended=green, optional=gray)
  - "Buy on ScoobyHealth.com" button → opens the URL from the supplement object
- Discount code banner: "Use code SCOOBY10 for 10% off at ScoobyHealth.com"
- Disclaimer text at bottom
- "Regenerate" button for a fresh plan

---

### Screen 9: Weekly Check-In
**Step 1 — Adherence (4 sliders, 0–100%)**
- "How well did you follow your Meal Plan?" slider
- "How well did you complete your Cardio?" slider
- "How consistent was your Weight Training?" slider
- "How well did you hit your Step Goal?" slider
- Each slider shows the numeric % value
- Note under sliders: "Adjustments require 85%+ average adherence"

**Step 2 — Body Changes (pickers)**
Group 1 — Visual changes:
- Clothes fit: Much Looser / Looser / Same / Tighter / Much Tighter
- Looking leaner: Yes / No / Unsure
- Waist trend: Smaller / Same / Larger

Group 2 — How you feel:
- Hunger levels: Satisfied / Slightly Hungry / Very Hungry
- Energy: High / Moderate / Low / Very Low
- Sleep quality: Great / Good / Poor / Terrible
- Stress: Low / Moderate / High / Very High
- Digestion: Normal / Sluggish / Bloated / Issues
- Bloating: None / Mild / Moderate / Severe
- Water retention: None / Mild / Moderate / Significant
- Training performance: Improving / Maintaining / Declining
- Symptoms: None / Fatigue / Soreness / Mood Changes / Other

**Step 3 — Results**
- Submit → `POST /api/check-in`
- Show weight trend (direction + avg weekly change)
- Show coaching action card:
  - Title: the `action` value, formatted nicely
  - Reason text
  - Recommendation text
  - If action is "adjust_diet" or "adjust_cardio" or "adjust_diet_or_cardio":
    - Green "Approve" button → `POST /api/check-in/apply-adjustment`
    - Red "Reject" button → dismiss
    - After approve: navigate to Nutrition or Cardio screen
  - If action is "hold" or "adherence_focus":
    - Show info card only, no approve/reject
    - "Start New Check-In" button hidden once done

---

### Screen 10: Lab Analyzer
- Text area: paste lab report text
- Dropdown: lab type (hormone panel, metabolic panel, lipid panel, CBC, thyroid panel, other)
- Button: "Analyze Labs"
- Sends SSE request to `/api/ai/analyze-labs`
- While streaming: show progress spinner with "Analyzing your labs..."
- On result:
  - Summary paragraph
  - Lab markers list: name, value + unit, reference range, status badge (color by status), interpretation
  - Status colors: normal=green, low=yellow, high=orange, critical_low=red, critical_high=red
  - Urgent flags section (if any)
  - Recommendations list
  - Disclaimer text at bottom
- "Clear" button to start over

---

### Screen 11: More / Settings
- User avatar (tap to change from camera/library)
- User name + "@username" below
- Profile stats: age, weight, height, goal, activity level, equipment
- "Edit Profile" → form to update name, bio, body stats → `PUT /api/users/:userId`
- Check-In History section → calls `GET /api/check-in/history?userId=...`
  - Shows last 12 check-ins: date, action taken, recommendation
- "Sign Out" button → `POST /api/auth/logout` → navigate to Access screen

---

## SECTION 9: USER FLOW DIAGRAM

```
App Launch
    │
    ▼
GET /api/auth/me
    │
    ├─ 200 ──────────────────────────────────────► Home Screen
    │
    └─ 401 ──► Access Screen
                    │
                    ├─ New Patient tab
                    │       │
                    │       ▼
                    │   Enter access code
                    │       │
                    │       ▼
                    │   POST /api/auth/validate-code
                    │       │ (success)
                    │       ▼
                    │   Step 1: Name
                    │       │
                    │       ▼
                    │   Step 2: Body Stats
                    │       │
                    │       ▼
                    │   Step 3: Goal
                    │       │
                    │       ▼
                    │   Step 4: Activity Level
                    │       │
                    │       ▼
                    │   Step 5: Equipment
                    │       │
                    │       ▼
                    │   Step 6: Create Account
                    │       │
                    │       ▼
                    │   POST /api/auth/register
                    │       │ (success, session set)
                    │       ▼
                    │   Home Screen
                    │
                    └─ Returning Patient tab
                            │
                            ▼
                        Username + Password
                            │
                            ▼
                        POST /api/auth/login
                            │ (success, session set)
                            ▼
                        Home Screen
```

---

## SECTION 10: IMPORTANT NOTES FOR RORK

1. **Every request needs `credentials: "include"`** (or equivalent) so cookies are sent automatically.

2. **Plans live on the server** — always read `user.nutritionPlan`, `user.activeWorkout`, `user.cardioPlan`, `user.supplements` from the login/me response. Cache locally but always refresh on launch.

3. **After generating any AI plan**, always save it back: `PUT /api/users/:userId` with the plan as a field.

4. **After a check-in apply-adjustment** for nutrition, set `calorieOverride: true` on the local `nutritionPlan` so the amber banner shows on the Nutrition screen.

5. **AI endpoints take 5–15 seconds** — always show a loading spinner with a friendly message while waiting.

6. **Progress photos** are stored on the device only (not uploaded to the server). The `POST /api/ai/compare-photos` endpoint reads from the server's progress_photos table — this feature requires photos to be uploaded; build it as a local-only gallery unless you want to add upload support.

7. **The `/api/ai/analyze-labs` endpoint uses Server-Sent Events (SSE)** — use an EventSource or SSE client library, not a regular fetch, to receive the streaming response.

8. **Username is always stored lowercase** — normalize to lowercase before sending register/login requests.

9. **weightLbs is returned as a string from the API** (numeric type in Postgres) — parse with `parseFloat()` before doing math.
