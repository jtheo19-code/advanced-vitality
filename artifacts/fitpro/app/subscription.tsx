import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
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
import { useCreateCheckout, useGetStripeProducts } from "@workspace/api-client-react";

const FEATURES = [
  { icon: "users", text: "Access the premium community board" },
  { icon: "zap", text: "Unlimited AI workout & nutrition plans" },
  { icon: "activity", text: "Advanced lab analysis & tracking" },
  { icon: "layers", text: "Personalized supplement recommendations" },
  { icon: "trending-up", text: "Progress analytics & insights" },
  { icon: "refresh-cw", text: "Monthly program updates" },
];

export default function SubscriptionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId, profile, refreshSubscription } = useApp();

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
        email: profile.email || `${userId}@fitpro.app`,
        priceId: price.id,
      },
    });
  }

  if (profile?.isPremium) {
    return (
      <View style={[{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center", padding: 32 }]}>
        <View style={[styles.premiumCard, { backgroundColor: "#10B98115" }]}>
          <Feather name="check-circle" size={48} color="#10B981" style={{ marginBottom: 16 }} />
          <Text style={{ color: "#10B981", fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 8 }}>
            You're Premium!
          </Text>
          <Text style={{ color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 }}>
            You have full access to all FitPro premium features including the community board, unlimited AI plans, and more.
          </Text>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Text style={{ color: "#10B981", fontSize: 15, fontFamily: "Inter_600SemiBold" }}>Go Back</Text>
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
        colors={["#1A3A6B", "#080C18"]}
        style={styles.hero}
      >
        <View style={[styles.iconRing, { backgroundColor: "#3B82F622" }]}>
          <Feather name="zap" size={40} color="#F59E0B" />
        </View>
        <Text style={styles.heroTitle}>FitPro Premium</Text>
        <Text style={styles.heroSubtitle}>
          Everything you need to transform your physique, all powered by AI
        </Text>
      </LinearGradient>

      <View style={{ paddingHorizontal: 20, marginTop: -20 }}>
        <View style={[styles.priceCard, { backgroundColor: colors.card }]}>
          {loadingProducts ? (
            <View style={{ alignItems: "center", padding: 20 }}>
              <ActivityIndicator color="#3B82F6" size="small" />
              <Text style={{ color: "#64748B", marginTop: 8, fontFamily: "Inter_400Regular" }}>Loading plans...</Text>
            </View>
          ) : price ? (
            <View style={{ alignItems: "center" }}>
              <View style={[styles.priceBadge, { backgroundColor: "#3B82F622" }]}>
                <Text style={{ color: "#3B82F6", fontSize: 12, fontFamily: "Inter_600SemiBold" }}>MOST POPULAR</Text>
              </View>
              <Text style={{ color: "#F1F5F9", fontSize: 36, fontFamily: "Inter_700Bold", marginTop: 12 }}>
                {formatPrice(price.unit_amount, price.currency)}
              </Text>
              <Text style={{ color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 }}>
                per month
              </Text>
              <Text style={{ color: "#10B981", fontSize: 13, fontFamily: "Inter_500Medium" }}>
                Cancel anytime
              </Text>
            </View>
          ) : (
            <View style={{ alignItems: "center", padding: 20 }}>
              <Text style={{ color: "#F1F5F9", fontSize: 28, fontFamily: "Inter_700Bold" }}>$9.99/mo</Text>
              <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular" }}>No plans configured yet</Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 16, marginBottom: 24 }}>
          <Text style={styles.featuresTitle}>What's included:</Text>
          <View style={{ gap: 10 }}>
            {FEATURES.map((f, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={[styles.featureIcon, { backgroundColor: "#3B82F622" }]}>
                  <Feather name={f.icon as any} size={16} color="#3B82F6" />
                </View>
                <Text style={{ color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_400Regular", flex: 1 }}>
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
            colors={["#3B82F6", "#1D4ED8"]}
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
  hero: { padding: 32, paddingTop: 48, alignItems: "center" },
  iconRing: { width: 80, height: 80, borderRadius: 40, justifyContent: "center", alignItems: "center", marginBottom: 16 },
  heroTitle: { color: "#FFFFFF", fontSize: 28, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 8 },
  heroSubtitle: { color: "#93C5FD", fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22, maxWidth: 280 },
  priceCard: { borderRadius: 20, padding: 24, alignItems: "center" },
  priceBadge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  featuresTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 14 },
  featureIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  subscribeBtn: { borderRadius: 16, overflow: "hidden", marginBottom: 12 },
  subscribeBtnInner: { paddingVertical: 18, alignItems: "center" },
  subscribeBtnText: { color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  legalText: { color: "#1E2D44", fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 16 },
  premiumCard: { borderRadius: 20, padding: 32, alignItems: "center", width: "100%" },
  backBtn: { marginTop: 20, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12, backgroundColor: "#10B98122" },
});
