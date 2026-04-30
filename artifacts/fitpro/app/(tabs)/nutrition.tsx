import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import {
  useGenerateNutrition,
  useRefreshDailyMeals,
} from "@workspace/api-client-react";

export default function NutritionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    profile, nutritionPlan, setNutritionPlan, clearNutritionPlan,
    dailyMealPlan, setDailyMealPlan, recentFoods,
    userId,
  } = useApp();

  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);
  const [mealsPerDay, setMealsPerDay] = useState<3 | 4 | 5>(5);

  const [useCustom, setUseCustom] = useState(false);
  const [customCalories, setCustomCalories] = useState("");
  const [customProtein, setCustomProtein] = useState("");
  const [customCarbs, setCustomCarbs] = useState("");
  const [customFat, setCustomFat] = useState("");

  const generateNutrition = useGenerateNutrition();

  const refreshMeals = useRefreshDailyMeals({
    mutation: {
      onSuccess: async (data: any) => {
        await setDailyMealPlan(data);
        setRefreshing(false);
        setExpandedMeal(null);
      },
      onError: () => {
        setRefreshing(false);
        Alert.alert("Error", "Failed to refresh meal plan.");
      },
    },
  });

  async function handleGeneratePlan() {
    if (!profile) return Alert.alert("Error", "Complete your profile first.");
    if (useCustom) {
      const cal = parseInt(customCalories);
      const pro = parseFloat(customProtein);
      const carb = parseFloat(customCarbs);
      const fatVal = parseFloat(customFat);
      if (!cal || !pro || !carb || !fatVal) {
        return Alert.alert("Missing macros", "Please fill in all four custom macro fields.");
      }
    }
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
          ...(useCustom && customCalories && customProtein && customCarbs && customFat
            ? {
                customCalories: parseInt(customCalories),
                customProtein: parseFloat(customProtein),
                customCarbs: parseFloat(customCarbs),
                customFat: parseFloat(customFat),
              }
            : {}),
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
      setExpandedMeal(null);
    } catch (err: any) {
      Alert.alert("Error", err?.message ?? "Failed to generate nutrition plan. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function handleRefreshMeals() {
    if (!nutritionPlan || !userId) return;
    setRefreshing(true);
    refreshMeals.mutate({
      data: {
        userId,
        calories: nutritionPlan.calories,
        protein: nutritionPlan.protein,
        carbs: nutritionPlan.carbs,
        fat: nutritionPlan.fat,
        goal: profile?.goal ?? "maintain",
        avoidFoods: recentFoods.slice(0, 20),
        age: profile?.age,
        sex: profile?.sex,
        mealsPerDay,
      },
    });
  }

  const meals = dailyMealPlan?.meals ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Nutrition</Text>

        {/* Macro Targets Card */}
        {nutritionPlan && (
          <View style={[styles.macroCard, { backgroundColor: colors.card }]}>
            <Text style={styles.cardLabel}>Your Daily Targets</Text>
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6, marginBottom: 12 }}>
              <Text style={styles.bigNumber}>{nutritionPlan.calories}</Text>
              <Text style={{ color: "#64748B", fontSize: 14, fontFamily: "Inter_500Medium" }}>kcal / day</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <MacroChip label="Protein" value={nutritionPlan.protein} color="#3B82F6" unit="g" />
              <MacroChip label="Carbs" value={nutritionPlan.carbs} color="#F59E0B" unit="g" />
              <MacroChip label="Fat" value={nutritionPlan.fat} color="#EF4444" unit="g" />
            </View>
            {nutritionPlan.tdee != null && (
              <Text style={{ color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 10 }}>
                TDEE: {nutritionPlan.tdee} kcal · {(nutritionPlan.deficit ?? 0) < 0 ? `${Math.abs(nutritionPlan.deficit ?? 0)} kcal deficit` : (nutritionPlan.deficit ?? 0) > 0 ? `${nutritionPlan.deficit} kcal surplus` : "maintenance"}
              </Text>
            )}
          </View>
        )}

        {/* Custom Macros Toggle */}
        <Pressable
          onPress={() => setUseCustom(v => !v)}
          style={[styles.toggleRow, { backgroundColor: colors.card }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
              Use Custom Macros
            </Text>
            <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
              {useCustom ? "Entering your own targets" : "Auto-calculated from your profile"}
            </Text>
          </View>
          <View style={[styles.toggle, { backgroundColor: useCustom ? "#3B82F6" : "#1E293B" }]}>
            <View style={[styles.toggleThumb, { transform: [{ translateX: useCustom ? 18 : 2 }] }]} />
          </View>
        </Pressable>

        {useCustom && (
          <View style={[styles.customMacroCard, { backgroundColor: colors.card }]}>
            <Text style={styles.customMacroTitle}>Enter Your Macro Targets</Text>
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.macroInputLabel}>Calories</Text>
                <TextInput
                  style={[styles.macroInput, { backgroundColor: colors.background, color: "#F1F5F9" }]}
                  placeholder="e.g. 2000"
                  placeholderTextColor="#475569"
                  keyboardType="number-pad"
                  value={customCalories}
                  onChangeText={setCustomCalories}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.macroInputLabel}>Protein (g)</Text>
                <TextInput
                  style={[styles.macroInput, { backgroundColor: colors.background, color: "#F1F5F9" }]}
                  placeholder="e.g. 150"
                  placeholderTextColor="#475569"
                  keyboardType="decimal-pad"
                  value={customProtein}
                  onChangeText={setCustomProtein}
                />
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.macroInputLabel}>Carbs (g)</Text>
                <TextInput
                  style={[styles.macroInput, { backgroundColor: colors.background, color: "#F1F5F9" }]}
                  placeholder="e.g. 200"
                  placeholderTextColor="#475569"
                  keyboardType="decimal-pad"
                  value={customCarbs}
                  onChangeText={setCustomCarbs}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.macroInputLabel}>Fat (g)</Text>
                <TextInput
                  style={[styles.macroInput, { backgroundColor: colors.background, color: "#F1F5F9" }]}
                  placeholder="e.g. 65"
                  placeholderTextColor="#475569"
                  keyboardType="decimal-pad"
                  value={customFat}
                  onChangeText={setCustomFat}
                />
              </View>
            </View>
          </View>
        )}

        {/* Meals per day */}
        <View style={{ marginBottom: 14 }}>
          <Text style={{ color: "#94A3B8", fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 }}>
            Meals per day
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {([3, 4, 5] as const).map(n => (
              <Pressable
                key={n}
                onPress={() => setMealsPerDay(n)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: mealsPerDay === n ? "#3B82F6" : colors.card,
                  borderWidth: 1,
                  borderColor: mealsPerDay === n ? "#3B82F6" : "#1E293B",
                }}
              >
                <Text style={{
                  color: mealsPerDay === n ? "#FFFFFF" : "#94A3B8",
                  fontSize: 15,
                  fontFamily: mealsPerDay === n ? "Inter_700Bold" : "Inter_500Medium",
                }}>
                  {n} meals
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Generate / Meal Plan */}
        {!nutritionPlan ? (
          <Pressable
            onPress={handleGeneratePlan}
            disabled={generating || !profile}
            style={[styles.generateBtn, (generating || !profile) && { opacity: 0.6 }]}
          >
            {generating ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <ActivityIndicator color="#3B82F6" size="small" />
                <Text style={styles.generateBtnText}>Building your plan with AI...</Text>
              </View>
            ) : (
              <>
                <Feather name="zap" size={16} color="#3B82F6" />
                <Text style={styles.generateBtnText}>Generate My Nutrition Plan</Text>
              </>
            )}
          </Pressable>
        ) : (
          <>
            {useCustom && (
              <Pressable
                onPress={handleGeneratePlan}
                disabled={generating}
                style={[styles.applyCustomBtn, generating && { opacity: 0.6 }]}
              >
                {generating ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <ActivityIndicator color="#F59E0B" size="small" />
                    <Text style={styles.applyCustomBtnText}>Rebuilding with your macros...</Text>
                  </View>
                ) : (
                  <>
                    <Feather name="check-circle" size={15} color="#F59E0B" />
                    <Text style={styles.applyCustomBtnText}>Apply Custom Macros & Regenerate</Text>
                  </>
                )}
              </Pressable>
            )}
          <View style={{ marginBottom: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <Text style={styles.sectionTitle}>Today's {mealsPerDay}-Meal Plan</Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Pressable
                  onPress={clearNutritionPlan}
                  style={styles.resetBtn}
                >
                  <Feather name="rotate-ccw" size={12} color="#64748B" />
                  <Text style={styles.resetBtnText}>Reset</Text>
                </Pressable>
                <Pressable
                  onPress={handleRefreshMeals}
                  disabled={refreshing}
                  style={[styles.refreshBtn, refreshing && { opacity: 0.6 }]}
                >
                  {refreshing ? (
                    <ActivityIndicator color="#10B981" size="small" />
                  ) : (
                    <>
                      <Feather name="refresh-cw" size={13} color="#10B981" />
                      <Text style={styles.refreshBtnText}>New Meals</Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>

            {dailyMealPlan?.varietyNote && (
              <View style={[styles.varietyBanner, { backgroundColor: "#10B98111" }]}>
                <Feather name="activity" size={14} color="#10B981" />
                <Text style={styles.varietyBannerText}>{dailyMealPlan.varietyNote}</Text>
              </View>
            )}

            {meals.length === 0 && !refreshing && (
              <View style={[styles.emptyMeals, { backgroundColor: colors.card }]}>
                <Feather name="coffee" size={28} color="#1E2D44" />
                <Text style={{ color: "#64748B", fontFamily: "Inter_500Medium", fontSize: 13, marginTop: 8 }}>
                  No meal plan yet — tap "New Meals" to generate one
                </Text>
              </View>
            )}

            {meals.map((meal: any) => {
              const isExpanded = expandedMeal === meal.name;
              const foods: any[] = Array.isArray(meal.foods) ? meal.foods : [];
              const foodsAreObjects = foods.length > 0 && typeof foods[0] === "object";
              return (
                <Pressable
                  key={meal.name}
                  onPress={() => setExpandedMeal(isExpanded ? null : meal.name)}
                  style={[styles.mealCard, { backgroundColor: colors.card }]}
                >
                  <View style={styles.mealCardHeader}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Text style={styles.mealCardName}>{meal.name}</Text>
                        <Text style={styles.mealCardTime}>{meal.time}</Text>
                      </View>
                      <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
                        <Text style={styles.mealMacro}>{meal.calories} kcal</Text>
                        <Text style={[styles.mealMacro, { color: "#3B82F6" }]}>P {meal.protein}g</Text>
                        <Text style={[styles.mealMacro, { color: "#F59E0B" }]}>C {meal.carbs}g</Text>
                        <Text style={[styles.mealMacro, { color: "#EF4444" }]}>F {meal.fat}g</Text>
                      </View>
                    </View>
                    <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color="#64748B" />
                  </View>

                  {isExpanded && (
                    <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
                      {foods.map((food: any, idx: number) => (
                        <View key={idx} style={styles.foodRow}>
                          <View style={styles.foodDot} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.foodItem}>
                              {foodsAreObjects ? food.item : food}
                            </Text>
                            {foodsAreObjects && food.portion && (
                              <Text style={styles.foodPortion}>{food.portion}</Text>
                            )}
                          </View>
                          {foodsAreObjects && (
                            <Text style={styles.foodCalories}>{food.calories} kcal</Text>
                          )}
                        </View>
                      ))}

                      {meal.microbiomeTip && (
                        <View style={[styles.microbiomeTip, { backgroundColor: "#10B98108" }]}>
                          <Feather name="heart" size={11} color="#10B981" />
                          <Text style={styles.microbiomeTipText}>{meal.microbiomeTip}</Text>
                        </View>
                      )}
                    </View>
                  )}
                </Pressable>
              );
            })}

            {nutritionPlan?.notes && nutritionPlan.notes.length > 0 && (
              <View style={[styles.notesCard, { backgroundColor: colors.card }]}>
                <Text style={{ color: "#94A3B8", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
                  Nutrition Notes
                </Text>
                {nutritionPlan.notes.map((note: string, i: number) => (
                  <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 4 }}>
                    <Text style={{ color: "#3B82F6", fontSize: 12 }}>•</Text>
                    <Text style={{ color: "#94A3B8", fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 }}>{note}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.varietyHint}>
              Tap "New Meals" anytime for fresh food variety
            </Text>
          </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function MacroChip({ label, value, color, unit }: { label: string; value: number; color: string; unit: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: color + "18", borderRadius: 10, padding: 10, alignItems: "center" }}>
      <Text style={{ color, fontSize: 18, fontFamily: "Inter_700Bold" }}>{value}{unit}</Text>
      <Text style={{ color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenTitle: { color: "#F1F5F9", fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 20 },
  sectionTitle: { color: "#F1F5F9", fontSize: 16, fontFamily: "Inter_700Bold" },
  macroCard: { borderRadius: 16, padding: 16, marginBottom: 14 },
  cardLabel: { color: "#64748B", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  bigNumber: { color: "#F1F5F9", fontSize: 38, fontFamily: "Inter_700Bold" },
  toggleRow: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 12 },
  toggle: { width: 42, height: 24, borderRadius: 12, justifyContent: "center" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF" },
  customMacroCard: { borderRadius: 14, padding: 14, marginBottom: 14 },
  customMacroTitle: { color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  macroInputLabel: { color: "#64748B", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  macroInput: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, fontFamily: "Inter_500Medium", borderWidth: 1, borderColor: "#1E293B" },
  generateBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#3B82F611", borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: "#3B82F622" },
  generateBtnText: { color: "#3B82F6", fontSize: 15, fontFamily: "Inter_700Bold" },
  applyCustomBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#F59E0B11", borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: "#F59E0B33" },
  applyCustomBtnText: { color: "#F59E0B", fontSize: 14, fontFamily: "Inter_700Bold" },
  refreshBtn: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#10B98115", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  refreshBtnText: { color: "#10B981", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  resetBtn: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#1E293B", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  resetBtnText: { color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" },
  varietyBanner: { flexDirection: "row", alignItems: "flex-start", gap: 8, borderRadius: 10, padding: 10, marginBottom: 10 },
  varietyBannerText: { color: "#10B981", fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 },
  varietyHint: { color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: 8, marginBottom: 4, fontStyle: "italic" },
  mealCard: { borderRadius: 14, padding: 14, marginBottom: 8 },
  mealCardHeader: { flexDirection: "row", alignItems: "center" },
  mealCardName: { color: "#F1F5F9", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  mealCardTime: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" },
  mealMacro: { color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" },
  foodRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 8 },
  foodDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#3B82F6", marginTop: 6 },
  foodItem: { color: "#F1F5F9", fontSize: 13, fontFamily: "Inter_500Medium" },
  foodPortion: { color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  foodCalories: { color: "#F59E0B", fontSize: 12, fontFamily: "Inter_600SemiBold", minWidth: 55, textAlign: "right" },
  microbiomeTip: { flexDirection: "row", alignItems: "flex-start", gap: 6, borderRadius: 8, padding: 8, marginTop: 8 },
  microbiomeTipText: { color: "#10B981", fontSize: 11, fontFamily: "Inter_400Regular", flex: 1, fontStyle: "italic" },
  emptyMeals: { borderRadius: 14, padding: 24, alignItems: "center", marginBottom: 8 },
  notesCard: { borderRadius: 14, padding: 14, marginTop: 4, marginBottom: 8 },
});
