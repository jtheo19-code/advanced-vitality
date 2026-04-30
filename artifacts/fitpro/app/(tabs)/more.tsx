import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface MenuItemProps {
  icon: string;
  label: string;
  description: string;
  color: string;
  onPress: () => void;
  badge?: string;
}

function MenuItem({ icon, label, description, color, onPress, badge }: MenuItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.7 : 1, backgroundColor: "#0F1626" }]}
    >
      <View style={[styles.menuIcon, { backgroundColor: color + "22" }]}>
        <Feather name={icon as any} size={22} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={styles.menuLabel}>{label}</Text>
          {badge && (
            <View style={[styles.badge, { backgroundColor: color + "22" }]}>
              <Text style={{ color, fontSize: 10, fontFamily: "Inter_600SemiBold" }}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.menuDescription}>{description}</Text>
      </View>
      <Feather name="chevron-right" size={16} color="#1E2D44" />
    </Pressable>
  );
}

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useApp();
  const isPremium = profile?.isPremium ?? false;

  return (
    <ScrollView
      style={[{ flex: 1, backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 100,
        paddingHorizontal: 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ alignItems: "center", marginBottom: 24 }}>
        <Image
          source={require("../../assets/images/av-logo.jpg")}
          style={{ width: 220, height: 88 }}
          contentFit="contain"
        />
      </View>

      {!isPremium && (
        <Pressable
          onPress={() => router.push("/subscription")}
          style={{ marginBottom: 20, borderRadius: 16, overflow: "hidden" }}
        >
          <LinearGradient
            colors={["#0A2A1A", "#10B981"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.premiumBanner}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#FFFFFF", fontSize: 16, fontFamily: "Inter_700Bold" }}>Enter Your Access Code</Text>
              <Text style={{ color: "#6EE7B7", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                Provided by your HRT or GLP-1 provider
              </Text>
            </View>
            <View style={styles.premiumBadge}>
              <Feather name="key" size={14} color="#10B981" />
              <Text style={{ color: "#10B981", fontSize: 13, fontFamily: "Inter_700Bold", marginLeft: 4 }}>
                Free
              </Text>
            </View>
          </LinearGradient>
        </Pressable>
      )}

      {isPremium && (
        <View style={[styles.premiumCard, { backgroundColor: "#10B98115" }]}>
          <Feather name="check-circle" size={18} color="#10B981" />
          <Text style={{ color: "#10B981", fontSize: 14, fontFamily: "Inter_600SemiBold", marginLeft: 8 }}>
            Advanced Vitality — Full Access
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>AI Tools</Text>
      <View style={{ gap: 8, marginBottom: 20 }}>
        <MenuItem
          icon="layers"
          label="Supplement Stack"
          description="NuEthix-powered supplement recommendations"
          color="#8B5CF6"
          onPress={() => router.push("/supplements")}
        />
        <MenuItem
          icon="activity"
          label="Lab Analyzer"
          description="Analyze Quest & LabCorp results with AI"
          color="#F59E0B"
          onPress={() => router.push("/labs")}
        />
      </View>

      <Text style={styles.sectionTitle}>Community</Text>
      <View style={{ gap: 8, marginBottom: 20 }}>
        <MenuItem
          icon="users"
          label="Community Board"
          description="Connect with other Advanced Vitality members"
          color="#3B82F6"
          badge="Live"
          onPress={() => router.push("/community")}
        />
      </View>

      <Text style={styles.sectionTitle}>Profile</Text>
      <View style={{ gap: 8, marginBottom: 20 }}>
        <Pressable
          onPress={() => router.push("/onboarding")}
          style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.7 : 1, backgroundColor: "#0F1626" }]}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#10B98122" }]}>
            <Feather name="user" size={22} color="#10B981" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuLabel}>{profile?.name || "Your Profile"}</Text>
            <Text style={styles.menuDescription}>Edit goals, stats & preferences</Text>
          </View>
          <Feather name="chevron-right" size={16} color="#1E2D44" />
        </Pressable>
      </View>

      <View style={{ alignItems: "center", marginTop: 8 }}>
        <Text style={{ color: "#1E2D44", fontSize: 11, fontFamily: "Inter_400Regular" }}>
          Powered by NuEthix Formulations · nuethix.com
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 14, padding: 14 },
  menuIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  menuLabel: { color: "#F1F5F9", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  menuDescription: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, flexDirection: "row", alignItems: "center" },
  premiumBanner: { flexDirection: "row", alignItems: "center", borderRadius: 16, padding: 18 },
  premiumBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF22", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  premiumCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 14, marginBottom: 20 },
});
