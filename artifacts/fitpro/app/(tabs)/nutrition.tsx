import { Feather } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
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
import {
  useCreateFoodLog,
  useGenerateNutrition,
  useGetFoodLogs,
  useLookupBarcode,
  useRefreshDailyMeals,
} from "@workspace/api-client-react";

const LOG_MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];
const todayStr = () => new Date().toISOString().split("T")[0];

export default function NutritionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    profile, nutritionPlan, setNutritionPlan,
    dailyMealPlan, setDailyMealPlan, recentFoods,
    userId,
  } = useApp();

  const [cameraOpen, setCameraOpen] = useState(false);
  const [scannedData, setScannedData] = useState<any>(null);
  const [addModal, setAddModal] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState("lunch");
  const [quantity, setQuantity] = useState("1");
  const [manualFood, setManualFood] = useState("");
  const [manualCalories, setManualCalories] = useState("");
  const [permission, requestPermission] = useCameraPermissions();
  const scannedRef = useRef(false);
  const [barcodeValue, setBarcodeValue] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);
  const [mealsPerDay, setMealsPerDay] = useState<3 | 4 | 5>(5);

  const today = todayStr();

  const { data: foodLogs = [], refetch: refetchLogs } = useGetFoodLogs(
    { userId: userId ?? "none", date: today },
    { query: { enabled: !!userId } as any }
  );

  const createFoodLog = useCreateFoodLog({
    mutation: {
      onSuccess: () => {
        setAddModal(false);
        setScannedData(null);
        setManualFood("");
        setManualCalories("");
        refetchLogs();
      },
      onError: () => Alert.alert("Error", "Failed to log food."),
    },
  });

  const generateNutrition = useGenerateNutrition({
    mutation: {
      onSuccess: async (data: any) => {
        await setNutritionPlan(data);
        if (data.meals && Array.isArray(data.meals)) {
          await setDailyMealPlan({
            meals: data.meals,
            totalCalories: data.calories,
            totalProtein: data.protein,
            totalCarbs: data.carbs,
            totalFat: data.fat,
          });
        }
        setGenerating(false);
        setExpandedMeal(null);
      },
      onError: () => {
        setGenerating(false);
        Alert.alert("Error", "Failed to generate nutrition plan.");
      },
    },
  });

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

  const { data: barcodeProduct, isFetching: loadingBarcode } = useLookupBarcode(
    barcodeValue ?? "",
    { query: { enabled: !!barcodeValue } as any }
  );

  function handleBarcodeScan({ data }: { data: string }) {
    if (scannedRef.current) return;
    scannedRef.current = true;
    setCameraOpen(false);
    setBarcodeValue(data);
    setAddModal(true);
  }

  async function handleCameraPermission() {
    scannedRef.current = false;
    if (permission?.granted) {
      setCameraOpen(true);
      return;
    }
    if (permission?.status === "denied" || permission?.canAskAgain === false) {
      Alert.alert(
        "Camera permission needed",
        "Advanced Vitality needs camera access to scan barcodes. Please enable it in your device Settings.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }
    const result = await requestPermission();
    if (result.granted) {
      setCameraOpen(true);
    } else {
      Alert.alert("Permission denied", "Camera access is required to scan barcodes. You can still add food manually.");
    }
  }

  function handleAddFood() {
    if (!userId) return;
    const food = scannedData || barcodeProduct;
    const qty = parseFloat(quantity || "1");
    createFoodLog.mutate({
      data: {
        userId,
        date: today,
        mealType: selectedMeal as any,
        item: {
          foodName: food?.name || manualFood || "Custom Food",
          brand: food?.brand,
          servingSize: food?.servingSize || "1 serving",
          quantity: qty,
          calories: Math.round((food?.calories || parseInt(manualCalories) || 0) * qty),
          protein: Math.round((food?.protein || 0) * qty * 10) / 10,
          carbs: Math.round((food?.carbs || 0) * qty * 10) / 10,
          fat: Math.round((food?.fat || 0) * qty * 10) / 10,
          barcode: food?.barcode,
        },
      },
    });
  }

  function handleGeneratePlan() {
    if (!profile) return Alert.alert("Error", "Complete your profile first.");
    setGenerating(true);
    generateNutrition.mutate({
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

  const totalCalories = (foodLogs as any[]).reduce((s, l) => s + (l.item?.calories || 0), 0);
  const totalProtein = (foodLogs as any[]).reduce((s, l) => s + (l.item?.protein || 0), 0);
  const totalCarbs = (foodLogs as any[]).reduce((s, l) => s + (l.item?.carbs || 0), 0);
  const totalFat = (foodLogs as any[]).reduce((s, l) => s + (l.item?.fat || 0), 0);

  const grouped: Record<string, any[]> = {};
  for (const log of foodLogs as any[]) {
    const m = log.mealType || "other";
    if (!grouped[m]) grouped[m] = [];
    grouped[m].push(log);
  }

  const meals = dailyMealPlan?.meals ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => setCameraOpen(false)}>
        <View style={{ flex: 1, backgroundColor: "#000" }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39", "qr"] }}
            onBarcodeScanned={handleBarcodeScan}
          />
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, justifyContent: "space-between", pointerEvents: "box-none" }}>
            <Pressable
              onPress={() => setCameraOpen(false)}
              style={{ marginTop: insets.top + 16, marginLeft: 16, alignSelf: "flex-start", backgroundColor: "#000000CC", borderRadius: 22, padding: 10 }}
            >
              <Feather name="x" size={24} color="#FFFFFF" />
            </Pressable>
            <View style={{ alignItems: "center", marginBottom: insets.bottom + 48 }}>
              <View style={{ width: 260, height: 160, borderWidth: 2, borderColor: "#3B82F6", borderRadius: 12, marginBottom: 20 }} />
              <Text style={{ color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 15, backgroundColor: "#000000CC", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24 }}>
                Point the box at a barcode
              </Text>
              <Pressable
                onPress={() => { setCameraOpen(false); setBarcodeValue(null); setAddModal(true); }}
                style={{ marginTop: 14, backgroundColor: "#1E2D44CC", borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 }}
              >
                <Text style={{ color: "#94A3B8", fontFamily: "Inter_500Medium", fontSize: 13 }}>Enter manually instead</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView
          contentContainerStyle={{
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 100,
            paddingHorizontal: 16,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <Text style={styles.screenTitle}>Nutrition</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={handleCameraPermission}
                style={({ pressed }) => [styles.iconBtn, { backgroundColor: colors.card, opacity: pressed ? 0.7 : 1 }]}
              >
                <Feather name="camera" size={18} color="#3B82F6" />
              </Pressable>
              <Pressable
                onPress={() => { setBarcodeValue(null); setScannedData(null); setAddModal(true); }}
                style={({ pressed }) => [styles.iconBtn, { backgroundColor: "#3B82F6", opacity: pressed ? 0.7 : 1 }]}
              >
                <Feather name="plus" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          <View style={[styles.macroCard, { backgroundColor: colors.card }]}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <View>
                <Text style={styles.cardSubtitle}>Calories Today</Text>
                <Text style={styles.bigNumber}>{totalCalories}</Text>
                {nutritionPlan && (
                  <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" }}>
                    / {nutritionPlan.calories} target
                  </Text>
                )}
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular" }}>Remaining</Text>
                <Text style={{ color: "#10B981", fontSize: 18, fontFamily: "Inter_700Bold" }}>
                  {nutritionPlan ? Math.max(0, nutritionPlan.calories - totalCalories) : "—"}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <MacroChip label="Protein" value={totalProtein} target={nutritionPlan?.protein} color="#3B82F6" unit="g" />
              <MacroChip label="Carbs" value={totalCarbs} target={nutritionPlan?.carbs} color="#F59E0B" unit="g" />
              <MacroChip label="Fat" value={totalFat} target={nutritionPlan?.fat} color="#EF4444" unit="g" />
            </View>
          </View>

          {!nutritionPlan ? (
            <View>
              <Text style={{ color: "#94A3B8", fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 }}>
                Meals per day
              </Text>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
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
              <Pressable
                onPress={handleGeneratePlan}
                disabled={generating || !profile}
                style={[styles.generatePlanBtn, (generating || !profile) && { opacity: 0.6 }]}
              >
                {generating ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <ActivityIndicator color="#3B82F6" size="small" />
                    <Text style={styles.generatePlanBtnText}>Generating with AI...</Text>
                  </View>
                ) : (
                  <>
                    <Feather name="zap" size={16} color="#3B82F6" />
                    <Text style={styles.generatePlanBtnText}>Generate My Nutrition Plan</Text>
                  </>
                )}
              </Pressable>
            </View>
          ) : (
            <View style={{ marginBottom: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <Text style={styles.sectionTitle}>Today's {mealsPerDay}-Meal Plan</Text>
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
                      <Feather
                        name={isExpanded ? "chevron-up" : "chevron-down"}
                        size={18}
                        color="#64748B"
                      />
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

              <Text style={styles.varietyHint}>
                Tap "New Meals" anytime for fresh food variety — great for gut health
              </Text>
            </View>
          )}

          <View style={{ marginTop: 12 }}>
            <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>Food Log</Text>
            {(foodLogs as any[]).length === 0 ? (
              <Pressable
                onPress={() => { setBarcodeValue(null); setScannedData(null); setAddModal(true); }}
                style={[styles.emptyLogs, { backgroundColor: colors.card }]}
              >
                <Feather name="plus-circle" size={32} color="#3B82F6" style={{ marginBottom: 8 }} />
                <Text style={{ color: "#F1F5F9", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Tap to log food</Text>
                <Text style={{ color: "#64748B", fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 4 }}>
                  Or use the camera icon to scan a barcode
                </Text>
              </Pressable>
            ) : (
              LOG_MEAL_TYPES.filter(m => grouped[m]?.length > 0).map(meal => (
                <View key={meal} style={{ marginBottom: 8 }}>
                  <Text style={styles.mealHeader}>{meal.charAt(0).toUpperCase() + meal.slice(1)}</Text>
                  {grouped[meal].map((log: any) => (
                    <View key={log.id} style={[styles.foodItem2, { backgroundColor: colors.card }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>{log.item?.foodName ?? "Food"}</Text>
                        <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                          P: {log.item?.protein ?? 0}g · C: {log.item?.carbs ?? 0}g · F: {log.item?.fat ?? 0}g
                        </Text>
                      </View>
                      <Text style={{ color: "#F59E0B", fontSize: 15, fontFamily: "Inter_700Bold" }}>{log.item?.calories ?? 0} kcal</Text>
                    </View>
                  ))}
                </View>
              ))
            )}
          </View>
        </ScrollView>

      <Modal visible={addModal} animationType="slide">
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={styles.modalTitle}>
              {barcodeProduct ? "Add Scanned Food" : "Add Food"}
            </Text>
            <Pressable onPress={() => { setAddModal(false); setBarcodeValue(null); }}>
              <Feather name="x" size={22} color="#64748B" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }}>
            {!barcodeValue && !barcodeProduct && (
              <Pressable
                onPress={() => { setAddModal(false); handleCameraPermission(); }}
                style={styles.scanBarcodeBtn}
              >
                <Feather name="camera" size={18} color="#FFFFFF" />
                <Text style={styles.scanBarcodeBtnText}>Scan Barcode</Text>
              </Pressable>
            )}
            {loadingBarcode ? (
              <View style={{ alignItems: "center", padding: 40 }}>
                <ActivityIndicator color="#3B82F6" size="large" />
                <Text style={{ color: "#64748B", marginTop: 12, fontFamily: "Inter_400Regular" }}>Looking up barcode...</Text>
              </View>
            ) : barcodeProduct ? (
              <View style={[styles.productCard, { backgroundColor: colors.card }]}>
                <Text style={{ color: "#F1F5F9", fontSize: 18, fontFamily: "Inter_700Bold" }}>{barcodeProduct.name}</Text>
                {barcodeProduct.brand && (
                  <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 }}>{barcodeProduct.brand}</Text>
                )}
                <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8 }}>
                  Per {barcodeProduct.servingSize}
                </Text>
                <View style={{ flexDirection: "row", gap: 12, marginTop: 12 }}>
                  <NutrientTag label="Calories" value={`${barcodeProduct.calories}`} color="#F59E0B" />
                  <NutrientTag label="Protein" value={`${barcodeProduct.protein}g`} color="#3B82F6" />
                  <NutrientTag label="Carbs" value={`${barcodeProduct.carbs}g`} color="#F59E0B" />
                  <NutrientTag label="Fat" value={`${barcodeProduct.fat}g`} color="#EF4444" />
                </View>
              </View>
            ) : (
              <>
                {barcodeValue && (
                  <View style={[styles.productCard, { backgroundColor: "#F59E0B11", marginBottom: 4 }]}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <Feather name="alert-circle" size={16} color="#F59E0B" />
                      <Text style={{ color: "#F59E0B", fontSize: 13, fontFamily: "Inter_600SemiBold" }}>
                        Barcode not found — enter details manually
                      </Text>
                    </View>
                    <Text style={{ color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 }}>
                      Barcode: {barcodeValue}
                    </Text>
                  </View>
                )}
                <Text style={styles.inputLabel}>Food Name</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, color: "#F1F5F9", borderColor: colors.border }]}
                  placeholder="e.g. Chicken Breast"
                  placeholderTextColor="#64748B"
                  value={manualFood}
                  onChangeText={setManualFood}
                />
                <Text style={styles.inputLabel}>Calories</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, color: "#F1F5F9", borderColor: colors.border }]}
                  placeholder="e.g. 250"
                  placeholderTextColor="#64748B"
                  keyboardType="numeric"
                  value={manualCalories}
                  onChangeText={setManualCalories}
                />
              </>
            )}

            <Text style={styles.inputLabel}>Meal</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
              {LOG_MEAL_TYPES.map(m => (
                <Pressable
                  key={m}
                  onPress={() => setSelectedMeal(m)}
                  style={[styles.mealChip, selectedMeal === m && styles.mealChipSelected]}
                >
                  <Text style={[styles.mealChipText, selectedMeal === m && styles.mealChipTextSelected]}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Servings</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: "#F1F5F9", borderColor: colors.border }]}
              placeholder="1"
              placeholderTextColor="#64748B"
              keyboardType="decimal-pad"
              value={quantity}
              onChangeText={setQuantity}
            />

            <Pressable
              onPress={handleAddFood}
              disabled={createFoodLog.isPending}
              style={[styles.primaryBtn, createFoodLog.isPending && { opacity: 0.6 }]}
            >
              {createFoodLog.isPending ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <Text style={styles.primaryBtnText}>Add to Log</Text>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

function MacroChip({ label, value, target, color, unit }: { label: string; value: number; target?: number; color: string; unit: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: color + "11", borderRadius: 10, padding: 10 }}>
      <Text style={{ color: color, fontSize: 16, fontFamily: "Inter_700Bold" }}>{value}{unit}</Text>
      <Text style={{ color: "#64748B", fontSize: 10, fontFamily: "Inter_400Regular" }}>{label}</Text>
      {target && <Text style={{ color: "#64748B", fontSize: 10, fontFamily: "Inter_400Regular" }}>/ {target}{unit}</Text>}
    </View>
  );
}

