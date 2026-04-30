import AsyncStorage from "@react-native-async-storage/async-storage";
import { setBaseUrl } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";

const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;
const BASE_URL = DOMAIN ? `https://${DOMAIN}` : "";
setBaseUrl(BASE_URL);

export type FitnessGoal = "lose_fat" | "build_muscle" | "maintain" | "recomp";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Equipment = "full_gym" | "home_gym" | "bodyweight";

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  age: number;
  sex: "male" | "female";
  weightLbs: number;
  heightFt: number;
  heightIn: number;
  bodyFatPercent: number;
  goal: FitnessGoal;
  activityLevel: ActivityLevel;
  equipment: Equipment;
  daysPerWeek: number;
  isPremium: boolean;
  stripeCustomerId?: string;
}

export interface NutritionPlan {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  tdee: number;
  deficit?: number;
  meals?: any[];
  notes?: string[];
}

export interface MealFood {
  item: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyMeal {
  name: string;
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  foods: MealFood[];
  microbiomeTip?: string;
}

export interface DailyMealPlan {
  meals: DailyMeal[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  varietyNote?: string;
  generatedDate?: string;
}

export interface WorkoutProgram {
  name: string;
  description: string;
  daysPerWeek: number;
  durationWeeks: number;
  days: any[];
  tips?: string[];
}

interface AppContextType {
  userId: string | null;
  profile: UserProfile | null;
  nutritionPlan: NutritionPlan | null;
  dailyMealPlan: DailyMealPlan | null;
  recentFoods: string[];
  activeWorkout: WorkoutProgram | null;
  isLoading: boolean;
  isOnboarded: boolean;
  isAuthorized: boolean;
  setProfile: (profile: UserProfile) => Promise<void>;
  setNutritionPlan: (plan: NutritionPlan) => Promise<void>;
  clearNutritionPlan: () => Promise<void>;
  setDailyMealPlan: (plan: DailyMealPlan) => Promise<void>;
  setActiveWorkout: (workout: WorkoutProgram) => Promise<void>;
  completeOnboarding: (profile: UserProfile) => Promise<void>;
  refreshSubscription: () => Promise<void>;
  redeemCode: (code: string) => Promise<boolean>;
  grantAccess: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

function generateId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [nutritionPlan, setNutritionPlanState] = useState<NutritionPlan | null>(null);
  const [dailyMealPlan, setDailyMealPlanState] = useState<DailyMealPlan | null>(null);
  const [recentFoods, setRecentFoods] = useState<string[]>([]);
  const [activeWorkout, setActiveWorkoutState] = useState<WorkoutProgram | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [storedId, storedProfile, storedNutrition, storedWorkout, onboarded, storedMealPlan, storedRecentFoods, storedAuth] =
        await Promise.all([
          AsyncStorage.getItem("@fitpro/userId"),
          AsyncStorage.getItem("@fitpro/profile"),
          AsyncStorage.getItem("@fitpro/nutritionPlan"),
          AsyncStorage.getItem("@fitpro/activeWorkout"),
          AsyncStorage.getItem("@fitpro/isOnboarded"),
          AsyncStorage.getItem("@fitpro/dailyMealPlan"),
          AsyncStorage.getItem("@fitpro/recentFoods"),
          AsyncStorage.getItem("@fitpro/isAuthorized"),
        ]);

      let id = storedId;
      if (!id) {
        id = generateId();
        await AsyncStorage.setItem("@fitpro/userId", id);
      }
      setUserId(id);

      if (storedProfile) {
        const parsed = JSON.parse(storedProfile);
        setProfileState(parsed);
        if (parsed.isPremium) {
          setIsAuthorized(true);
        }
      }
      if (storedNutrition) setNutritionPlanState(JSON.parse(storedNutrition));
      if (storedWorkout) setActiveWorkoutState(JSON.parse(storedWorkout));
      if (storedRecentFoods) setRecentFoods(JSON.parse(storedRecentFoods));
      if (storedMealPlan) {
        const parsed: DailyMealPlan = JSON.parse(storedMealPlan);
        const today = new Date().toISOString().split("T")[0];
        if (parsed.generatedDate === today) {
          setDailyMealPlanState(parsed);
        }
      }
      setIsOnboarded(onboarded === "true");
      if (storedAuth === "true") setIsAuthorized(true);
    } catch (e) {
      console.error("Failed to load app data", e);
    } finally {
      setIsLoading(false);
    }
  }

  const grantAccess = useCallback(async () => {
    setIsAuthorized(true);
    await AsyncStorage.setItem("@fitpro/isAuthorized", "true");
  }, []);

  const setProfile = useCallback(async (newProfile: UserProfile) => {
    // Read old profile BEFORE overwriting to detect goal/stat changes
    const prev = await AsyncStorage.getItem("@fitpro/profile");
    setProfileState(newProfile);
    await AsyncStorage.setItem("@fitpro/profile", JSON.stringify(newProfile));
    if (prev) {
      const old = JSON.parse(prev) as UserProfile;
      if (
        old.goal !== newProfile.goal ||
        old.weightLbs !== newProfile.weightLbs ||
        old.activityLevel !== newProfile.activityLevel ||
        old.bodyFatPercent !== newProfile.bodyFatPercent
      ) {
        setNutritionPlanState(null);
        setDailyMealPlanState(null);
        await Promise.all([
          AsyncStorage.removeItem("@fitpro/nutritionPlan"),
          AsyncStorage.removeItem("@fitpro/dailyMealPlan"),
        ]);
      }
    }
  }, []);

