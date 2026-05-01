import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Keyboard,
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

export default function AccessScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isOnboarded, isAuthorized, redeemCode } = useApp();

  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [redeemingCode, setRedeemingCode] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      if (isOnboarded) {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding");
      }
    }
  }, [isAuthorized, isOnboarded]);

  async function handleRedeemCode() {
    Keyboard.dismiss();
    if (!codeInput.trim()) { setCodeError("Please enter an access code."); return; }
    setCodeError("");
    setRedeemingCode(true);
    const success = await redeemCode(codeInput);
    setRedeemingCode(false);
    if (!success) {
      setCodeError("Invalid access code. Please check with your provider.");
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={["#FFFFFF", "#F0FDFC", "#F5F9F8"]}
        locations={[0, 0.5, 1]}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], alignItems: "center" }}>
            <Image
              source={require("../assets/images/av-logo.png")}
              style={styles.logo}
              contentFit="contain"
            />
            <Text style={styles.appName}>Advanced Vitality</Text>
            <Text style={styles.tagline}>
              AI-powered health & fitness{"\n"}for HRT and GLP-1 patients
            </Text>
          </Animated.View>

          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], width: "100%", marginTop: 40 }}>
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: "#22C55E22" }]}>
                  <Feather name="key" size={18} color="#22C55E" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionTitle}>Access Code</Text>
                  <Text style={styles.sectionSub}>Provided by your HRT or GLP-1 provider</Text>
                </View>
              </View>

              <TextInput
                style={[styles.input, codeError ? styles.inputError : null]}
                placeholder="Enter your access code"
                placeholderTextColor="#94A3B8"
                value={codeInput}
                onChangeText={(t) => { setCodeInput(t); setCodeError(""); }}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleRedeemCode}
              />
              {codeError ? (
                <Text style={styles.errorText}>{codeError}</Text>
              ) : null}
              <Pressable
                onPress={handleRedeemCode}
                disabled={redeemingCode}
                style={({ pressed }) => [styles.codeBtn, { opacity: pressed || redeemingCode ? 0.75 : 1 }]}
              >
                {redeemingCode ? (
                  <ActivityIndicator color="#000000" size="small" />
                ) : (
                  <Text style={styles.codeBtnText}>Activate Access</Text>
                )}
              </Pressable>
            </View>

            <View style={styles.perksRow}>
              {["AI workout & diet plans", "Lab result analyzer", "NuEthix supplements", "Community board"].map((perk, i) => (
                <View key={i} style={styles.perkPill}>
                  <Feather name="check" size={11} color="#22C55E" />
                  <Text style={styles.perkText}>{perk}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          <Animated.View style={{ opacity: fadeAnim, alignItems: "center", marginTop: 32 }}>
            <Text style={styles.footerText}>Powered by NuEthix Formulations</Text>
            <Text style={styles.footerUrl}>nuethix.com</Text>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { alignItems: "center", paddingHorizontal: 24 },
  logo: { width: 220, height: 88 },
  appName: { color: "#0F172A", fontSize: 28, fontFamily: "Inter_700Bold", marginTop: 12, letterSpacing: -0.5 },
  tagline: { color: "#64748B", fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22, marginTop: 8 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 20, padding: 20, borderWidth: 1, borderColor: "#D1E9E6", width: "100%" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  sectionIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  sectionTitle: { color: "#0F172A", fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionSub: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  input: { backgroundColor: "#F5F9F8", borderRadius: 12, borderWidth: 1, borderColor: "#D1E9E6", paddingHorizontal: 16, paddingVertical: 14, color: "#0F172A", fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 10 },
  inputError: { borderColor: "#EF4444" },
  errorText: { color: "#EF4444", fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10, marginLeft: 4 },
  codeBtn: { backgroundColor: "#22C55E", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  codeBtnText: { color: "#000000", fontSize: 15, fontFamily: "Inter_700Bold" },
  perksRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16, justifyContent: "center" },
  perkPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#22C55E11", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  perkText: { color: "#22C55E", fontSize: 11, fontFamily: "Inter_500Medium" },
  footerText: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" },
  footerUrl: { color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
});
