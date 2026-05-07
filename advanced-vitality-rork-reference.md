# Advanced Vitality — Complete Reference for Rork / Swift

## 1. WHAT YOU ARE BUILDING

An AI-powered fitness and health app called **Advanced Vitality** targeting HRT and GLP-1 patients. The backend API is already live — you only need to build the mobile UI. All data comes from the deployed API.

**Access code for new patients:** `advancedvitality123`

---

## 2. BRANDING

- App name: **Advanced Vitality**
- Background color: `#F5F9F8`
- Primary (teal): `#06B6D4`
- Accent (green): `#22C55E`
- Supplement partner: **NuEthix Formulations**
- Protein shake product: NuEthix ISO Perfect Protein

---

## 3. BACKEND API BASE URL

```
https://YOUR-DEPLOYED-URL.replit.app
```

All requests/responses are JSON (`Content-Type: application/json`).
The API uses **cookie-based sessions** (cookie name: `av.sid`).

### Cookie Auth in React Native
URLSession on iOS handles cookies automatically. For React Native, use `react-native-cookies` or manually extract the `Set-Cookie` header after login and send it as a `Cookie` header on every subsequent request.

---

## 4. DATABASE SCHEMA (source of truth for data models)

```
users table:
  id               text PRIMARY KEY          -- e.g. "user_1234567890_abc1234"
  username         text UNIQUE               -- lowercase, min 3 chars
  password_hash    text
  name             text
  age              integer
  sex              text                      -- "male" | "female"
  weight_lbs       numeric
  height_ft        integer
  height_in        integer
  body_fat_percent numeric
  goal             text                      -- "lose_fat" | "build_muscle" | "maintain" | "recomp"
  activity_level   text                      -- "sedentary" | "lightly_active" | "moderately_active" | "very_active" | "extremely_active"
  equipment        text                      -- "full_gym" | "home_gym" | "bodyweight"
  bio              text
  avatar_uri       text
  is_premium       boolean DEFAULT false
  nutrition_plan   jsonb                     -- see NutritionPlan shape below
  cardio_plan      jsonb                     -- see CardioPlan shape below
  active_workout   jsonb                     -- see WorkoutPlan shape below
  supplements      jsonb
  created_at       timestamp
  updated_at       timestamp

weight_entries table:
  id               serial PRIMARY KEY
  user_id          text
  date             text                      -- ISO date string e.g. "2026-05-05"
  weight_lbs       numeric
  notes            text
  created_at       timestamp
```

---

## 5. DATA MODEL SHAPES

