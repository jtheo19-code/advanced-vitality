import React, { createContext, useContext, useState, useEffect } from "react";

interface UserProfile {
  id: string;
  name: string;
  age: number;
  sex: "male" | "female";
  weightLbs: number;
  heightFt: number;
  heightIn: number;
  bodyFatPercent: number;
  goal: "lose_fat" | "build_muscle" | "maintain" | "recomp";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  isPremium: boolean;
  equipment?: string;
  bio?: string;
  avatarUri?: string;
}

interface AppState {
  authorized: boolean;
  userId: string;
  profile: UserProfile | null;
  onboarded: boolean;
  activeWorkout: any | null;
  nutritionPlan: any | null;
  dailyMealPlan: any | null;
  supplements: any[] | null;
  cardioPlan: any | null;
  weightEntries: any[];
  progressPhotos: any[];
}

interface AppContextType {
  state: AppState;
  setAuthorized: (val: boolean) => void;
  setProfile: (profile: UserProfile) => void;
  setOnboarded: (val: boolean) => void;
  setActiveWorkout: (workout: any) => void;
  setNutritionPlan: (plan: any) => void;
  setDailyMealPlan: (plan: any) => void;
  setSupplements: (supplements: any[]) => void;
  setCardioPlan: (plan: any) => void;
  addWeightEntry: (entry: any) => void;
  deleteWeightEntry: (id: string) => void;
  addProgressPhoto: (photo: any) => void;
  deleteProgressPhoto: (id: string) => void;
}

const getStoredVal = (key: string, defaultVal: any) => {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch {
    return defaultVal;
  }
};

const setStoredVal = (key: string, val: any) => {
  window.localStorage.setItem(key, JSON.stringify(val));
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authorized, setAuthorizedState] = useState<boolean>(() => getStoredVal("@av/authorized", false));
  const [userId, setUserId] = useState<string>(() => {
    let id = window.localStorage.getItem("@av/userId");
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem("@av/userId", id);
    }
    return id;
  });
  const [profile, setProfileState] = useState<UserProfile | null>(() => getStoredVal("@av/profile", null));
  const [onboarded, setOnboardedState] = useState<boolean>(() => getStoredVal("@av/onboarded", false));
  const [activeWorkout, setActiveWorkoutState] = useState<any>(() => getStoredVal("@av/activeWorkout", null));
  const [nutritionPlan, setNutritionPlanState] = useState<any>(() => getStoredVal("@av/nutritionPlan", null));
  const [dailyMealPlan, setDailyMealPlanState] = useState<any>(() => getStoredVal("@av/dailyMealPlan", null));
  const [supplements, setSupplementsState] = useState<any[]>(() => getStoredVal("@av/supplements", null));
  const [cardioPlan, setCardioPlanState] = useState<any>(() => getStoredVal("@av/cardioPlan", null));
  const [weightEntries, setWeightEntriesState] = useState<any[]>(() => getStoredVal("@av/weightEntries", []));
  const [progressPhotos, setProgressPhotosState] = useState<any[]>(() => getStoredVal("@av/progressPhotos", []));

  const setAuthorized = (val: boolean) => {
    setStoredVal("@av/authorized", val);
    setAuthorizedState(val);
  };
  
  const setProfile = (val: UserProfile) => {
    setStoredVal("@av/profile", val);
    setProfileState(val);
  };

  const setOnboarded = (val: boolean) => {
    setStoredVal("@av/onboarded", val);
    setOnboardedState(val);
  };

  const setActiveWorkout = (val: any) => {
    setStoredVal("@av/activeWorkout", val);
    setActiveWorkoutState(val);
  };

  const setNutritionPlan = (val: any) => {
    setStoredVal("@av/nutritionPlan", val);
    setNutritionPlanState(val);
  };

  const setDailyMealPlan = (val: any) => {
    setStoredVal("@av/dailyMealPlan", val);
    setDailyMealPlanState(val);
  };

  const setSupplements = (val: any[]) => {
    setStoredVal("@av/supplements", val);
    setSupplementsState(val);
  };

  const setCardioPlan = (val: any) => {
    setStoredVal("@av/cardioPlan", val);
    setCardioPlanState(val);
  };

  const addWeightEntry = (entry: any) => {
    const newEntries = [...weightEntries, entry].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setStoredVal("@av/weightEntries", newEntries);
    setWeightEntriesState(newEntries);
  };

  const deleteWeightEntry = (id: string) => {
    const newEntries = weightEntries.filter(e => e.id !== id);
    setStoredVal("@av/weightEntries", newEntries);
    setWeightEntriesState(newEntries);
  };

  const addProgressPhoto = (photo: any) => {
    const newPhotos = [...progressPhotos, photo].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setStoredVal("@av/progressPhotos", newPhotos);
    setProgressPhotosState(newPhotos);
  };

  const deleteProgressPhoto = (id: string) => {
    const newPhotos = progressPhotos.filter(e => e.id !== id);
    setStoredVal("@av/progressPhotos", newPhotos);
    setProgressPhotosState(newPhotos);
  };

  return (
    <AppContext.Provider value={{
      state: { authorized, userId, profile, onboarded, activeWorkout, nutritionPlan, dailyMealPlan, supplements, cardioPlan, weightEntries, progressPhotos },
      setAuthorized,
      setProfile,
      setOnboarded,
      setActiveWorkout,
      setNutritionPlan,
      setDailyMealPlan,
      setSupplements,
      setCardioPlan,
      addWeightEntry,
      deleteWeightEntry,
      addProgressPhoto,
      deleteProgressPhoto
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
};