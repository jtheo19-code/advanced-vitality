import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function MacroBar({ label, current, target, color }: { label: string; current: number; target: number; color: string }) {
  const pct = target > 0 ? Math.min(current / target, 1) : 0;
  return (
    <View style={{ marginBottom: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
        <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" }}>{label}</Text>
        <Text style={{ color: "#0F172A", fontSize: 12, fontFamily: "Inter_600SemiBold" }}>
          {current}g / {target}g
        </Text>
      </View>
      <View style={{ height: 6, backgroundColor: "#D1E9E6", borderRadius: 3 }}>
        <View style={{ height: 6, backgroundColor: color, borderRadius: 3, width: `${pct * 100}%` }} />
      </View>
    </View>
  );
}

function QuickAction({ icon, label, onPress, color }: { icon: string; label: string; onPress: () => void; color: string }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickAction,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: color + "22" }]}>
        <Feather name={icon as any} size={20} color={color} />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </Pressable>
  );
}

function StatItem({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  return (
    <View style={[styles.statItem, { backgroundColor: "#FFFFFF" }]}>
      <Feather name={icon as any} size={16} color={color} />
      <Text style={{ color: "#0F172A", fontSize: 16, fontFamily: "Inter_700Bold", marginTop: 6 }}>{value}</Text>
      <Text style={{ color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 }}>{label}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, nutritionPlan, activeWorkout, isOnboarded, isAuthorized, isLoading } = useApp();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthorized) {
      router.replace("/access");
    } else if (!isOnboarded) {
      router.replace("/onboarding");
    }
  }, [isAuthorized, isOnboarded, isLoading]);

  if (isLoading || !isAuthorized || !isOnboarded) return null;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const todayWorkout = activeWorkout?.days?.[0];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 100,
        paddingHorizontal: 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ marginBottom: 24 }}>
        <Text style={styles.date}>{today}</Text>
        <Text style={styles.greeting}>
          {greeting()}, {profile?.name?.split(" ")[0] || "Athlete"} 👋
        </Text>
      </View>

      <LinearGradient
        colors={["#0891B2", "#06B6D4"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.calorieCard}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View>
            <Text style={styles.calorieLabel}>Daily Target</Text>
            <Text style={styles.calorieValue}>
              {nutritionPlan?.calories ?? "—"}{" "}
              <Text style={{ fontSize: 16, fontFamily: "Inter_400Regular" }}>kcal</Text>
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: "Inter_400Regular" }}>Goal</Text>
            <Text style={{ color: "#FFFFFF", fontSize: 14, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" }}>
              {profile?.goal?.replace("_", " ") || "—"}
            </Text>
          </View>
        </View>

        {nutritionPlan && (
          <View style={{ marginTop: 16 }}>
            <MacroBar label="Protein" current={0} target={nutritionPlan.protein} color="#06B6D4" />
            <MacroBar label="Carbs" current={0} target={nutritionPlan.carbs} color="#F59E0B" />
            <MacroBar label="Fat" current={0} target={nutritionPlan.fat} color="#EF4444" />
          </View>
        )}

        {!nutritionPlan && (
          <Pressable
            onPress={() => router.push("/(tabs)/nutrition")}
            style={styles.generateBtn}
          >
            <Text style={styles.generateBtnText}>Generate Nutrition Plan →</Text>
          </Pressable>
        )}
      </LinearGradient>

      {activeWorkout ? (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <Text style={styles.cardTitle}>Current Program</Text>
            <View style={[styles.badge, { backgroundColor: "#22C55E22" }]}>
              <Text style={{ color: "#22C55E", fontSize: 11, fontFamily: "Inter_600SemiBold" }}>ACTIVE</Text>
            </View>
          </View>
          <Text style={styles.workoutName}>{activeWorkout.name}</Text>
          <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4 }}>
            {activeWorkout.daysPerWeek} days/week · {activeWorkout.durationWeeks} weeks
          </Text>
          {todayWorkout && (
            <View style={[styles.todayWorkout, { backgroundColor: colors.cardElevated }]}>
              <Text style={{ color: "#06B6D4", fontSize: 12, fontFamily: "Inter_600SemiBold" }}>TODAY</Text>
              <Text style={{ color: "#0F172A", fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 2 }}>
                {todayWorkout.name}
              </Text>
              <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" }}>
                {todayWorkout.focus} · {todayWorkout.exercises?.length || 0} exercises
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={styles.cardTitle}>No Active Program</Text>
          <Text style={{ color: "#64748B", fontSize: 13, marginTop: 4, fontFamily: "Inter_400Regular" }}>
            Generate an AI-powered workout program tailored to your goals.
          </Text>
          <Pressable
            onPress={() => router.push("/(tabs)/workouts")}
            style={[styles.generateBtn, { marginTop: 12 }]}
          >
            <Text style={styles.generateBtnText}>Build My Program →</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.statsRow}>
        <StatItem label="Weight" value={profile?.weightLbs ? `${profile.weightLbs} lbs` : "—"} icon="target" color="#06B6D4" />
        <StatItem label="Body Fat" value={profile?.bodyFatPercent ? `${profile.bodyFatPercent}%` : "—"} icon="percent" color="#F59E0B" />
        <StatItem label="Days/Week" value={profile?.daysPerWeek ? `${profile.daysPerWeek}x` : "—"} icon="calendar" color="#22C55E" />
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Quick Actions</Text>
      <View style={styles.quickActions}>
        <QuickAction icon="camera" label="Add Photo" onPress={() => router.push("/(tabs)/progress")} color="#8B5CF6" />
        <QuickAction icon="search" label="Scan Food" onPress={() => router.push("/(tabs)/nutrition")} color="#06B6D4" />
        <QuickAction icon="activity" label="Labs" onPress={() => router.push("/labs")} color="#F59E0B" />
        <QuickAction icon="users" label="Community" onPress={() => router.push("/community")} color="#22C55E" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  date: { color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 4 },
  greeting: { color: "#0F172A", fontSize: 24, fontFamily: "Inter_700Bold" },
  calorieCard: { borderRadius: 16, padding: 20, marginBottom: 16 },
  calorieLabel: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 4 },
  calorieValue: { color: "#FFFFFF", fontSize: 36, fontFamily: "Inter_700Bold" },
  card: { borderRadius: 16, padding: 16, marginBottom: 16 },
  cardTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  workoutName: { color: "#0F172A", fontSize: 18, fontFamily: "Inter_700Bold", marginTop: 4 },
  todayWorkout: { borderRadius: 12, padding: 12, marginTop: 12 },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  generateBtn: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14, marginTop: 8, alignSelf: "flex-start" },
  generateBtnText: { color: "#FFFFFF", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  sectionTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  statItem: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center" },
  quickActions: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  quickAction: { flex: 1, minWidth: "45%", backgroundColor: "#FFFFFF", borderRadius: 12, padding: 16, alignItems: "center" },
  quickActionIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center", marginBottom: 8 },
  quickActionLabel: { color: "#0F172A", fontSize: 13, fontFamily: "Inter_500Medium" },
});