### NutritionPlan (stored in users.nutrition_plan)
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
      "calories": 500,
      "protein": 40,
      "carbs": 50,
      "fat": 15,
      "isShake": false,
      "foods": [
        {
          "item": "Scrambled eggs",
          "portion": "3 large eggs (150g)",
          "calories": 220,
          "protein": 18,
          "carbs": 2,
          "fat": 16
        }
      ],
      "microbiomeTip": "Optional tip about gut health"
    }
  ],
  "notes": ["Plan note 1", "Plan note 2"]
}
```

### WorkoutPlan (stored in users.active_workout)
```json
{
  "name": "Program Name",
  "description": "Brief description",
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
  "tips": ["tip1", "tip2"]
}
```

### CardioPlan (stored in users.cardio_plan)
```json
{
  "type": "mixed",
  "daysPerWeek": 3,
  "weeklyPlan": [
    {
      "day": "Monday",
      "sessionType": "HIIT",
      "duration": "25 min",
      "intensity": "High",
      "description": "10 min warm-up, 15 min intervals"
    }
  ],
  "weeklyCaloriesBurned": 900,
  "notes": "Rest at least 1 day between HIIT sessions"
}
```

### WeightEntry
```json
{
  "id": 1,
  "userId": "user_123_abc",
  "date": "2026-05-05",
  "weightLbs": "179.0",
  "notes": null,
  "createdAt": "2026-05-05T08:00:00.000Z"
}
```

---

## 6. ALL API ENDPOINTS

### AUTH

#### Validate access code (new patient step 1)
```
POST /api/auth/validate-code
Body:  { "code": "advancedvitality123" }
200:   { "valid": true }
400:   { "error": "Invalid access code" }
```

#### Register (new patient final step)
```
POST /api/auth/register
Body: {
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
    "activityLevel": "moderately_active",
    "equipment": "full_gym"
  }
}
200: { "user": { ...UserObject }, "weightEntries": [] }
400: { "error": "Username already taken" }
400: { "error": "Username must be at least 3 characters" }
400: { "error": "Password must be at least 6 characters" }
```

#### Login (returning patient)
```
POST /api/auth/login
Body: { "username": "jtheo19", "password": "mypassword" }
200:  { "user": { ...UserObject }, "weightEntries": [ ...WeightEntry ] }
401:  { "error": "Invalid username or password" }
```
Sets session cookie `av.sid` on response.

#### Check session (on app launch)
```
GET /api/auth/me
200: { "user": { ...UserObject }, "weightEntries": [ ...WeightEntry ] }
401: { "error": "Not authenticated" }
```

#### Logout
```
POST /api/auth/logout
200: { "ok": true }
```
Clears the session cookie.

### USER PROFILE

#### Update profile / save plans
```
PUT /api/users/:userId
Body: any subset of user fields, e.g.:
  { "nutritionPlan": { ...NutritionPlan } }
  { "activeWorkout": { ...WorkoutPlan } }
  { "cardioPlan": { ...CardioPlan } }
  { "name": "John", "weightLbs": 182 }
Note: passwordHash and username are ignored even if sent.
200: { ...UserObject (without passwordHash) }
```

### WEIGHT ENTRIES

#### Get all entries
```
GET /api/users/:userId/weight-entries
200: [ ...WeightEntry ]
```

#### Log a new weight
```
POST /api/users/:userId/weight-entries
Body: { "date": "2026-05-05", "weightLbs": 179.2, "notes": "Morning" }
200:  { ...WeightEntry }
```

#### Delete an entry
```
DELETE /api/users/:userId/weight-entries/:entryId
200: { "ok": true }
```

### AI PLAN GENERATION

All AI routes return the generated plan object directly. Save it to the user via `PUT /api/users/:userId`.

#### Generate nutrition plan
```
POST /api/ai/nutrition
Body: {
  "userId": "user_123_abc",
  "age": 35,
  "sex": "male",
  "weightLbs": 185,
  "heightFt": 5,
  "heightIn": 11,
  "bodyFatPercent": 18,
  "goal": "lose_fat",
  "activityLevel": "moderately_active",
  "mealsPerDay": 4,
  "dietStyle": "balanced",
  "includeShakes": true,
  "shakesPerDay": 1,
  "scoopsPerShake": "1.5",

  -- OPTIONAL: override macros (from weekly check-in adjustment)
  "customCalories": 1940,
  "customProtein": 158,
  "customCarbs": 180,
  "customFat": 65
}
200: { ...NutritionPlan }

