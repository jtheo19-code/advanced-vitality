import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { useCreateCheckout, useGetStripeProducts } from "@workspace/api-client-react";

export default function AccessScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId, isOnboarded, isAuthorized, redeemCode, refreshSubscription } = useApp();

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

  const { data: productsData } = useGetStripeProducts();
  const products = (productsData as any)?.data ?? [];
  const mainProduct = products.find((p: any) => p.prices?.length > 0) || products[0];
  const price = mainProduct?.prices?.[0];

  const priceLabel = price
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: price.currency?.toUpperCase() || "USD",
        minimumFractionDigits: 2,
      }).format(price.unit_amount / 100) + "/mo"
    : "$9.99/mo";

  const createCheckout = useCreateCheckout({
    mutation: {
      onSuccess: async (data) => {
        const url = (data as any).url;
        if (!url) { Alert.alert("Error", "No checkout URL received."); return; }
        const result = await WebBrowser.openBrowserAsync(url);
        if (result.type === "cancel" || result.type === "dismiss") {
          await refreshSubscription();
        }
      },
      onError: () => Alert.alert("Error", "Could not start checkout. Please try again."),
    },
  });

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

  function handleSubscribe() {
    const tempUserId = userId || `guest_${Date.now()}`;
    if (!price?.id) {
      Alert.alert("Not available", "No subscription plan is available yet. Please try again shortly.");
      return;
    }
    createCheckout.mutate({
      data: {
        userId: tempUserId,
        email: `${tempUserId}@advancedvitality.app`,
        priceId: price.id,
      },
    });
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={["#020A04", "#040D1A", "#060D0C"]}
        locations={[0, 0.4, 1]}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], alignItems: "center" }}>
            <Image
              source={require("../assets/images/av-logo.jpg")}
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
                placeholderTextColor="#2A5550"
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

            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.orLine} />
            </View>

            <Pressable
              onPress={handleSubscribe}
              disabled={createCheckout.isPending}
              style={({ pressed }) => [styles.subBtnWrap, { opacity: pressed || createCheckout.isPending ? 0.75 : 1 }]}
            >
              <LinearGradient
                colors={["#0D9488", "#22C55E"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.subBtn}
              >
                {createCheckout.isPending ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.subBtnText}>Opening checkout...</Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <Feather name="credit-card" size={18} color="#FFFFFF" />
                    <Text style={styles.subBtnText}>Subscribe — {priceLabel}</Text>
                  </View>
                )}
              </LinearGradient>
            </Pressable>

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
  appName: { color: "#F0FDFA", fontSize: 28, fontFamily: "Inter_700Bold", marginTop: 12, letterSpacing: -0.5 },
  tagline: { color: "#6EA8A4", fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22, marginTop: 8 },
  card: { backgroundColor: "#0C1918", borderRadius: 20, padding: 20, borderWidth: 1, borderColor: "#1B3533", width: "100%" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  sectionIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  sectionTitle: { color: "#F0FDFA", fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionSub: { color: "#6EA8A4", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  input: { backgroundColor: "#060D0C", borderRadius: 12, borderWidth: 1, borderColor: "#1B3533", paddingHorizontal: 16, paddingVertical: 14, color: "#F0FDFA", fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 10 },
  inputError: { borderColor: "#EF4444" },
  errorText: { color: "#EF4444", fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10, marginLeft: 4 },
  codeBtn: { backgroundColor: "#22C55E", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  codeBtnText: { color: "#000000", fontSize: 15, fontFamily: "Inter_700Bold" },
  orRow: { flexDirection: "row", alignItems: "center", marginVertical: 20, gap: 12 },
  orLine: { flex: 1, height: 1, backgroundColor: "#1B3533" },
  orText: { color: "#2A5550", fontSize: 13, fontFamily: "Inter_500Medium" },
  subBtnWrap: { borderRadius: 16, overflow: "hidden", width: "100%" },
  subBtn: { paddingVertical: 18, alignItems: "center", justifyContent: "center" },
  subBtnText: { color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  perksRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16, justifyContent: "center" },
  perkPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#22C55E11", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  perkText: { color: "#22C55E", fontSize: 11, fontFamily: "Inter_500Medium" },
  footerText: { color: "#4A7B77", fontSize: 12, fontFamily: "Inter_400Regular" },
  footerUrl: { color: "#4A7B77", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
});
