import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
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
      style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.7 : 1, backgroundColor: "#FFFFFF" }]}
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
      <Feather name="chevron-right" size={16} color="#D1E9E6" />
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

      <View style={[styles.premiumCard, { backgroundColor: "#22C55E15", marginBottom: 20 }]}>
        <Feather name="check-circle" size={18} color="#22C55E" />
        <Text style={{ color: "#22C55E", fontSize: 14, fontFamily: "Inter_600SemiBold", marginLeft: 8 }}>
          {isPremium ? "Advanced Vitality — Premium Member" : "Advanced Vitality — Active"}
        </Text>
      </View>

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
          color="#06B6D4"
          badge="Live"
          onPress={() => router.push("/community")}
        />
      </View>

      <Text style={styles.sectionTitle}>Profile</Text>
      <View style={{ gap: 8, marginBottom: 20 }}>
        <Pressable
          onPress={() => router.push("/onboarding")}
          style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.7 : 1, backgroundColor: "#FFFFFF" }]}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#22C55E22" }]}>
            <Feather name="user" size={22} color="#22C55E" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuLabel}>{profile?.name || "Your Profile"}</Text>
            <Text style={styles.menuDescription}>Edit goals, stats & preferences</Text>
          </View>
          <Feather name="chevron-right" size={16} color="#D1E9E6" />
        </Pressable>
      </View>

      <View style={{ alignItems: "center", marginTop: 8 }}>
        <Text style={{ color: "#D1E9E6", fontSize: 11, fontFamily: "Inter_400Regular" }}>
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
  menuLabel: { color: "#0F172A", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  menuDescription: { color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, flexDirection: "row", alignItems: "center" },
  premiumCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 14 },
});