dietStyle options: "balanced" | "low_carb" | "low_fat" | "ketogenic" | "plant_based" | "high_protein" | "mediterranean"
goal options: "lose_fat" | "build_muscle" | "maintain" | "recomp"
activityLevel options: "sedentary" | "lightly_active" | "moderately_active" | "very_active" | "extremely_active"
```

#### Generate workout plan
```
POST /api/ai/workout
Body: {
  "age": 35,
  "sex": "male",
  "weightLbs": 185,
  "bodyFatPercent": 18,
  "goal": "lose_fat",
  "activityLevel": "moderately_active",
  "daysPerWeek": 4,
  "equipment": "full_gym"
}
200: { ...WorkoutPlan }
```

#### Generate cardio plan
```
POST /api/ai/cardio
Body: {
  "age": 35,
  "sex": "male",
  "weightLbs": 185,
  "goal": "lose_fat",
  "activityLevel": "moderately_active",
  "daysPerWeek": 3,
  "cardioType": "mixed"
}
cardioType options: "steps" | "zone2" | "liss" | "mixed"
200: { ...CardioPlan }
```

#### Generate supplement recommendations
```
POST /api/ai/supplements
Body: {
  "userId": "user_123_abc",
  "goal": "lose_fat",
  "sex": "male",
  "age": 35,
  "weightLbs": 185
}
200: { "supplements": [ { "name": "...", "brand": "NuEthix", "dose": "...", "timing": "...", "reason": "...", "priority": "essential" } ] }
```

### WEEKLY CHECK-IN

#### Submit check-in (get AI recommendation)
```
POST /api/check-in
Body: {
  "userId": "user_123_abc",
  "goal": "lose_fat",
  "mealAdherence": 90,
  "cardioAdherence": 85,
  "trainingAdherence": 90,
  "stepsAdherence": 80,
  "clothesFit": "looser",
  "lookLeaner": "yes",
  "waistTrend": "smaller",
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
clothesFit: "much_looser" | "looser" | "same" | "tighter" | "much_tighter"
lookLeaner: "yes" | "no" | "unsure"
waistTrend: "smaller" | "same" | "larger"
hunger: "satisfied" | "slightly_hungry" | "very_hungry"
energy: "high" | "moderate" | "low" | "very_low"
sleepQuality: "great" | "good" | "poor" | "terrible"

201: {
  "action": "adjust_diet",
  "reason": "Weight trending up for 2+ weeks despite good adherence",
  "recommendation": "Reduce calories by 100 kcal/day",
  "calorieDelta": -100,
  "cardioSessionsDelta": 1,
  "coachReviewNeeded": false,
  "isActionable": true,
  "weightTrend": { "direction": "up", "avgWeeklyChange": 0.4, "dataPoints": 4 },
  "checkInId": 42,
  "date": "2026-05-05"
}
action values: "hold" | "adjust_diet" | "adjust_cardio" | "adjust_diet_or_cardio" | "adherence_focus" | "coach_review"
NOTE: action is only actionable (shows approve/reject UI) when action is NOT "hold" or "adherence_focus"
NOTE: adherence must be >= 85% average to trigger diet/cardio adjustments
```

#### Apply an approved adjustment
```
POST /api/check-in/apply-adjustment

For nutrition adjustment:
Body: {
  "adjustmentType": "nutrition",
  "userId": "user_123_abc",
  "currentCalories": 2040,
  "calorieDelta": -100,
  "currentProtein": 158,
  "currentCarbs": 200,
  "currentFat": 70
}
200: { "calories": 1940, "protein": 158, "carbs": 185, "fat": 68 }

For cardio adjustment:
Body: {
  "adjustmentType": "cardio",
  "userId": "user_123_abc",
  "currentSessionsPerWeek": 3,
  "cardioSessionsDelta": 1,
  "cardioType": "mixed",
  "goal": "lose_fat",
  "sex": "male",
  "age": 35,
  "weightLbs": 185,
  "activityLevel": "moderately_active"
}
200: { ...CardioPlan with updated daysPerWeek }
```

#### Get check-in history
```
GET /api/check-in/history?userId=user_123_abc
200: [ ...past check-in records, newest first, max 12 ]
```

---

## 7. SCREENS TO BUILD

### Screen 1: Access (launch screen)
Two tabs:
- **New Patient tab**: Single text field for access code → on submit call `POST /api/auth/validate-code` with `{"code": input}` → if valid, navigate to Onboarding
- **Returning Patient tab**: Username + password fields → call `POST /api/auth/login` → on success store session and navigate to Home

### Screen 2: Onboarding (6 steps, new patients only)
1. **Name** — text input for full name
2. **Body Stats** — weight (lbs), height (ft + in), body fat % (optional)
3. **Goal** — picker: Lose Fat / Build Muscle / Maintain / Body Recomp
4. **Activity Level** — picker: Sedentary / Lightly Active / Moderately Active / Very Active / Extremely Active
5. **Equipment** — picker: Full Gym / Home Gym / Bodyweight Only
6. **Create Account** — username (min 3 chars) + password (min 6 chars) → call `POST /api/auth/register` with all collected data

### Screen 3: Home (dashboard)
- Welcome banner with user's name
- Today's calorie target from nutritionPlan.calories
- Goal progress card (weight trend toward target)
- Quick nav cards to Nutrition, Workouts, Cardio, Progress, Check-In

### Screen 4: Nutrition
- Macro progress bars (calories, protein, carbs, fat) for today
- List of meals from nutritionPlan.meals
  - Each meal: name, time, calories, expandable food list
  - "Mark as Eaten" checkbox per meal (local state only, resets daily)
  - Food swap: tap a food item to replace it
- Rebuild Plan button → opens settings sheet (meals/day, diet style, shakes toggle, scoops)
- If calorieOverride is true on nutritionPlan: show amber banner "Check-In Adjustment Active — target is X kcal" with "Rebuild at X kcal" button and "Reset to original" link

### Screen 5: Workouts
- Current program name and description
- List of workout days
- Tap a day → exercise list with sets/reps/rest
- Generate Plan button if no plan exists

### Screen 6: Cardio
- Weekly cardio schedule from cardioPlan.weeklyPlan
- Each session: day, type, duration, intensity, description
- Generate Plan button if no plan exists

### Screen 7: Progress
- Weight history line chart (all entries from weight-entries API)
- Log Weight button → date picker + weight input → `POST /api/users/:id/weight-entries`
- Delete entry → `DELETE /api/users/:id/weight-entries/:entryId`
- Progress photos grid (store locally in device storage)

### Screen 8: Weekly Check-In (3 steps)
**Step 1 — Adherence:** Four sliders (0–100%) for Meal Plan, Cardio, Training, Step Goal
**Step 2 — Body Changes:** Pickers for clothes fit, look leaner, waist trend, hunger, energy, sleep, stress, digestion, bloating, water retention, training performance
**Step 3 — Results:** Call `POST /api/check-in`, display the result card
- If action is actionable (adjust_diet / adjust_cardio / adjust_diet_or_cardio):
  - Show the recommended change (e.g. "-100 kcal/day" or "+1 cardio session/week")
  - Approve / Reject buttons
  - On Approve: call `POST /api/check-in/apply-adjustment`, then navigate to Nutrition
- If action is "hold" or "adherence_focus": show info card, no approve/reject

### Screen 9: More / Settings
- User avatar and name
- @username
- Profile stats (age, weight, height, goal, activity)
- Sign Out button → `POST /api/auth/logout` → clear local session → navigate to Access screen

---

## 8. SESSION MANAGEMENT

On app launch:
1. Call `GET /api/auth/me`
2. If 200: user is logged in → populate all state from response → navigate to Home
3. If 401: not logged in → navigate to Access screen

After login or register:
- Store the session cookie from the response
- Populate user profile, weight entries, and saved plans from the response body
- Navigate to Home (or Onboarding for new patients)

Plans (nutrition, workout, cardio, supplements) are stored in the user record on the server. Cache them locally for offline access but always sync from `GET /api/auth/me` on launch.

---

## 9. ONBOARDING FLOW SUMMARY

```
App Launch
    │
    ▼
GET /api/auth/me
    │
    ├── 200 ──► Home Screen
    │
    └── 401 ──► Access Screen
                    │
                    ├── New Patient tab
                    │       │
                    │       ▼
                    │   Enter access code
                    │       │
                    │       ▼
                    │   POST /api/auth/validate-code
                    │       │
                    │       ▼
                    │   6-step onboarding
                    │       │
                    │       ▼
                    │   POST /api/auth/register
                    │       │
                    │       ▼
                    │   Home Screen
                    │
                    └── Returning Patient tab
                            │
                            ▼
                        Enter username + password
                            │
                            ▼
                        POST /api/auth/login
                            │
                            ▼
                        Home Screen
```
