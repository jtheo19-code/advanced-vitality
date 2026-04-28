import { Feather } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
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
import {
  useCreateFoodLog,
  useGenerateNutrition,
  useGetFoodLogs,
  useLookupBarcode,
} from "@workspace/api-client-react";

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];
const todayStr = () => new Date().toISOString().split("T")[0];

export default function NutritionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, nutritionPlan, setNutritionPlan, userId } = useApp();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [scannedData, setScannedData] = useState<any>(null);
  const [addModal, setAddModal] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState("lunch");
  const [quantity, setQuantity] = useState("1");
  const [manualFood, setManualFood] = useState("");
  const [manualCalories, setManualCalories] = useState("");
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [barcodeValue, setBarcodeValue] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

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
      onSuccess: async (data) => {
        await setNutritionPlan(data as any);
        setGenerating(false);
        Alert.alert("Done!", "Your nutrition plan has been generated.");
      },
      onError: () => {
        setGenerating(false);
        Alert.alert("Error", "Failed to generate nutrition plan.");
      },
    },
  });

  const { data: barcodeProduct, isFetching: loadingBarcode } = useLookupBarcode(
    barcodeValue ?? "",
    { query: { enabled: !!barcodeValue } as any }
  );

  async function handleBarcodeScan({ data }: { data: string }) {
    if (scanned) return;
    setScanned(true);
    setCameraOpen(false);
    setBarcodeValue(data);
    setAddModal(true);
    setScanned(false);
  }

  async function handleCameraPermission() {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert("Permission needed", "Camera permission is required to scan barcodes.");
        return;
      }
    }
    setCameraOpen(true);
  }

  function handleAddFood() {
    if (!userId) return;
    const food = scannedData || barcodeProduct;
    const logData: any = {
      userId,
      date: today,
      mealType: selectedMeal,
      foodName: food?.name || manualFood || "Custom Food",
      calories: Math.round((food?.calories || parseInt(manualCalories) || 0) * parseFloat(quantity || "1")),
      protein: Math.round((food?.protein || 0) * parseFloat(quantity || "1") * 10) / 10,
      carbs: Math.round((food?.carbs || 0) * parseFloat(quantity || "1") * 10) / 10,
      fat: Math.round((food?.fat || 0) * parseFloat(quantity || "1") * 10) / 10,
      servingSize: food?.servingSize || "1 serving",
      barcode: food?.barcode,
    };
    createFoodLog.mutate({ data: logData });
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
      },
    });
  }

  const totalCalories = (foodLogs as any[]).reduce((s, l) => s + (l.calories || 0), 0);
  const totalProtein = (foodLogs as any[]).reduce((s, l) => s + (l.protein || 0), 0);
  const totalCarbs = (foodLogs as any[]).reduce((s, l) => s + (l.carbs || 0), 0);
  const totalFat = (foodLogs as any[]).reduce((s, l) => s + (l.fat || 0), 0);

  const grouped: Record<string, any[]> = {};
  for (const log of foodLogs as any[]) {
    const m = log.mealType || "other";
    if (!grouped[m]) grouped[m] = [];
    grouped[m].push(log);
  }

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }]}>
      {cameraOpen ? (
        <View style={{ flex: 1 }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39"] }}
            onBarcodeScanned={handleBarcodeScan}
          />
          <Pressable
            onPress={() => setCameraOpen(false)}
            style={{ position: "absolute", top: insets.top + 16, left: 16, backgroundColor: "#000000AA", borderRadius: 20, padding: 10 }}
          >
            <Feather name="x" size={22} color="#FFFFFF" />
          </Pressable>
          <View style={{ position: "absolute", bottom: insets.bottom + 40, left: 0, right: 0, alignItems: "center" }}>
            <Text style={{ color: "#FFFFFF", fontFamily: "Inter_500Medium", backgroundColor: "#000000AA", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 }}>
              Point at a barcode to scan
            </Text>
          </View>
        </View>
      ) : (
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

          {!nutritionPlan && (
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
                  <Text style={styles.generatePlanBtnText}>Generate Nutrition Plan</Text>
                </>
              )}
            </Pressable>
          )}

          {(foodLogs as any[]).length === 0 ? (
            <View style={[styles.emptyLogs, { backgroundColor: colors.card }]}>
              <Feather name="coffee" size={32} color="#1E2D44" style={{ marginBottom: 8 }} />
              <Text style={{ color: "#64748B", fontFamily: "Inter_500Medium", fontSize: 14 }}>No food logged today</Text>
              <Text style={{ color: "#1E2D44", fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 4 }}>
                Scan a barcode or add food manually
              </Text>
            </View>
          ) : (
            MEAL_TYPES.filter(m => grouped[m]?.length > 0).map(meal => (
              <View key={meal} style={{ marginBottom: 8 }}>
                <Text style={styles.mealHeader}>{meal.charAt(0).toUpperCase() + meal.slice(1)}</Text>
                {grouped[meal].map((item: any) => (
                  <View key={item.id} style={[styles.foodItem, { backgroundColor: colors.card }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>{item.foodName}</Text>
                      <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                        P: {item.protein}g · C: {item.carbs}g · F: {item.fat}g
                      </Text>
                    </View>
                    <Text style={{ color: "#F59E0B", fontSize: 15, fontFamily: "Inter_700Bold" }}>{item.calories} kcal</Text>
                  </View>
                ))}
              </View>
            ))
          )}
        </ScrollView>
      )}

      <Modal visible={addModal} animationType="slide" presentationStyle="pageSheet">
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
            ) : !barcodeValue ? (
              <>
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
            ) : null}

            <Text style={styles.inputLabel}>Meal</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
              {MEAL_TYPES.map(m => (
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
  iconBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  macroCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  cardSubtitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  bigNumber: { color: "#F1F5F9", fontSize: 36, fontFamily: "Inter_700Bold" },
  generatePlanBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#3B82F611", borderRadius: 12, padding: 14, marginBottom: 12 },
  generatePlanBtnText: { color: "#3B82F6", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  emptyLogs: { borderRadius: 16, padding: 32, alignItems: "center", marginTop: 8 },
  mealHeader: { color: "#64748B", fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6, marginLeft: 4 },
  foodItem: { borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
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
});
