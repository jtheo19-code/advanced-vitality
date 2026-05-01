import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useGenerateWorkout } from "@workspace/api-client-react";

const DAYS_OPTIONS = [3, 4, 5, 6];
const EQUIPMENT_OPTIONS = [
  { key: "full_gym", label: "Full Gym", icon: "zap" },
  { key: "home_gym", label: "Home Gym", icon: "home" },
  { key: "bodyweight", label: "Bodyweight", icon: "user" },
];

export default function WorkoutsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, activeWorkout, setActiveWorkout, userId } = useApp();
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState(profile?.daysPerWeek ?? 4);
  const [selectedEquipment, setSelectedEquipment] = useState(profile?.equipment ?? "full_gym");
  const [expandedDay, setExpandedDay] = useState<number | null>(0);

  const generateWorkout = useGenerateWorkout({
    mutation: {
      onSuccess: async (data) => {
        await setActiveWorkout(data as any);
        setShowModal(false);
      },
      onError: () => {
        Alert.alert("Error", "Failed to generate workout. Please try again.");
      },
    },
  });

  function handleGenerate() {
    if (!profile) return;
    generateWorkout.mutate({
      data: {
        userId: userId ?? "",
        age: profile.age,
        sex: profile.sex,
        weightLbs: profile.weightLbs,
        bodyFatPercent: profile.bodyFatPercent,
        goal: profile.goal,
        activityLevel: profile.activityLevel,
        daysPerWeek: selectedDays,
        equipment: selectedEquipment as "full_gym" | "home_gym" | "bodyweight",
      },
    });
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <View>
            <Text style={styles.screenTitle}>Workouts</Text>
            {activeWorkout && (
              <Text style={{ color: "#8EAAA7", fontSize: 13, fontFamily: "Inter_400Regular" }}>
                {activeWorkout.daysPerWeek} days/week · {activeWorkout.durationWeeks} weeks
              </Text>
            )}
          </View>
          <Pressable
            onPress={() => setShowModal(true)}
            style={({ pressed }) => [styles.newProgramBtn, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Feather name="zap" size={14} color="#14B8A6" />
            <Text style={styles.newProgramBtnText}>New</Text>
          </Pressable>
        </View>

        {!activeWorkout ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <LinearGradient
              colors={["#073B3522", "#14B8A600"]}
              style={{ position: "absolute", inset: 0, borderRadius: 16 }}
            />
            <Feather name="activity" size={40} color="#14B8A6" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Workout Program</Text>
            <Text style={styles.emptySubtitle}>
              Let AI build you a personalized workout program based on your goals, schedule, and equipment.
            </Text>
            <Pressable
              onPress={() => setShowModal(true)}
              style={({ pressed }) => [styles.primaryBtn, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Text style={styles.primaryBtnText}>Generate My Program</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <LinearGradient
              colors={["#073B35", "#0C1918"]}
              style={[styles.programHeader, { borderRadius: 16, padding: 20, marginBottom: 16 }]}
            >
              <Text style={{ color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
                Active Program
              </Text>
              <Text style={{ color: "#FFFFFF", fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 6 }}>
                {activeWorkout.name}
              </Text>
              <Text style={{ color: "#8EAAA7", fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 }}>
                {activeWorkout.description}
              </Text>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={styles.programStat}>
                  <Text style={{ color: "#FFFFFF", fontSize: 18, fontFamily: "Inter_700Bold" }}>{activeWorkout.daysPerWeek}</Text>
                  <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular" }}>Days/Week</Text>
                </View>
                <View style={styles.programStat}>
                  <Text style={{ color: "#FFFFFF", fontSize: 18, fontFamily: "Inter_700Bold" }}>{activeWorkout.durationWeeks}</Text>
                  <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular" }}>Weeks</Text>
                </View>
                <View style={styles.programStat}>
                  <Text style={{ color: "#FFFFFF", fontSize: 18, fontFamily: "Inter_700Bold" }}>
                    {activeWorkout.days?.reduce((acc: number, d: any) => acc + (d.exercises?.length || 0), 0)}
                  </Text>
                  <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular" }}>Exercises</Text>
                </View>
              </View>
            </LinearGradient>

            {activeWorkout.days?.map((day: any, idx: number) => (
              <Pressable
                key={idx}
                onPress={() => setExpandedDay(expandedDay === idx ? null : idx)}
                style={[styles.dayCard, { backgroundColor: colors.card }]}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#14B8A6", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase" }}>
                      {day.day}
                    </Text>
                    <Text style={{ color: "#F0FDFA", fontSize: 16, fontFamily: "Inter_700Bold", marginTop: 2 }}>
                      {day.name}
                    </Text>
                    <Text style={{ color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                      {day.focus} · {day.exercises?.length || 0} exercises
                    </Text>
                  </View>
                  <Feather
                    name={expandedDay === idx ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#8EAAA7"
                  />
                </View>

                {expandedDay === idx && day.exercises?.map((ex: any, i: number) => (
                  <View key={i} style={[styles.exerciseRow, { backgroundColor: colors.cardElevated }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: "#F0FDFA", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>{ex.name}</Text>
                      {ex.notes && (
                        <Text style={{ color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>{ex.notes}</Text>
                      )}
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={{ color: "#14B8A6", fontSize: 13, fontFamily: "Inter_700Bold" }}>
                        {ex.sets}×{ex.reps}
                      </Text>
                      <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular" }}>{ex.rest}</Text>
                    </View>
                  </View>
                ))}
              </Pressable>
            ))}

            {activeWorkout.tips && activeWorkout.tips.length > 0 && (
              <View style={[styles.tipsCard, { backgroundColor: colors.card }]}>
                <Text style={styles.tipsTitle}>Program Tips</Text>
                {activeWorkout.tips.map((tip: string, i: number) => (
                  <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 6 }}>
                    <Text style={{ color: "#22C55E", marginTop: 1 }}>•</Text>
                    <Text style={{ color: "#8EAAA7", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 }}>{tip}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        <Pressable
          onPress={() => router.push("/cardio")}
          style={{ marginTop: 8, marginBottom: 20, borderRadius: 16, overflow: "hidden" }}
        >
          <LinearGradient
            colors={["#062A27", "#073B35"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flexDirection: "row", alignItems: "center", padding: 18, gap: 14 }}
          >
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: "#14B8A622", justifyContent: "center", alignItems: "center" }}>
              <Feather name="activity" size={24} color="#14B8A6" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#F0FDFA", fontSize: 16, fontFamily: "Inter_700Bold" }}>Cardio Plan</Text>
              <Text style={{ color: "#5EEAD4", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                Zone 2 · HIIT · Steps · LISS
              </Text>
            </View>
            <View style={{ backgroundColor: "#22C55E22", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 }}>
              <Text style={{ color: "#22C55E", fontSize: 12, fontFamily: "Inter_700Bold" }}>AI Plan</Text>
            </View>
          </LinearGradient>
        </Pressable>
      </ScrollView>

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={styles.modalTitle}>Generate Workout</Text>
            <Pressable onPress={() => setShowModal(false)}>
              <Feather name="x" size={22} color="#8EAAA7" />
            </Pressable>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
            <Text style={styles.optionLabel}>Days Per Week</Text>
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}>
              {DAYS_OPTIONS.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setSelectedDays(d)}
                  style={[styles.optionChip, selectedDays === d && styles.optionChipSelected, { flex: 1 }]}
                >
                  <Text style={[styles.optionChipText, selectedDays === d && styles.optionChipTextSelected]}>
                    {d}x
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.optionLabel}>Equipment</Text>
            <View style={{ gap: 10, marginBottom: 32 }}>
              {EQUIPMENT_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.key}
                  onPress={() => setSelectedEquipment(opt.key as "full_gym" | "home_gym" | "bodyweight")}
                  style={[styles.equipmentOption, { backgroundColor: colors.card }, selectedEquipment === opt.key && styles.equipmentOptionSelected]}
                >
                  <Feather name={opt.icon as any} size={20} color={selectedEquipment === opt.key ? "#14B8A6" : "#8EAAA7"} />
                  <Text style={[styles.equipmentLabel, selectedEquipment === opt.key && { color: "#14B8A6" }]}>
                    {opt.label}
                  </Text>
                  {selectedEquipment === opt.key && (
                    <Feather name="check-circle" size={18} color="#14B8A6" style={{ marginLeft: "auto" }} />
                  )}
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={handleGenerate}
              disabled={generateWorkout.isPending || !profile}
              style={[styles.primaryBtn, (generateWorkout.isPending || !profile) && { opacity: 0.6 }]}
            >
              {generateWorkout.isPending ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <ActivityIndicator color="#FFF" size="small" />
                  <Text style={styles.primaryBtnText}>Generating with AI...</Text>
                </View>
              ) : (
                <Text style={styles.primaryBtnText}>Generate Program</Text>
              )}
            </Pressable>

            {!profile && (
              <Text style={{ color: "#EF4444", fontSize: 12, textAlign: "center", marginTop: 8, fontFamily: "Inter_400Regular" }}>
                Complete onboarding first to generate a program.
              </Text>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  screenTitle: { color: "#F0FDFA", fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 2 },
  newProgramBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#14B8A622", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  newProgramBtnText: { color: "#14B8A6", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emptyCard: { borderRadius: 16, padding: 32, alignItems: "center", overflow: "hidden", marginTop: 60 },
  emptyTitle: { color: "#F0FDFA", fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  emptySubtitle: { color: "#8EAAA7", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  primaryBtn: { backgroundColor: "#14B8A6", borderRadius: 14, paddingVertical: 16, paddingHorizontal: 24, alignItems: "center" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" },
  programHeader: {},
  programStat: { backgroundColor: "#FFFFFF11", borderRadius: 10, padding: 12, alignItems: "center", flex: 1 },
  dayCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  exerciseRow: { borderRadius: 10, padding: 12, marginTop: 10, flexDirection: "row", alignItems: "center" },
  tipsCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  tipsTitle: { color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1 },
  modalTitle: { color: "#F0FDFA", fontSize: 18, fontFamily: "Inter_700Bold" },
  optionLabel: { color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 },
  optionChip: { padding: 12, borderRadius: 10, backgroundColor: "#0C1918", alignItems: "center", borderWidth: 1, borderColor: "#1B3533" },
  optionChipSelected: { backgroundColor: "#14B8A622", borderColor: "#14B8A6" },
  optionChipText: { color: "#8EAAA7", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  optionChipTextSelected: { color: "#14B8A6" },
  equipmentOption: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: "#1B3533" },
  equipmentOptionSelected: { borderColor: "#14B8A6" },
  equipmentLabel: { color: "#8EAAA7", fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
