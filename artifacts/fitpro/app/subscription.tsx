import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { useCreateCheckout, useGetStripeProducts } from "@workspace/api-client-react";

const FEATURES = [
  { icon: "users", text: "Access the Advanced Vitality community board" },
  { icon: "zap", text: "Unlimited AI workout & nutrition plans" },
  { icon: "activity", text: "Advanced lab analysis & tracking" },
  { icon: "layers", text: "NuEthix supplement recommendations" },
  { icon: "trending-up", text: "Progress analytics & insights" },
  { icon: "heart", text: "HRT & GLP-1 companion features" },
];

export default function SubscriptionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId, profile, refreshSubscription, redeemCode } = useApp();
  const [showCodeEntry, setShowCodeEntry] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [redeemingCode, setRedeemingCode] = useState(false);

  const { data: productsData, isLoading: loadingProducts } = useGetStripeProducts();

  const createCheckout = useCreateCheckout({
    mutation: {
      onSuccess: async (data) => {
        const url = (data as any).url;
        if (!url) {
          Alert.alert("Error", "No checkout URL received.");
          return;
        }
        const result = await WebBrowser.openBrowserAsync(url);
        if (result.type === "cancel") {
          await refreshSubscription();
          router.back();
        }
      },
      onError: () => Alert.alert("Error", "Failed to start checkout. Please try again."),
    },
  });

  useEffect(() => {
    refreshSubscription();
  }, []);

  const products = (productsData as any)?.data ?? [];
  const mainProduct = products.find((p: any) => p.prices?.length > 0) || products[0];
  const price = mainProduct?.prices?.[0];

  const formatPrice = (unitAmount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency?.toUpperCase() || "USD",
      minimumFractionDigits: 2,
    }).format(unitAmount / 100);
  };

  async function handleRedeemCode() {
    if (!codeInput.trim()) return;
    if (!profile) {
      Alert.alert("Profile Required", "Please complete your profile first.");
      return;
    }
    setRedeemingCode(true);
    const success = await redeemCode(codeInput);
    setRedeemingCode(false);
    if (success) {
      Alert.alert(
        "Access Granted!",
        "Welcome to Advanced Vitality! You now have full access to all features.",
        [{ text: "Let's Go!", onPress: () => router.back() }]
      );
    } else {
      Alert.alert("Invalid Code", "That access code is not valid. Please check with your provider.");
    }
  }

  function handleSubscribe() {
    if (!userId || !profile) {
      Alert.alert("Error", "Please complete your profile first.");
      return;
    }
    if (!price?.id) {
      Alert.alert("Error", "No subscription plan available yet. Please try again later.");
      return;
    }
    createCheckout.mutate({
      data: {
        userId,
        email: profile.email || `${userId}@advancedvitality.app`,
        priceId: price.id,
      },
    });
  }

  if (profile?.isPremium) {
    return (
      <View style={[{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center", padding: 32 }]}>
        <View style={[styles.premiumCard, { backgroundColor: "#22C55E15" }]}>
          <Feather name="check-circle" size={48} color="#22C55E" style={{ marginBottom: 16 }} />
          <Text style={{ color: "#22C55E", fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 8 }}>
            Full Access Active
          </Text>
          <Text style={{ color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 }}>
            You have complete access to all Advanced Vitality features.
          </Text>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Text style={{ color: "#22C55E", fontSize: 15, fontFamily: "Inter_600SemiBold" }}>Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[{ flex: 1, backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={["#0891B2", "#06B6D4"]}
        style={styles.hero}
      >
        <Image
          source={require("../assets/images/av-logo.png")}
          style={{ width: 200, height: 80, marginBottom: 20 }}
          contentFit="contain"
        />
        <Text style={styles.heroTitle}>Advanced Vitality</Text>
        <Text style={styles.heroSubtitle}>
          The complete AI health companion for HRT and GLP-1 patients
        </Text>
      </LinearGradient>

      <View style={{ paddingHorizontal: 20, marginTop: -20 }}>
        <View style={[styles.codeBox, { backgroundColor: colors.card }]}>
          <Pressable
            onPress={() => setShowCodeEntry(!showCodeEntry)}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "#22C55E22", alignItems: "center", justifyContent: "center" }}>
                <Feather name="key" size={16} color="#22C55E" />
              </View>
              <View>
                <Text style={{ color: "#0F172A", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>Have an access code?</Text>
                <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" }}>Provided by your HRT or GLP-1 provider</Text>
              </View>
            </View>
            <Feather name={showCodeEntry ? "chevron-up" : "chevron-down"} size={18} color="#64748B" />
          </Pressable>

          {showCodeEntry && (
            <View style={{ marginTop: 16 }}>
              <TextInput
                style={[styles.codeInput, { backgroundColor: colors.background, color: "#0F172A", borderColor: colors.border }]}
                placeholder="Enter access code"
                placeholderTextColor="#64748B"
                value={codeInput}
                onChangeText={setCodeInput}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Pressable
                onPress={handleRedeemCode}
                disabled={redeemingCode || !codeInput.trim()}
                style={[styles.redeemBtn, (redeemingCode || !codeInput.trim()) && { opacity: 0.5 }]}
              >
                {redeemingCode ? (
                  <ActivityIndicator color="#000000" size="small" />
                ) : (
                  <Text style={styles.redeemBtnText}>Activate Access</Text>
                )}
              </Pressable>
            </View>
          )}
        </View>

        <View style={[styles.priceCard, { backgroundColor: colors.card, marginTop: 12 }]}>
          {loadingProducts ? (
            <View style={{ alignItems: "center", padding: 20 }}>
              <ActivityIndicator color="#06B6D4" size="small" />
              <Text style={{ color: "#64748B", marginTop: 8, fontFamily: "Inter_400Regular" }}>Loading plans...</Text>
            </View>
          ) : price ? (
            <View style={{ alignItems: "center" }}>
              <View style={[styles.priceBadge, { backgroundColor: "#22C55E22" }]}>
                <Text style={{ color: "#22C55E", fontSize: 12, fontFamily: "Inter_600SemiBold" }}>MONTHLY PLAN</Text>
              </View>
              <Text style={{ color: "#0F172A", fontSize: 36, fontFamily: "Inter_700Bold", marginTop: 12 }}>
                {formatPrice(price.unit_amount, price.currency)}
              </Text>
              <Text style={{ color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 }}>
                per month
              </Text>
              <Text style={{ color: "#22C55E", fontSize: 13, fontFamily: "Inter_500Medium" }}>
                Cancel anytime
              </Text>
            </View>
          ) : (
            <View style={{ alignItems: "center", padding: 20 }}>
              <Text style={{ color: "#0F172A", fontSize: 28, fontFamily: "Inter_700Bold" }}>$9.99/mo</Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 16, marginBottom: 24 }}>
          <Text style={styles.featuresTitle}>Everything included:</Text>
          <View style={{ gap: 10 }}>
            {FEATURES.map((f, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={[styles.featureIcon, { backgroundColor: "#22C55E22" }]}>
                  <Feather name={f.icon as any} size={16} color="#22C55E" />
                </View>
                <Text style={{ color: "#0F172A", fontSize: 14, fontFamily: "Inter_400Regular", flex: 1 }}>
                  {f.text}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleSubscribe}
          disabled={createCheckout.isPending}
          style={({ pressed }) => [styles.subscribeBtn, { opacity: pressed || createCheckout.isPending ? 0.7 : 1 }]}
        >
          <LinearGradient
            colors={["#0D9488", "#22C55E"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.subscribeBtnInner}
          >
            {createCheckout.isPending ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.subscribeBtnText}>Opening checkout...</Text>
              </View>
            ) : (
              <Text style={styles.subscribeBtnText}>
                {price ? `Subscribe for ${formatPrice(price.unit_amount, price.currency)}/mo` : "Subscribe Now"}
              </Text>
            )}
          </LinearGradient>
        </Pressable>

        <Text style={styles.legalText}>
          Billed monthly. Cancel anytime. By subscribing, you agree to our Terms of Service and Privacy Policy.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { padding: 32, paddingTop: 60, alignItems: "center" },
  heroTitle: { color: "#FFFFFF", fontSize: 26, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 8 },
  heroSubtitle: { color: "#6EE7B7", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 21, maxWidth: 280 },
  codeBox: { borderRadius: 16, padding: 16 },
  codeInput: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 10 },
  redeemBtn: { backgroundColor: "#22C55E", borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  redeemBtnText: { color: "#000000", fontSize: 14, fontFamily: "Inter_700Bold" },
  priceCard: { borderRadius: 20, padding: 24, alignItems: "center" },
  priceBadge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  featuresTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 14 },
  featureIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  subscribeBtn: { borderRadius: 16, overflow: "hidden", marginBottom: 12 },
  subscribeBtnInner: { paddingVertical: 18, alignItems: "center" },
  subscribeBtnText: { color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  legalText: { color: "#64748B", fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 16 },
  premiumCard: { borderRadius: 20, padding: 32, alignItems: "center", width: "100%" },
  backBtn: { marginTop: 20, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12, backgroundColor: "#22C55E22" },
});
