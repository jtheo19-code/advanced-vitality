import { Feather } from "@expo/vector-icons";
import * as Linking from "expo-linking";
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
import { useGenerateSupplements } from "@workspace/api-client-react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Supplement {
  name: string;
  dosage: string;
  timing: string;
  benefit: string;
  priority: "essential" | "recommended" | "optional";
  brand?: string;
  url?: string;
}

const PRIORITY_COLORS: Record<string, { color: string; label: string }> = {
  essential: { color: "#EF4444", label: "Essential" },
  recommended: { color: "#F59E0B", label: "Recommended" },
  optional: { color: "#64748B", label: "Optional" },
};

export default function SupplementsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const [recs, setRecs] = useState<{ supplements: Supplement[]; notes: string[]; disclaimer: string } | null>(null);
  const [loaded, setLoaded] = useState(false);

  React.useEffect(() => {
    loadCached();
  }, []);

  async function loadCached() {
    try {
      const cached = await AsyncStorage.getItem("@fitpro/supplements");
      if (cached) setRecs(JSON.parse(cached));
    } catch {}
    setLoaded(true);
  }

  const generateSupplements = useGenerateSupplements({
    mutation: {
      onSuccess: async (data) => {
        setRecs(data as any);
        await AsyncStorage.setItem("@fitpro/supplements", JSON.stringify(data));
      },
      onError: () => Alert.alert("Error", "Failed to generate supplement recommendations."),
    },
  });

  function handleGenerate() {
    if (!profile) {
      Alert.alert("Profile Required", "Complete your profile first.");
      return;
    }
    generateSupplements.mutate({
      data: {
        goal: profile.goal,
        sex: profile.sex,
        age: profile.age,
        bodyFatPercent: profile.bodyFatPercent,
        activityLevel: profile.activityLevel,
      },
    });
  }

  const priorityOrder = ["essential", "recommended", "optional"];
  const sorted = recs?.supplements?.slice().sort((a, b) => {
    return priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority);
  });

  return (
    <ScrollView
      style={[{ flex: 1, backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: 16,
        paddingBottom: insets.bottom + 40,
        paddingHorizontal: 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <View>
          <Text style={styles.pageTitle}>Supplement Stack</Text>
          <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular" }}>
            AI-powered for your {profile?.goal?.replace("_", " ") || "goals"}
          </Text>
        </View>
        <Pressable
          onPress={handleGenerate}
          disabled={generateSupplements.isPending}
          style={({ pressed }) => [styles.generateBtn, { opacity: pressed || generateSupplements.isPending ? 0.7 : 1 }]}
        >
          {generateSupplements.isPending ? (
            <ActivityIndicator color="#8B5CF6" size="small" />
          ) : (
            <Feather name="refresh-cw" size={16} color="#8B5CF6" />
          )}
        </Pressable>
      </View>

      {!recs && !generateSupplements.isPending && (
        <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
          <Feather name="layers" size={40} color="#8B5CF6" style={{ marginBottom: 16 }} />
          <Text style={styles.emptyTitle}>No Stack Generated</Text>
          <Text style={styles.emptySubtitle}>
            Get evidence-based supplement recommendations tailored to your goal, age, and activity level.
          </Text>
          <Pressable
            onPress={handleGenerate}
            disabled={generateSupplements.isPending || !profile}
            style={({ pressed }) => [styles.primaryBtn, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Text style={styles.primaryBtnText}>Generate My Stack</Text>
          </Pressable>
        </View>
      )}

      {generateSupplements.isPending && (
        <View style={{ alignItems: "center", padding: 40 }}>
          <ActivityIndicator color="#8B5CF6" size="large" />
          <Text style={{ color: "#64748B", marginTop: 16, fontFamily: "Inter_500Medium" }}>
            AI is analyzing your profile...
          </Text>
        </View>
      )}

      {recs && sorted && (
        <>
          <View style={{ gap: 8, marginBottom: 16 }}>
            {sorted.map((s, i) => {
              const p = PRIORITY_COLORS[s.priority] || PRIORITY_COLORS.optional;
              return (
                <View key={i} style={[styles.suppCard, { backgroundColor: colors.card }]}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <Text style={{ color: "#F1F5F9", fontSize: 16, fontFamily: "Inter_700Bold", flex: 1 }}>{s.name}</Text>
                    <View style={[styles.priorityBadge, { backgroundColor: p.color + "22" }]}>
                      <Text style={{ color: p.color, fontSize: 11, fontFamily: "Inter_600SemiBold" }}>{p.label}</Text>
                    </View>
                  </View>
                  <Text style={{ color: "#94A3B8", fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 10 }}>
                    {s.benefit}
                  </Text>
                  <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
                    <View style={styles.metaTag}>
                      <Feather name="droplet" size={12} color="#64748B" />
                      <Text style={styles.metaTagText}>{s.dosage}</Text>
                    </View>
                    <View style={styles.metaTag}>
                      <Feather name="clock" size={12} color="#64748B" />
                      <Text style={styles.metaTagText}>{s.timing}</Text>
                    </View>
                    {s.brand === "NuEthix" && s.url && (
                      <Pressable
                        onPress={() => Linking.openURL(s.url!)}
                        style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#10B98122", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}
                      >
                        <Feather name="external-link" size={11} color="#10B981" />
                        <Text style={{ color: "#10B981", fontSize: 11, fontFamily: "Inter_600SemiBold" }}>Shop NuEthix</Text>
                      </Pressable>
                    )}
                  </View>
                  {s.brand === "NuEthix" && (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#10B981" }} />
                      <Text style={{ color: "#10B981", fontSize: 11, fontFamily: "Inter_500Medium" }}>NuEthix Formulations · nuethix.com</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          {recs.notes && recs.notes.length > 0 && (
            <View style={[styles.notesCard, { backgroundColor: colors.card }]}>
              <Text style={styles.notesTitle}>Tips</Text>
              {recs.notes.map((note, i) => (
                <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 6 }}>
                  <Text style={{ color: "#10B981", marginTop: 1 }}>•</Text>
                  <Text style={{ color: "#94A3B8", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 }}>{note}</Text>
                </View>
              ))}
            </View>
          )}

          {recs.disclaimer && (
            <View style={[styles.disclaimer, { backgroundColor: "#F59E0B11" }]}>
              <Feather name="alert-triangle" size={14} color="#F59E0B" />
              <Text style={{ color: "#F59E0B", fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 }}>
                {recs.disclaimer}
              </Text>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pageTitle: { color: "#F1F5F9", fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 2 },
  generateBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#8B5CF622", justifyContent: "center", alignItems: "center" },
  emptyCard: { borderRadius: 16, padding: 32, alignItems: "center", marginTop: 40 },
  emptyTitle: { color: "#F1F5F9", fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  emptySubtitle: { color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  primaryBtn: { backgroundColor: "#8B5CF6", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, alignItems: "center" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" },
  suppCard: { borderRadius: 14, padding: 16 },
  priorityBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  metaTag: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#1E2D44", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  metaTagText: { color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" },
  notesCard: { borderRadius: 14, padding: 16, marginBottom: 12 },
  notesTitle: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  disclaimer: { flexDirection: "row", alignItems: "flex-start", gap: 8, borderRadius: 12, padding: 14 },
});