function NutrientTag({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={{ backgroundColor: color + "22", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}>
      <Text style={{ color, fontSize: 14, fontFamily: "Inter_700Bold" }}>{value}</Text>
      <Text style={{ color: "#64748B", fontSize: 10, fontFamily: "Inter_400Regular" }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenTitle: { color: "#F1F5F9", fontSize: 24, fontFamily: "Inter_700Bold" },
  sectionTitle: { color: "#F1F5F9", fontSize: 16, fontFamily: "Inter_700Bold" },
  iconBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  macroCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  cardSubtitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  bigNumber: { color: "#F1F5F9", fontSize: 36, fontFamily: "Inter_700Bold" },
  generatePlanBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#3B82F611", borderRadius: 12, padding: 14, marginBottom: 12 },
  generatePlanBtnText: { color: "#3B82F6", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  refreshBtn: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#10B98115", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  refreshBtnText: { color: "#10B981", fontSize: 12, fontFamily: "Inter_600SemiBold" },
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
  emptyLogs: { borderRadius: 16, padding: 32, alignItems: "center", marginTop: 8 },
  mealHeader: { color: "#64748B", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6, marginLeft: 4 },
  foodItem2: { borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1 },
  modalTitle: { color: "#F1F5F9", fontSize: 18, fontFamily: "Inter_700Bold" },
  productCard: { borderRadius: 14, padding: 16, marginBottom: 20 },
  inputLabel: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 16 },
  mealChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#0F1626", borderWidth: 1, borderColor: "#1E2D44" },
  mealChipSelected: { backgroundColor: "#3B82F622", borderColor: "#3B82F6" },
  mealChipText: { color: "#64748B", fontSize: 13, fontFamily: "Inter_500Medium" },
  mealChipTextSelected: { color: "#3B82F6" },
  primaryBtn: { backgroundColor: "#3B82F6", borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" },
  scanBarcodeBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: "#3B82F6", borderRadius: 14, paddingVertical: 14, marginBottom: 20 },
  scanBarcodeBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" },
});
