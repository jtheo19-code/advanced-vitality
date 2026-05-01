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

  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState<3 | 4 | 5>(3);
  const [generating, setGenerating] = useState(false);

  const generateNutrition = useGenerateNutrition();

  function validate() {
    const cal = parseInt(calories);
    const pro = parseFloat(protein);
    const carb = parseFloat(carbs);
    const fatVal = parseFloat(fat);
    if (!cal || cal < 500 || cal > 10000) {
      Alert.alert("Invalid Calories", "Enter a calorie target between 500 and 10,000.");
      return null;
    }
    if (!pro || pro < 10) {
      Alert.alert("Invalid Protein", "Enter a protein amount of at least 10g.");
      return null;
    }
    if (!carb || carb < 0) {
      Alert.alert("Invalid Carbs", "Enter a carb amount.");
      return null;
    }
    if (!fatVal || fatVal < 5) {
      Alert.alert("Invalid Fat", "Enter a fat amount of at least 5g.");
      return null;
    }
    return { cal, pro, carb, fatVal };
  }

  async function handleGenerate() {
    if (!profile) return Alert.alert("Error", "Complete your profile first.");
    const vals = validate();
    if (!vals) return;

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
          customCalories: vals.cal,
          customProtein: vals.pro,
          customCarbs: vals.carb,
          customFat: vals.fatVal,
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
      Alert.alert("Error", err?.message ?? "Failed to generate plan. Check your connection and try again.");
    } finally {
      setGenerating(false);
    }
  }

  const calNum = parseInt(calories) || 0;
  const proNum = parseFloat(protein) || 0;
  const carbNum = parseFloat(carbs) || 0;
  const fatNum = parseFloat(fat) || 0;
  const macroCalCheck = proNum * 4 + carbNum * 4 + fatNum * 9;
  const calDiff = calNum > 0 ? Math.abs(calNum - macroCalCheck) : 0;
  const showCalWarning = calNum > 0 && macroCalCheck > 0 && calDiff > 50;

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
          <Feather name="arrow-left" size={20} color="#94A3B8" />
          <Text style={styles.backText}>Nutrition</Text>
        </Pressable>

        <Text style={styles.title}>Custom Macros</Text>
        <Text style={styles.subtitle}>
          Enter your exact daily targets and we'll build meals around them.
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={styles.cardTitle}>Daily Macro Targets</Text>

          <MacroInput
            label="Calories"
            unit="kcal"
            value={calories}
            onChange={setCalories}
            placeholder="e.g. 1800"
            keyboardType="number-pad"
            color="#F1F5F9"
          />
          <MacroInput
            label="Protein"
            unit="g"
            value={protein}
            onChange={setProtein}
            placeholder="e.g. 150"
            keyboardType="decimal-pad"
            color="#3B82F6"
          />
          <MacroInput
            label="Carbohydrates"
            unit="g"
            value={carbs}
            onChange={setCarbs}
            placeholder="e.g. 180"
            keyboardType="decimal-pad"
            color="#F59E0B"
          />
          <MacroInput
            label="Fat"
            unit="g"
            value={fat}
            onChange={setFat}
            placeholder="e.g. 65"
            keyboardType="decimal-pad"
            color="#EF4444"
            last
          />

          {showCalWarning && (
            <View style={styles.warningRow}>
              <Feather name="alert-circle" size={13} color="#F59E0B" />
              <Text style={styles.warningText}>
                Your macros add up to ~{Math.round(macroCalCheck)} kcal but you entered {calNum} kcal.
              </Text>
            </View>
          )}

          {calNum > 0 && proNum > 0 && carbNum > 0 && fatNum > 0 && !showCalWarning && (
            <View style={styles.summaryRow}>
              <View style={styles.summaryChip}>
                <Text style={[styles.summaryChipVal, { color: "#3B82F6" }]}>{proNum}g</Text>
                <Text style={styles.summaryChipLabel}>P</Text>
              </View>
              <View style={styles.summaryChip}>
                <Text style={[styles.summaryChipVal, { color: "#F59E0B" }]}>{carbNum}g</Text>
                <Text style={styles.summaryChipLabel}>C</Text>
              </View>
              <View style={styles.summaryChip}>
                <Text style={[styles.summaryChipVal, { color: "#EF4444" }]}>{fatNum}g</Text>
                <Text style={styles.summaryChipLabel}>F</Text>
              </View>
              <View style={[styles.summaryChip, { flex: 1.5 }]}>
                <Text style={[styles.summaryChipVal, { color: "#10B981" }]}>{calNum}</Text>
                <Text style={styles.summaryChipLabel}>kcal</Text>
              </View>
            </View>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={styles.cardTitle}>Meals Per Day</Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
            {([3, 4, 5] as const).map(n => (
              <Pressable
                key={n}
                onPress={() => setMealsPerDay(n)}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 12,
                  alignItems: "center",
                  backgroundColor: mealsPerDay === n ? "#3B82F6" : colors.background,
                  borderWidth: 1.5,
                  borderColor: mealsPerDay === n ? "#3B82F6" : "#1E293B",
                }}
              >
                <Text style={{
                  color: mealsPerDay === n ? "#FFFFFF" : "#64748B",
                  fontSize: 16,
                  fontFamily: mealsPerDay === n ? "Inter_700Bold" : "Inter_500Medium",
                }}>
                  {n}
                </Text>
                <Text style={{
                  color: mealsPerDay === n ? "#DBEAFE" : "#475569",
                  fontSize: 11,
                  fontFamily: "Inter_400Regular",
                  marginTop: 2,
                }}>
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
          AI will build meals that hit your exact targets. No macro math — just real food.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function MacroInput({
  label, unit, value, onChange, placeholder, keyboardType, color, last,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  keyboardType: "number-pad" | "decimal-pad";
  color: string;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={[styles.inputRow, !last && styles.inputRowBorder]}>
      <View style={[styles.inputColorBar, { backgroundColor: color }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.inputLabel}>{label}</Text>
      </View>
      <View style={styles.inputWrapper}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.background, color: "#F1F5F9" }]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor="#334155"
          keyboardType={keyboardType}
          returnKeyType="done"
          maxLength={7}
        />
        <Text style={styles.inputUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 20 },
  backText: { color: "#94A3B8", fontSize: 14, fontFamily: "Inter_500Medium" },
  title: { color: "#F1F5F9", fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 6 },
  subtitle: { color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 24 },
  card: { borderRadius: 16, padding: 16, marginBottom: 16 },
  cardTitle: { color: "#94A3B8", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 14 },
  inputRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 12 },
  inputRowBorder: { borderBottomWidth: 1, borderBottomColor: "#0F1626" },
  inputColorBar: { width: 3, height: 28, borderRadius: 2 },
  inputLabel: { color: "#F1F5F9", fontSize: 15, fontFamily: "Inter_500Medium" },
  inputWrapper: { flexDirection: "row", alignItems: "center", gap: 6 },
  input: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 16, fontFamily: "Inter_600SemiBold", minWidth: 90, textAlign: "right", borderWidth: 1, borderColor: "#1E293B" },
  inputUnit: { color: "#475569", fontSize: 13, fontFamily: "Inter_500Medium", minWidth: 30 },
  warningRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: "#F59E0B10", borderRadius: 10, padding: 10, marginTop: 12 },
  warningText: { color: "#F59E0B", fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 },
  summaryRow: { flexDirection: "row", gap: 8, marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: "#1E293B" },
  summaryChip: { flex: 1, backgroundColor: "#0F1626", borderRadius: 10, paddingVertical: 8, alignItems: "center" },
  summaryChipVal: { fontSize: 15, fontFamily: "Inter_700Bold" },
  summaryChipLabel: { color: "#475569", fontSize: 10, fontFamily: "Inter_500Medium", marginTop: 1 },
  generateBtn: { backgroundColor: "#3B82F6", borderRadius: 16, paddingVertical: 16, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  generateBtnText: { color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  hint: { color: "#475569", fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
