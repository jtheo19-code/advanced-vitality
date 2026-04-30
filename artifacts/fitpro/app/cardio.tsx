import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const BASE_URL = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : "";

const CARDIO_TYPES = [
  { id: "mixed", label: "Mixed", icon: "shuffle", color: "#3B82F6", desc: "Balanced combination of all types" },
  { id: "hiit", label: "HIIT", icon: "zap", color: "#F59E0B", desc: "High Intensity Intervals" },
  { id: "zone2", label: "Zone 2", icon: "heart", color: "#10B981", desc: "Aerobic base building" },
  { id: "liss", label: "LISS", icon: "activity", color: "#8B5CF6", desc: "Low Intensity Steady State" },
  { id: "steps", label: "Steps/NEAT", icon: "navigation", color: "#EC4899", desc: "Daily movement & step goals" },
];

const TYPE_COLORS: Record<string, string> = {
  "Zone 2": "#10B981",
  "HIIT": "#F59E0B",
  "LISS": "#8B5CF6",
  "NEAT": "#EC4899",
  "Rest": "#475569",
  "Active Recovery": "#3B82F6",
};

interface CardioPlan {
  weeklyPlan: Array<{
    day: string;
    type: string;
    duration: string;
    intensity: string;
    description: string;
    caloriesBurned: number;
  }>;
  stepGoal: number;
  weeklyCardioMinutes: number;
  estimatedWeeklyCaloriesBurned: number;
  hiitProtocol?: {
    work: string;
    rest: string;
    rounds: number;
    exercises: string[];
  };
  tips: string[];
  notes: string;
}

