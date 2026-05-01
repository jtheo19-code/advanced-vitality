import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

import { useApp, type UserProfile } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useCreateUser } from "@workspace/api-client-react";

const STEPS = ["Profile", "Body Stats", "Goal", "Activity", "Equipment"];

const GOALS = [
  { key: "lose_fat", label: "Lose Fat", icon: "trending-down", description: "Burn body fat while preserving muscle", color: "#EF4444" },
  { key: "build_muscle", label: "Build Muscle", icon: "trending-up", description: "Maximize muscle hypertrophy and strength", color: "#06B6D4" },
  { key: "maintain", label: "Maintain", icon: "minus", description: "Stay lean and fit at your current level", color: "#22C55E" },
  { key: "recomp", label: "Recomp", icon: "refresh-cw", description: "Simultaneously lose fat and build muscle", color: "#8B5CF6" },
];

const ACTIVITY_LEVELS = [
  { key: "sedentary", label: "Sedentary", description: "Desk job, little/no exercise" },
  { key: "light", label: "Light", description: "Light exercise 1-3 days/week" },
  { key: "moderate", label: "Moderate", description: "Moderate exercise 3-5 days/week" },
  { key: "active", label: "Active", description: "Hard exercise 6-7 days/week" },
  { key: "very_active", label: "Very Active", description: "Physical job + hard training" },
];

