import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { useGenerateNutrition } from "@workspace/api-client-react";

export default function CustomMacrosScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, setNutritionPlan, setDailyMealPlan, userId } = useApp();

  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState<3 | 4 | 5>(3);
  const [generating, setGenerating] = useState(false);

  const generateNutrition = useGenerateNutrition();

  const proNum = parseFloat(protein) || 0;
  const carbNum = parseFloat(carbs) || 0;
  const fatNum = parseFloat(fat) || 0;
  const derivedCalories = Math.round(proNum * 4 + carbNum * 4 + fatNum * 9);

  function validate() {
    if (!proNum || proNum < 10) {
      Alert.alert("Missing Protein", "Enter a protein amount of at least 10g.");
      return false;
    }
    if (!carbNum) {
      Alert.alert("Missing Carbs", "Enter your carb target.");
      return false;
    }
    if (!fatNum || fatNum < 5) {
      Alert.alert("Missing Fat", "Enter a fat amount of at least 5g.");
      return false;
    }
    return true;
  }

  async function handleGenerate() {
    if (!profile) return Alert.alert("Error", "Complete your profile first.");
    if (!validate()) return;

    setGenerating(true);
    try {
      const data = await generateNutrition.mutateAsync({
        data: {
          userId: userId ?? "",
          age: profile.age,
          sex: profile.sex,
          weightLbs: profile.weightLbs,
          heightFt: profile.heightFt,
          heightIn: profile.heightIn,
          bodyFatPercent: profile.bodyFatPercent,
          goal: profile.goal,
          activityLevel: profile.activityLevel,
          mealsPerDay,
          customCalories: derivedCalories,
          customProtein: proNum,
          customCarbs: carbNum,
          customFat: fatNum,
        },
      });
      await setNutritionPlan(data as any);
      if ((data as any).meals && Array.isArray((data as any).meals)) {
        await setDailyMealPlan({
          meals: (data as any).meals,
          totalCalories: (data as any).calories,
          totalProtein: (data as any).protein,
          totalCarbs: (data as any).carbs,
          totalFat: (data as any).fat,
        });
      }
      router.back();
    } catch (err: any) {
      Alert.alert("Error", err?.message ?? "Failed to generate plan. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  const allFilled = proNum > 0 && carbNum > 0 && fatNum > 0;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 20,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#64748B" />
          <Text style={styles.backText}>Nutrition</Text>
        </Pressable>

        <Text style={styles.title}>Custom Macros</Text>
        <Text style={styles.subtitle}>
          Enter your daily macro targets and we'll build a full meal plan around them.
        </Text>

        {/* Macro inputs */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.inputsGrid}>
            <MacroField
              label="Protein"
              unit="g"
              value={protein}
              onChange={setProtein}
              placeholder="150"
              color="#06B6D4"
            />
            <MacroField
              label="Carbs"
              unit="g"
              value={carbs}
              onChange={setCarbs}
              placeholder="180"
              color="#F59E0B"
            />
            <MacroField
              label="Fat"
              unit="g"
              value={fat}
              onChange={setFat}
              placeholder="65"
              color="#EF4444"
            />
          </View>

          {/* Auto-calculated calories */}
          <View style={[styles.calorieRow, { backgroundColor: colors.background }]}>
            <Feather name="zap" size={14} color="#22C55E" />
            <Text style={styles.calorieLabel}>Calculated Calories</Text>
            <Text style={styles.calorieValue}>
              {allFilled ? `${derivedCalories} kcal` : "— kcal"}
            </Text>
          </View>
        </View>

        {/* Meals per day */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={styles.cardSectionLabel}>Meals Per Day</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {([3, 4, 5] as const).map(n => (
              <Pressable
                key={n}
                onPress={() => setMealsPerDay(n)}
                style={[
                  styles.mealCountBtn,
                  mealsPerDay === n
                    ? { backgroundColor: "#06B6D4", borderColor: "#06B6D4" }
                    : { backgroundColor: colors.background, borderColor: "#1E293B" },
                ]}
              >
                <Text style={[
                  styles.mealCountNum,
                  { color: mealsPerDay === n ? "#FFFFFF" : "#64748B" },
                ]}>
                  {n}
                </Text>
                <Text style={[
                  styles.mealCountLabel,
                  { color: mealsPerDay === n ? "#CFFAFE" : "#64748B" },
                ]}>
                  meals
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleGenerate}
          disabled={generating}
          style={[styles.generateBtn, generating && { opacity: 0.7 }]}
        >
          {generating ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.generateBtnText}>Building your meal plan...</Text>
            </View>
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Feather name="zap" size={17} color="#FFFFFF" />
              <Text style={styles.generateBtnText}>Generate Meal Plan</Text>
            </View>
          )}
        </Pressable>

        <Text style={styles.hint}>
          Calories are calculated automatically from your macros.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function MacroField({
  label, unit, value, onChange, placeholder, color,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  color: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.macroField}>
      <Text style={[styles.macroFieldLabel, { color }]}>{label}</Text>
      <View style={[styles.macroInputWrapper, { backgroundColor: colors.background, borderColor: "#1E293B" }]}>
        <TextInput
          style={[styles.macroInput, { color: "#0F172A" }]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          keyboardType="decimal-pad"
          returnKeyType="done"
          maxLength={6}
        />
        <Text style={styles.macroUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 20 },
  backText: { color: "#64748B", fontSize: 14, fontFamily: "Inter_500Medium" },
  title: { color: "#0F172A", fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 6 },
  subtitle: { color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 24 },
  card: { borderRadius: 16, padding: 16, marginBottom: 16 },
  cardSectionLabel: { color: "#64748B", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 14 },
  inputsGrid: { flexDirection: "row", gap: 12, marginBottom: 14 },
  macroField: { flex: 1, gap: 8 },
  macroFieldLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  macroInputWrapper: { borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 10, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 4 },
  macroInput: { flex: 1, fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center", minWidth: 0 },
  macroUnit: { color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium", alignSelf: "flex-end", paddingBottom: 2 },
  calorieRow: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11 },
  calorieLabel: { color: "#64748B", fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  calorieValue: { color: "#22C55E", fontSize: 16, fontFamily: "Inter_700Bold" },
  mealCountBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: "center", borderWidth: 1.5 },
  mealCountNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
  mealCountLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  generateBtn: { backgroundColor: "#06B6D4", borderRadius: 16, paddingVertical: 17, alignItems: "center", justifyContent: "center", marginBottom: 14, marginTop: 4 },
  generateBtnText: { color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  hint: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