  const setNutritionPlan = useCallback(async (plan: NutritionPlan) => {
    setNutritionPlanState(plan);
    await AsyncStorage.setItem("@fitpro/nutritionPlan", JSON.stringify(plan));
  }, []);

  const clearNutritionPlan = useCallback(async () => {
    setNutritionPlanState(null);
    setDailyMealPlanState(null);
    await Promise.all([
      AsyncStorage.removeItem("@fitpro/nutritionPlan"),
      AsyncStorage.removeItem("@fitpro/dailyMealPlan"),
    ]);
  }, []);

  const setDailyMealPlan = useCallback(async (plan: DailyMealPlan) => {
    const today = new Date().toISOString().split("T")[0];
    const planWithDate = { ...plan, generatedDate: today };
    setDailyMealPlanState(planWithDate);
    await AsyncStorage.setItem("@fitpro/dailyMealPlan", JSON.stringify(planWithDate));
    const allFoods = plan.meals.flatMap(m => m.foods.map(f => f.item));
    const existing = await AsyncStorage.getItem("@fitpro/recentFoods");
    const prev: string[] = existing ? JSON.parse(existing) : [];
    const merged = [...new Set([...allFoods, ...prev])].slice(0, 40);
    setRecentFoods(merged);
    await AsyncStorage.setItem("@fitpro/recentFoods", JSON.stringify(merged));
  }, []);

  const setActiveWorkout = useCallback(async (workout: WorkoutProgram) => {
    setActiveWorkoutState(workout);
    await AsyncStorage.setItem("@fitpro/activeWorkout", JSON.stringify(workout));
  }, []);

  const completeOnboarding = useCallback(async (newProfile: UserProfile) => {
    // Check if any macro-relevant stats changed vs the stored profile
    const prev = await AsyncStorage.getItem("@fitpro/profile");
    let statsChanged = true; // default true for first-time onboarding
    if (prev) {
      const old = JSON.parse(prev) as UserProfile;
      statsChanged =
        old.goal !== newProfile.goal ||
        old.weightLbs !== newProfile.weightLbs ||
        old.activityLevel !== newProfile.activityLevel ||
        old.bodyFatPercent !== newProfile.bodyFatPercent ||
        old.age !== newProfile.age ||
        old.sex !== newProfile.sex ||
        old.heightFt !== newProfile.heightFt ||
        old.heightIn !== newProfile.heightIn;
    }

    const writes: Promise<void>[] = [
      AsyncStorage.setItem("@fitpro/profile", JSON.stringify(newProfile)),
      AsyncStorage.setItem("@fitpro/userId", newProfile.id),
      AsyncStorage.setItem("@fitpro/isOnboarded", "true"),
    ];

    if (statsChanged) {
      writes.push(
        AsyncStorage.removeItem("@fitpro/nutritionPlan"),
        AsyncStorage.removeItem("@fitpro/dailyMealPlan"),
      );
    }

    await Promise.all(writes);
    setProfileState(newProfile);
    setUserId(newProfile.id);
    setIsOnboarded(true);
    if (statsChanged) {
      setNutritionPlanState(null);
      setDailyMealPlanState(null);
    }
  }, []);

  const redeemCode = useCallback(async (code: string): Promise<boolean> => {
    const VALID_CODE = "advancedvitality123";
    if (code.trim().toLowerCase() === VALID_CODE) {
      await AsyncStorage.setItem("@fitpro/isAuthorized", "true");
      await AsyncStorage.setItem("@fitpro/accessCode", code.trim());
      setIsAuthorized(true);
      if (profile) {
        const updated = { ...profile, isPremium: true };
        setProfileState(updated);
        await AsyncStorage.setItem("@fitpro/profile", JSON.stringify(updated));
      }
      return true;
    }
    return false;
  }, [profile]);

  const refreshSubscription = useCallback(async () => {
    if (!userId) return;
    try {
      const resp = await fetch(`${BASE_URL}/api/stripe/subscription?userId=${userId}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data.isActive) {
          setIsAuthorized(true);
          await AsyncStorage.setItem("@fitpro/isAuthorized", "true");
        }
        if (profile && data.isActive !== profile.isPremium) {
          const updated = { ...profile, isPremium: data.isActive };
          setProfileState(updated);
          await AsyncStorage.setItem("@fitpro/profile", JSON.stringify(updated));
        }
      }
    } catch (e) {}
  }, [userId, profile]);

  return (
    <AppContext.Provider
      value={{
        userId,
        profile,
        nutritionPlan,
        dailyMealPlan,
        recentFoods,
        activeWorkout,
        isLoading,
        isOnboarded,
        isAuthorized,
        setProfile,
        setNutritionPlan,
        clearNutritionPlan,
        setDailyMealPlan,
        setActiveWorkout,
        completeOnboarding,
        refreshSubscription,
        redeemCode,
        grantAccess,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
