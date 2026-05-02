import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const API = "/api";

interface UserProfile {
  id: string;
  username?: string;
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

interface WeightEntry {
  id: number | string;
  date: string;
  weightLbs: number;
  notes?: string;
}

interface AppState {
  authorized: boolean;
  loading: boolean;
  userId: string;
  profile: UserProfile | null;
  onboarded: boolean;
  activeWorkout: any | null;
  nutritionPlan: any | null;
  dailyMealPlan: any | null;
  supplements: any[] | null;
  cardioPlan: any | null;
  weightEntries: WeightEntry[];
  progressPhotos: any[];
}

interface AppContextType {
  state: AppState;
  setAuthorized: (val: boolean) => void;
  loadSession: (data: { user: any; weightEntries?: any[] }) => void;
  setProfile: (profile: UserProfile) => Promise<void>;
  setOnboarded: (val: boolean) => void;
  setActiveWorkout: (workout: any) => void;
  setNutritionPlan: (plan: any) => void;
  setDailyMealPlan: (plan: any) => void;
  setSupplements: (supplements: any[]) => void;
  setCardioPlan: (plan: any) => void;
  addWeightEntry: (entry: Omit<WeightEntry, "id">) => Promise<void>;
  deleteWeightEntry: (id: number | string) => Promise<void>;
  addProgressPhoto: (photo: any) => Promise<void>;
  deleteProgressPhoto: (id: string) => Promise<void>;
  logout: () => Promise<void>;
}

const getLocal = (key: string, def: any) => {
  try {
    const v = window.localStorage.getItem(key);
    return v ? JSON.parse(v) : def;
  } catch { return def; }
};
const setLocal = (key: string, val: any) => window.localStorage.setItem(key, JSON.stringify(val));

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authorized, setAuthorizedState] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [onboarded, setOnboardedState] = useState(false);
  const [activeWorkout, setActiveWorkoutState] = useState<any>(() => getLocal("@av/activeWorkout", null));
  const [nutritionPlan, setNutritionPlanState] = useState<any>(() => getLocal("@av/nutritionPlan", null));
  const [dailyMealPlan, setDailyMealPlanState] = useState<any>(() => getLocal("@av/dailyMealPlan", null));
  const [supplements, setSupplementsState] = useState<any[]>(() => getLocal("@av/supplements", null));
  const [cardioPlan, setCardioPlanState] = useState<any>(() => getLocal("@av/cardioPlan", null));
  const [weightEntries, setWeightEntriesState] = useState<WeightEntry[]>([]);
  const [progressPhotos, setProgressPhotosState] = useState<any[]>(() => getLocal("@av/progressPhotos", []));

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      const res = await fetch(`${API}/auth/me`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        applyUserData(data);
      }
    } catch (_) {}
    setLoading(false);
  }

  async function applyUserData(data: { user: any; weightEntries?: any[] }) {
    const u = data.user;
    const p: UserProfile = {
      id: u.id,
      username: u.username,
      name: u.name,
      age: Number(u.age),
      sex: u.sex,
      weightLbs: Number(u.weightLbs),
      heightFt: Number(u.heightFt),
      heightIn: Number(u.heightIn),
      bodyFatPercent: Number(u.bodyFatPercent),
      goal: u.goal,
      activityLevel: u.activityLevel,
      isPremium: u.isPremium,
      equipment: u.equipment,
      bio: u.bio,
      avatarUri: u.avatarUri,
    };
    setUserId(u.id);
    setProfileState(p);
    setAuthorizedState(true);
    setOnboardedState(true);
    if (data.weightEntries) {
      const entries = data.weightEntries.map((e: any) => ({
        id: e.id,
        date: e.date,
        weightLbs: Number(e.weightLbs),
        notes: e.notes,
      })).sort((a: WeightEntry, b: WeightEntry) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setWeightEntriesState(entries);
    }
    if (u.nutritionPlan) setNutritionPlanState(u.nutritionPlan);
    if (u.cardioPlan) setCardioPlanState(u.cardioPlan);
    if (u.activeWorkout) setActiveWorkoutState(u.activeWorkout);
    if (u.supplements) setSupplementsState(u.supplements);

    // Load progress photos from DB — map photoUri → dataUrl for display compatibility
    try {
      const res = await fetch(`${API}/progress/photos?userId=${u.id}`, { credentials: "include" });
      if (res.ok) {
        const photos = await res.json();
        const sorted = photos
          .map((p: any) => ({ ...p, dataUrl: p.photoUri }))
          .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setProgressPhotosState(sorted);
        setLocal("@av/progressPhotos", sorted);
      }
    } catch (_) {}
  }

  const setAuthorized = (val: boolean) => setAuthorizedState(val);

  const loadSession = (data: { user: any; weightEntries?: any[] }) => {
    applyUserData(data);
  };

  const setProfile = useCallback(async (val: UserProfile) => {
    setProfileState(val);
    try {
      await fetch(`${API}/users/${val.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: val.name,
          age: val.age,
          sex: val.sex,
          weightLbs: String(val.weightLbs),
          heightFt: val.heightFt,
          heightIn: val.heightIn,
          bodyFatPercent: String(val.bodyFatPercent),
          goal: val.goal,
          activityLevel: val.activityLevel,
          equipment: val.equipment,
          bio: val.bio,
          avatarUri: val.avatarUri,
        }),
      });
    } catch (_) {}
  }, []);

  const setOnboarded = (val: boolean) => setOnboardedState(val);

  const setActiveWorkout = (val: any) => {
    setLocal("@av/activeWorkout", val);
    setActiveWorkoutState(val);
    if (userId) {
      fetch(`${API}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ activeWorkout: val }),
      }).catch(() => {});
    }
  };

  const setNutritionPlan = (val: any) => {
    setLocal("@av/nutritionPlan", val);
    setNutritionPlanState(val);
    if (userId) {
      fetch(`${API}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nutritionPlan: val }),
      }).catch(() => {});
    }
  };

  const setDailyMealPlan = (val: any) => {
    setLocal("@av/dailyMealPlan", val);
    setDailyMealPlanState(val);
  };

  const setSupplements = (val: any[]) => {
    setLocal("@av/supplements", val);
    setSupplementsState(val);
    if (userId) {
      fetch(`${API}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ supplements: val }),
      }).catch(() => {});
    }
  };

  const setCardioPlan = (val: any) => {
    setLocal("@av/cardioPlan", val);
    setCardioPlanState(val);
    if (userId) {
      fetch(`${API}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ cardioPlan: val }),
      }).catch(() => {});
    }
  };

  const addWeightEntry = useCallback(async (entry: Omit<WeightEntry, "id">) => {
    if (!userId) return;
    try {
      const res = await fetch(`${API}/users/${userId}/weight-entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(entry),
      });
      if (res.ok) {
        const saved = await res.json();
        setWeightEntriesState(prev =>
          [...prev, { id: saved.id, date: saved.date, weightLbs: Number(saved.weightLbs), notes: saved.notes }]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        );
      }
    } catch (_) {}
  }, [userId]);

  const deleteWeightEntry = useCallback(async (id: number | string) => {
    if (!userId) return;
    try {
      await fetch(`${API}/users/${userId}/weight-entries/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      setWeightEntriesState(prev => prev.filter(e => e.id !== id));
    } catch (_) {}
  }, [userId]);

  const addProgressPhoto = useCallback(async (photo: any) => {
    // The Progress page stores the image as `dataUrl`; DB column is `photoUri`
    const imageData = photo.dataUrl ?? photo.photoUri ?? photo.uri ?? photo.url ?? "";
    try {
      const res = await fetch(`${API}/progress/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: photo.userId ?? userId,
          date: photo.date,
          photoUri: imageData,
          weightLbs: photo.weightLbs ?? null,
          notes: photo.notes ?? null,
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        // Re-attach dataUrl so existing display code (photo.dataUrl) keeps working
        const entry = { ...saved, dataUrl: saved.photoUri };
        setProgressPhotosState(prev => {
          const updated = [entry, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setLocal("@av/progressPhotos", updated);
          return updated;
        });
      }
    } catch (_) {
      // Fallback: save locally only
      const newPhotos = [photo, ...progressPhotos].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setLocal("@av/progressPhotos", newPhotos);
      setProgressPhotosState(newPhotos);
    }
  }, [userId, progressPhotos]);

  const deleteProgressPhoto = useCallback(async (id: string) => {
    // Optimistic remove
    setProgressPhotosState(prev => {
      const updated = prev.filter(e => String(e.id) !== String(id));
      setLocal("@av/progressPhotos", updated);
      return updated;
    });
    try {
      await fetch(`${API}/progress/photos/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
    } catch (_) {}
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
    } catch (_) {}
    ["@av/activeWorkout", "@av/nutritionPlan", "@av/dailyMealPlan", "@av/supplements", "@av/cardioPlan", "@av/progressPhotos"].forEach(k => localStorage.removeItem(k));
    setAuthorizedState(false);
    setProfileState(null);
    setUserId("");
    setOnboardedState(false);
    setWeightEntriesState([]);
    setProgressPhotosState([]);
    setNutritionPlanState(null);
    setActiveWorkoutState(null);
    setCardioPlanState(null);
    setSupplementsState(null);
  }, []);

  return (
    <AppContext.Provider value={{
      state: { authorized, loading, userId, profile, onboarded, activeWorkout, nutritionPlan, dailyMealPlan, supplements, cardioPlan, weightEntries, progressPhotos },
      setAuthorized,
      loadSession,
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
      deleteProgressPhoto,
      logout,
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