const EQUIPMENT_OPTIONS = [
  { key: "full_gym", label: "Full Gym", description: "Complete commercial gym setup", icon: "zap" },
  { key: "home_gym", label: "Home Gym", description: "Dumbbells, barbell, basic gear", icon: "home" },
  { key: "bodyweight", label: "Bodyweight", description: "No equipment needed", icon: "user" },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId, completeOnboarding } = useApp();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [weightLbs, setWeightLbs] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [bodyFatPercent, setBodyFatPercent] = useState("");
  const [goal, setGoal] = useState<string>("build_muscle");
  const [activityLevel, setActivityLevel] = useState<string>("moderate");
  const [equipment, setEquipment] = useState<string>("full_gym");
  const [daysPerWeek, setDaysPerWeek] = useState("4");
  const [saving, setSaving] = useState(false);

  const createUser = useCreateUser({
    mutation: {
      onSuccess: () => {},
      onError: () => {},
    },
  });

  function validateStep(): boolean {
    if (step === 0) {
      if (!name.trim()) { Alert.alert("Required", "Please enter your name."); return false; }
    } else if (step === 1) {
      if (!age || isNaN(parseInt(age)) || parseInt(age) < 13 || parseInt(age) > 100) {
        Alert.alert("Required", "Please enter a valid age (13-100)."); return false;
      }
      if (!weightLbs || isNaN(parseFloat(weightLbs))) {
        Alert.alert("Required", "Please enter your weight."); return false;
      }
      if (!heightFt || isNaN(parseInt(heightFt))) {
        Alert.alert("Required", "Please enter your height."); return false;
      }
    }
    return true;
  }

  async function handleFinish() {
    setSaving(true);
    const id = userId || `user_${Date.now()}`;
    const profile: UserProfile = {
      id,
      name: name.trim(),
      email: email.trim() || undefined,
      age: parseInt(age),
      sex,
      weightLbs: parseFloat(weightLbs),
      heightFt: parseInt(heightFt),
      heightIn: parseInt(heightIn || "0"),
      bodyFatPercent: parseFloat(bodyFatPercent || "15"),
      goal: goal as any,
      activityLevel: activityLevel as any,
      equipment: equipment as any,
      daysPerWeek: parseInt(daysPerWeek || "4"),
      isPremium: false,
    };

    try {
      await createUser.mutateAsync({ data: profile });
    } catch {}

    await completeOnboarding(profile);
    setSaving(false);
    router.replace("/(tabs)");
  }

  function nextStep() {
    if (!validateStep()) return;
    if (step < STEPS.length - 1) setStep(step + 1);
    else handleFinish();
  }

  function prevStep() {
    if (step > 0) setStep(step - 1);
  }

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ paddingTop: insets.top + 20, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <Pressable onPress={prevStep} style={{ opacity: step === 0 ? 0 : 1 }}>
            <Feather name="arrow-left" size={22} color="#64748B" />
          </Pressable>
          <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_500Medium" }}>
            {step + 1} of {STEPS.length}
          </Text>
          <View style={{ width: 22 }} />
        </View>

        <View style={{ height: 4, backgroundColor: "#D1E9E6", borderRadius: 2, marginBottom: 32 }}>
          <View style={{ height: 4, backgroundColor: "#06B6D4", borderRadius: 2, width: `${progressPct}%` }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && (
          <View>
            <Image
              source={require("../assets/images/av-logo.jpg")}
              style={{ width: 200, height: 80, marginBottom: 20 }}
              contentFit="contain"
            />
            <Text style={styles.stepTitle}>Let's get started</Text>
            <Text style={styles.stepSubtitle}>Tell us a bit about yourself so we can personalize your experience.</Text>

            <Text style={styles.inputLabel}>Your Name *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
              placeholder="e.g. Alex Johnson"
              placeholderTextColor="#64748B"
              value={name}
              onChangeText={setName}
              autoFocus
            />

            <Text style={styles.inputLabel}>Email (optional)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
              placeholder="your@email.com"
              placeholderTextColor="#64748B"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        )}

        {step === 1 && (
          <View>
            <Text style={styles.stepTitle}>Body Stats</Text>
            <Text style={styles.stepSubtitle}>These help us calculate your exact macros and training load.</Text>

            <Text style={styles.inputLabel}>Biological Sex</Text>
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
              {["male", "female"].map(s => (
                <Pressable
                  key={s}
                  onPress={() => setSex(s as "male" | "female")}
                  style={[styles.sexBtn, sex === s && styles.sexBtnSelected, { flex: 1 }]}
                >
                  <Text style={[styles.sexBtnText, sex === s && styles.sexBtnTextSelected]}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Age *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
              placeholder="e.g. 28"
              placeholderTextColor="#64748B"
              keyboardType="numeric"
              value={age}
              onChangeText={setAge}
            />

            <Text style={styles.inputLabel}>Weight (lbs) *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
              placeholder="e.g. 185"
              placeholderTextColor="#64748B"
              keyboardType="decimal-pad"
              value={weightLbs}
              onChangeText={setWeightLbs}
            />

            <Text style={styles.inputLabel}>Height *</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TextInput
                style={[styles.input, { flex: 1, backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
                placeholder="Feet (e.g. 5)"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                value={heightFt}
                onChangeText={setHeightFt}
              />
              <TextInput
                style={[styles.input, { flex: 1, backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
                placeholder="Inches (e.g. 11)"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                value={heightIn}
                onChangeText={setHeightIn}
              />
            </View>

            <Text style={styles.inputLabel}>Body Fat % (estimate)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
              placeholder="e.g. 18 (leave blank if unsure)"
              placeholderTextColor="#64748B"
              keyboardType="decimal-pad"
              value={bodyFatPercent}
              onChangeText={setBodyFatPercent}
            />
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={styles.stepTitle}>Primary Goal</Text>
            <Text style={styles.stepSubtitle}>We'll optimize your workouts and nutrition around your main goal.</Text>
            <View style={{ gap: 12 }}>
              {GOALS.map(g => (
                <Pressable
                  key={g.key}
                  onPress={() => setGoal(g.key)}
                  style={[styles.goalCard, { backgroundColor: colors.card }, goal === g.key && { borderColor: g.color, borderWidth: 1.5 }]}
                >
                  <View style={[styles.goalIcon, { backgroundColor: g.color + "22" }]}>
                    <Feather name={g.icon as any} size={22} color={g.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#0F172A", fontSize: 16, fontFamily: "Inter_700Bold" }}>{g.label}</Text>
                    <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 }}>{g.description}</Text>
                  </View>
                  {goal === g.key && <Feather name="check-circle" size={20} color={g.color} />}
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {step === 3 && (
          <View>
            <Text style={styles.stepTitle}>Activity Level</Text>
            <Text style={styles.stepSubtitle}>How active are you outside of planned workouts?</Text>
            <View style={{ gap: 10, marginBottom: 20 }}>
              {ACTIVITY_LEVELS.map(a => (
                <Pressable
                  key={a.key}
                  onPress={() => setActivityLevel(a.key)}
                  style={[styles.optionRow, { backgroundColor: colors.card }, activityLevel === a.key && styles.optionRowSelected]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#0F172A", fontSize: 15, fontFamily: "Inter_600SemiBold" }}>{a.label}</Text>
                    <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>{a.description}</Text>
                  </View>
                  {activityLevel === a.key && <Feather name="check-circle" size={18} color="#06B6D4" />}
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Training Days Per Week</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {[3, 4, 5, 6].map(d => (
                <Pressable
                  key={d}
                  onPress={() => setDaysPerWeek(String(d))}
                  style={[styles.dayChip, daysPerWeek === String(d) && styles.dayChipSelected, { flex: 1 }]}
                >
                  <Text style={[styles.dayChipText, daysPerWeek === String(d) && styles.dayChipTextSelected]}>{d}x</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {step === 4 && (
          <View>
            <Text style={styles.stepTitle}>Your Equipment</Text>
            <Text style={styles.stepSubtitle}>Where will you be training? This helps build the right program.</Text>
            <View style={{ gap: 12 }}>
              {EQUIPMENT_OPTIONS.map(opt => (
                <Pressable
                  key={opt.key}
                  onPress={() => setEquipment(opt.key)}
                  style={[styles.goalCard, { backgroundColor: colors.card }, equipment === opt.key && { borderColor: "#06B6D4", borderWidth: 1.5 }]}
                >
                  <View style={[styles.goalIcon, { backgroundColor: "#06B6D422" }]}>
                    <Feather name={opt.icon as any} size={22} color="#06B6D4" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#0F172A", fontSize: 16, fontFamily: "Inter_700Bold" }}>{opt.label}</Text>
                    <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 }}>{opt.description}</Text>
                  </View>
                  {equipment === opt.key && <Feather name="check-circle" size={20} color="#06B6D4" />}
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 20,
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: 16,
        }}
      >
        <Pressable
          onPress={nextStep}
          disabled={saving}
          style={({ pressed }) => [styles.nextBtn, { opacity: pressed || saving ? 0.7 : 1 }]}
        >
          <Text style={styles.nextBtnText}>
            {saving ? "Saving..." : step === STEPS.length - 1 ? "Get Started" : "Continue"}
          </Text>
          {!saving && <Feather name="arrow-right" size={18} color="#FFFFFF" />}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  stepTitle: { color: "#0F172A", fontSize: 28, fontFamily: "Inter_700Bold", marginBottom: 8 },
  stepSubtitle: { color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 28 },
  inputLabel: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 16 },
  sexBtn: { padding: 14, borderRadius: 12, backgroundColor: "#FFFFFF", alignItems: "center", borderWidth: 1, borderColor: "#D1E9E6" },
  sexBtnSelected: { backgroundColor: "#06B6D422", borderColor: "#06B6D4" },
  sexBtnText: { color: "#64748B", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sexBtnTextSelected: { color: "#06B6D4" },
  goalCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: "#D1E9E6" },
  goalIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: "center", alignItems: "center" },
  optionRow: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: "#D1E9E6" },
  optionRowSelected: { borderColor: "#06B6D4" },
  dayChip: { padding: 12, borderRadius: 10, backgroundColor: "#FFFFFF", alignItems: "center", borderWidth: 1, borderColor: "#D1E9E6" },
  dayChipSelected: { backgroundColor: "#06B6D422", borderColor: "#06B6D4" },
  dayChipText: { color: "#64748B", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  dayChipTextSelected: { color: "#06B6D4" },
  nextBtn: { backgroundColor: "#06B6D4", borderRadius: 14, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  nextBtnText: { color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" },
});