export default function CardioScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useApp();

  const [selectedType, setSelectedType] = useState("mixed");
  const [plan, setPlan] = useState<CardioPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [dailySteps, setDailySteps] = useState<number | null>(null);

  React.useEffect(() => {
    loadCached();
  }, []);

  async function loadCached() {
    try {
      const cached = await AsyncStorage.getItem("@fitpro/cardioPlan");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.generatedDate === new Date().toISOString().split("T")[0]) {
          setPlan(parsed.plan);
          setSelectedType(parsed.cardioType || "mixed");
        }
      }
    } catch {}
  }

  async function generatePlan() {
    if (!profile) {
      Alert.alert("Profile needed", "Complete your profile first.");
      return;
    }
    setLoading(true);
    try {
      const resp = await fetch(`${BASE_URL}/api/ai/cardio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: profile.goal,
          sex: profile.sex,
          age: profile.age,
          weightLbs: profile.weightLbs,
          activityLevel: profile.activityLevel,
          daysPerWeek: profile.daysPerWeek,
          cardioType: selectedType,
        }),
      });
      if (!resp.ok) throw new Error("Failed");
      const data: CardioPlan = await resp.json();
      setPlan(data);
      await AsyncStorage.setItem("@fitpro/cardioPlan", JSON.stringify({
        plan: data,
        cardioType: selectedType,
        generatedDate: new Date().toISOString().split("T")[0],
      }));
    } catch {
      Alert.alert("Error", "Failed to generate cardio plan. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function getTypeColor(type: string): string {
    for (const [key, color] of Object.entries(TYPE_COLORS)) {
      if (type.toLowerCase().includes(key.toLowerCase())) return color;
    }
    return "#3B82F6";
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={22} color="#F1F5F9" />
        </Pressable>
        <Text style={styles.headerTitle}>Cardio Plan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {plan && (
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Feather name="navigation" size={20} color="#EC4899" />
              <Text style={styles.statValue}>{(plan.stepGoal || 10000).toLocaleString()}</Text>
              <Text style={styles.statLabel}>Daily Steps</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Feather name="clock" size={20} color="#3B82F6" />
              <Text style={styles.statValue}>{plan.weeklyCardioMinutes}</Text>
              <Text style={styles.statLabel}>Weekly Mins</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Feather name="zap" size={20} color="#F59E0B" />
              <Text style={styles.statValue}>{(plan.estimatedWeeklyCaloriesBurned || 0).toLocaleString()}</Text>
              <Text style={styles.statLabel}>Weekly Cal</Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Select Cardio Type</Text>
        <View style={{ gap: 8, marginBottom: 20 }}>
          {CARDIO_TYPES.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setSelectedType(t.id)}
              style={[
                styles.typeCard,
                { backgroundColor: colors.card },
                selectedType === t.id && { borderColor: t.color, borderWidth: 1.5 },
              ]}
            >
              <View style={[styles.typeIcon, { backgroundColor: t.color + "22" }]}>
                <Feather name={t.icon as any} size={20} color={t.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeLabel}>{t.label}</Text>
                <Text style={styles.typeDesc}>{t.desc}</Text>
              </View>
              {selectedType === t.id && (
                <Feather name="check-circle" size={20} color={t.color} />
              )}
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={generatePlan}
          disabled={loading}
          style={({ pressed }) => [styles.generateBtn, { opacity: pressed || loading ? 0.7 : 1 }]}
        >
          <LinearGradient
            colors={["#3B82F6", "#10B981"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.generateBtnInner}
          >
            {loading ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.generateBtnText}>Generating Plan...</Text>
              </View>
            ) : (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Feather name="zap" size={18} color="#FFFFFF" />
                <Text style={styles.generateBtnText}>
                  {plan ? "Regenerate Plan" : "Generate AI Cardio Plan"}
                </Text>
              </View>
            )}
          </LinearGradient>
        </Pressable>

        {plan && (
          <>
            <Text style={styles.sectionTitle}>Weekly Schedule</Text>
            <View style={{ gap: 10, marginBottom: 20 }}>
              {plan.weeklyPlan?.map((day, i) => {
                const typeColor = getTypeColor(day.type);
                return (
                  <View key={i} style={[styles.dayCard, { backgroundColor: colors.card }]}>
                    <View style={[styles.dayBadge, { backgroundColor: typeColor + "22" }]}>
                      <Text style={[styles.dayText, { color: typeColor }]}>{day.day?.slice(0, 3).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <View style={[styles.typePill, { backgroundColor: typeColor + "22" }]}>
                          <Text style={{ color: typeColor, fontSize: 11, fontFamily: "Inter_600SemiBold" }}>{day.type}</Text>
                        </View>
                        <Text style={styles.dayDuration}>{day.duration}</Text>
                      </View>
                      <Text style={styles.dayDesc}>{day.description}</Text>
                      <Text style={styles.dayIntensity}>{day.intensity}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={{ color: "#F59E0B", fontSize: 13, fontFamily: "Inter_600SemiBold" }}>
                        ~{day.caloriesBurned}
                      </Text>
                      <Text style={{ color: "#64748B", fontSize: 10, fontFamily: "Inter_400Regular" }}>kcal</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            {plan.hiitProtocol && (
              <>
                <Text style={styles.sectionTitle}>HIIT Protocol</Text>
                <View style={[styles.hiitCard, { backgroundColor: colors.card }]}>
                  <View style={styles.hiitRow}>
                    <View style={[styles.hiitStat, { backgroundColor: "#F59E0B22" }]}>
                      <Text style={styles.hiitLabel}>Work</Text>
                      <Text style={[styles.hiitValue, { color: "#F59E0B" }]}>{plan.hiitProtocol.work}</Text>
                    </View>
                    <View style={[styles.hiitStat, { backgroundColor: "#10B98122" }]}>
                      <Text style={styles.hiitLabel}>Rest</Text>
                      <Text style={[styles.hiitValue, { color: "#10B981" }]}>{plan.hiitProtocol.rest}</Text>
                    </View>
                    <View style={[styles.hiitStat, { backgroundColor: "#3B82F622" }]}>
                      <Text style={styles.hiitLabel}>Rounds</Text>
                      <Text style={[styles.hiitValue, { color: "#3B82F6" }]}>{plan.hiitProtocol.rounds}</Text>
                    </View>
                  </View>
                  <Text style={styles.hiitExTitle}>Exercises:</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                    {plan.hiitProtocol.exercises?.map((ex, i) => (
                      <View key={i} style={[styles.exPill, { backgroundColor: "#F59E0B22" }]}>
                        <Text style={{ color: "#F59E0B", fontSize: 12, fontFamily: "Inter_500Medium" }}>{ex}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </>
            )}

            {plan.notes && (
              <View style={[styles.notesCard, { backgroundColor: "#3B82F611" }]}>
                <Feather name="info" size={16} color="#3B82F6" style={{ marginRight: 8, marginTop: 2 }} />
                <Text style={{ color: "#93C5FD", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 19 }}>{plan.notes}</Text>
              </View>
            )}

            {plan.tips?.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Tips</Text>
                <View style={{ gap: 8, marginBottom: 20 }}>
                  {plan.tips.map((tip, i) => (
                    <View key={i} style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                      <View style={[styles.tipBullet, { backgroundColor: "#10B98122" }]}>
                        <Text style={{ color: "#10B981", fontSize: 11, fontFamily: "Inter_700Bold" }}>{i + 1}</Text>
                      </View>
                      <Text style={{ color: "#94A3B8", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 19 }}>{tip}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </>
        )}

        {!plan && !loading && (
          <View style={styles.emptyState}>
            <Feather name="activity" size={52} color="#1E2D44" style={{ marginBottom: 16 }} />
            <Text style={{ color: "#475569", fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 8 }}>No Cardio Plan Yet</Text>
            <Text style={{ color: "#1E2D44", fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 19 }}>
              Select your preferred cardio style above and tap "Generate AI Cardio Plan" to get a personalized weekly schedule.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 16 },
  headerTitle: { color: "#F1F5F9", fontSize: 20, fontFamily: "Inter_700Bold" },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#0F1626", justifyContent: "center", alignItems: "center" },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 4, marginBottom: 20 },
  statCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: "center", gap: 6 },
  statValue: { color: "#F1F5F9", fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { color: "#64748B", fontSize: 10, fontFamily: "Inter_400Regular" },
  sectionTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  typeCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "transparent" },
  typeIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  typeLabel: { color: "#F1F5F9", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  typeDesc: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  generateBtn: { borderRadius: 16, overflow: "hidden", marginBottom: 24 },
  generateBtnInner: { paddingVertical: 18, alignItems: "center" },
  generateBtnText: { color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  dayCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, borderRadius: 14, padding: 14 },
  dayBadge: { width: 48, height: 48, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  dayText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  typePill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  dayDuration: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" },
  dayDesc: { color: "#94A3B8", fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  dayIntensity: { color: "#475569", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  hiitCard: { borderRadius: 16, padding: 16, marginBottom: 20 },
  hiitRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  hiitStat: { flex: 1, borderRadius: 12, padding: 12, alignItems: "center" },
  hiitLabel: { color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 4 },
  hiitValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  hiitExTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  exPill: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  notesCard: { flexDirection: "row", borderRadius: 12, padding: 14, marginBottom: 16 },
  tipBullet: { width: 24, height: 24, borderRadius: 12, justifyContent: "center", alignItems: "center", flexShrink: 0 },
  emptyState: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 32 },
});
