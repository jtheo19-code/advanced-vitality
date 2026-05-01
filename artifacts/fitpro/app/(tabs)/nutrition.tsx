import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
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

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useGenerateNutrition, useRefreshDailyMeals } from "@workspace/api-client-react";

export default function NutritionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    profile, nutritionPlan, setNutritionPlan, clearNutritionPlan,
    dailyMealPlan, setDailyMealPlan, recentFoods, userId,
  } = useApp();

  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);
  const [mealsPerDay, setMealsPerDay] = useState<3 | 4 | 5>(5);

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
      Alert.alert("Error", err?.message ?? "Failed to generate plan. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function handleReset() {
    Alert.alert(
      "Reset Nutrition Plan",
      "This will clear your current macro targets and meal plan. You'll need to generate a new one. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => clearNutritionPlan(),
        },
      ]
    );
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
              <Text style={{ color: "#8EAAA7", fontSize: 14, fontFamily: "Inter_500Medium" }}>kcal / day</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <MacroChip label="Protein" value={nutritionPlan.protein} color="#14B8A6" unit="g" />
              <MacroChip label="Carbs" value={nutritionPlan.carbs} color="#F59E0B" unit="g" />
              <MacroChip label="Fat" value={nutritionPlan.fat} color="#EF4444" unit="g" />
            </View>
            {nutritionPlan.tdee != null && (
              <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 10 }}>
                TDEE: {nutritionPlan.tdee} kcal
                {(nutritionPlan.deficit ?? 0) < 0
                  ? ` · ${Math.abs(nutritionPlan.deficit ?? 0)} kcal deficit`
                  : (nutritionPlan.deficit ?? 0) > 0
                    ? ` · ${nutritionPlan.deficit} kcal surplus`
                    : " · maintenance"}
              </Text>
            )}
          </View>
        )}

        {/* Meals per day selector */}
        <View style={{ marginBottom: 14 }}>
          <Text style={{ color: "#8EAAA7", fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 }}>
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
                  backgroundColor: mealsPerDay === n ? "#14B8A6" : colors.card,
                  borderWidth: 1,
                  borderColor: mealsPerDay === n ? "#14B8A6" : "#1E293B",
                }}
              >
                <Text style={{
                  color: mealsPerDay === n ? "#FFFFFF" : "#8EAAA7",
                  fontSize: 15,
                  fontFamily: mealsPerDay === n ? "Inter_700Bold" : "Inter_500Medium",
                }}>
                  {n} meals
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Action buttons */}
        {!nutritionPlan ? (
          <View style={{ gap: 10, marginBottom: 16 }}>
            <Pressable
              onPress={handleGeneratePlan}
              disabled={generating || !profile}
              style={[styles.primaryBtn, (generating || !profile) && { opacity: 0.6 }]}
            >
              {generating ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.primaryBtnText}>Building your plan...</Text>
                </View>
              ) : (
                <>
                  <Feather name="zap" size={16} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Generate AI Plan</Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={() => router.push("/custom-macros")}
              style={styles.secondaryBtn}
            >
              <Feather name="sliders" size={15} color="#14B8A6" />
              <Text style={styles.secondaryBtnText}>Use Custom Macros</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ marginBottom: 4 }}>
            {/* Action row — Reset + Custom Macros + New Meals */}
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
              <Pressable
                onPress={handleReset}
                style={styles.actionBtnRed}
              >
                <Feather name="rotate-ccw" size={14} color="#EF4444" />
                <Text style={styles.actionBtnRedText}>Reset</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/custom-macros")}
                style={styles.actionBtnBlue}
              >
                <Feather name="sliders" size={14} color="#14B8A6" />
                <Text style={styles.actionBtnBlueText}>Custom Macros</Text>
              </Pressable>

              <Pressable
                onPress={handleRefreshMeals}
                disabled={refreshing}
                style={[styles.actionBtnGreen, refreshing && { opacity: 0.6 }]}
              >
                {refreshing
                  ? <ActivityIndicator color="#22C55E" size="small" />
                  : <><Feather name="refresh-cw" size={14} color="#22C55E" /><Text style={styles.actionBtnGreenText}>New Meals</Text></>
                }
              </Pressable>
            </View>

            {/* Meal plan header */}
            <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>Today's {mealsPerDay}-Meal Plan</Text>

            {dailyMealPlan?.varietyNote && (
              <View style={[styles.varietyBanner, { backgroundColor: "#22C55E11" }]}>
                <Feather name="activity" size={14} color="#22C55E" />
                <Text style={styles.varietyBannerText}>{dailyMealPlan.varietyNote}</Text>
              </View>
            )}

            {meals.length === 0 && !refreshing && (
              <View style={[styles.emptyMeals, { backgroundColor: colors.card }]}>
                <Feather name="coffee" size={28} color="#1B3533" />
                <Text style={{ color: "#8EAAA7", fontFamily: "Inter_500Medium", fontSize: 13, marginTop: 8 }}>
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
                        <Text style={[styles.mealMacro, { color: "#14B8A6" }]}>P {meal.protein}g</Text>
                        <Text style={[styles.mealMacro, { color: "#F59E0B" }]}>C {meal.carbs}g</Text>
                        <Text style={[styles.mealMacro, { color: "#EF4444" }]}>F {meal.fat}g</Text>
                      </View>
                    </View>
                    <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color="#8EAAA7" />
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
                        <View style={[styles.microbiomeTip, { backgroundColor: "#22C55E08" }]}>
                          <Feather name="heart" size={11} color="#22C55E" />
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
                <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
                  Nutrition Notes
                </Text>
                {nutritionPlan.notes.map((note: string, i: number) => (
                  <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 4 }}>
                    <Text style={{ color: "#14B8A6", fontSize: 12 }}>•</Text>
                    <Text style={{ color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 }}>{note}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.varietyHint}>Tap "New Meals" anytime for fresh food variety</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function MacroChip({ label, value, color, unit }: { label: string; value: number; color: string; unit: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: color + "18", borderRadius: 10, padding: 10, alignItems: "center" }}>
      <Text style={{ color, fontSize: 18, fontFamily: "Inter_700Bold" }}>{value}{unit}</Text>
      <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenTitle: { color: "#F0FDFA", fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 20 },
  sectionTitle: { color: "#F0FDFA", fontSize: 16, fontFamily: "Inter_700Bold" },
  macroCard: { borderRadius: 16, padding: 16, marginBottom: 14 },
  cardLabel: { color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  bigNumber: { color: "#F0FDFA", fontSize: 38, fontFamily: "Inter_700Bold" },
  primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#14B8A6", borderRadius: 14, padding: 16 },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" },
  secondaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#14B8A611", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#14B8A622" },
  secondaryBtnText: { color: "#14B8A6", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  actionBtnRed: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: "#EF444415", borderRadius: 12, paddingVertical: 12, borderWidth: 1, borderColor: "#EF444430" },
  actionBtnRedText: { color: "#EF4444", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  actionBtnBlue: { flex: 1.4, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: "#14B8A615", borderRadius: 12, paddingVertical: 12, borderWidth: 1, borderColor: "#14B8A630" },
  actionBtnBlueText: { color: "#14B8A6", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  actionBtnGreen: { flex: 1.3, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: "#22C55E15", borderRadius: 12, paddingVertical: 12, borderWidth: 1, borderColor: "#22C55E30" },
  actionBtnGreenText: { color: "#22C55E", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  varietyBanner: { flexDirection: "row", alignItems: "flex-start", gap: 8, borderRadius: 10, padding: 10, marginBottom: 10 },
  varietyBannerText: { color: "#22C55E", fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 },
  varietyHint: { color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: 8, marginBottom: 4, fontStyle: "italic" },
  mealCard: { borderRadius: 14, padding: 14, marginBottom: 8 },
  mealCardHeader: { flexDirection: "row", alignItems: "center" },
  mealCardName: { color: "#F0FDFA", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  mealCardTime: { color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_400Regular" },
  mealMacro: { color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_500Medium" },
  foodRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 8 },
  foodDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#14B8A6", marginTop: 6 },
  foodItem: { color: "#F0FDFA", fontSize: 13, fontFamily: "Inter_500Medium" },
  foodPortion: { color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  foodCalories: { color: "#F59E0B", fontSize: 12, fontFamily: "Inter_600SemiBold", minWidth: 55, textAlign: "right" },
  microbiomeTip: { flexDirection: "row", alignItems: "flex-start", gap: 6, borderRadius: 8, padding: 8, marginTop: 8 },
  microbiomeTipText: { color: "#22C55E", fontSize: 11, fontFamily: "Inter_400Regular", flex: 1, fontStyle: "italic" },
  emptyMeals: { borderRadius: 14, padding: 24, alignItems: "center", marginBottom: 8 },
  notesCard: { borderRadius: 14, padding: 14, marginTop: 4, marginBottom: 8 },
});
