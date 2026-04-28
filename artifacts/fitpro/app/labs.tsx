import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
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
import { useAnalyzeLabWork, useGetLabResults, useSaveLabResult } from "@workspace/api-client-react";

const LAB_TYPE_OPTIONS = [
  { label: "Quest Diagnostics", value: "quest" },
  { label: "LabCorp", value: "labcorp" },
  { label: "Other", value: "other" },
];
const LAB_TYPES = LAB_TYPE_OPTIONS.map(o => o.label);
const STATUS_COLORS: Record<string, string> = {
  normal: "#10B981",
  low: "#F59E0B",
  high: "#F97316",
  critical_low: "#EF4444",
  critical_high: "#EF4444",
};
const STATUS_LABELS: Record<string, string> = {
  normal: "Normal",
  low: "Low",
  high: "High",
  critical_low: "Critical Low",
  critical_high: "Critical High",
};

export default function LabsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, userId } = useApp();
  const [labText, setLabText] = useState("");
  const [labTypeLabel, setLabTypeLabel] = useState("Quest Diagnostics");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [view, setView] = useState<"input" | "result">("input");
  const labType = LAB_TYPE_OPTIONS.find(o => o.label === labTypeLabel)?.value ?? "other";

  const { data: savedLabs = [], refetch } = useGetLabResults(
    { userId: userId ?? "none" },
    { query: { enabled: !!userId } as any }
  );

  const analyzeLabWork = useAnalyzeLabWork({
    mutation: {
      onSuccess: (data) => {
        setAnalysisResult(data);
        setView("result");
      },
      onError: () => Alert.alert("Error", "Failed to analyze lab results. Please try again."),
    },
  });

  const saveLabResult = useSaveLabResult({
    mutation: {
      onSuccess: () => {
        refetch();
        Alert.alert("Saved", "Lab results saved to your history.");
      },
    },
  });

  function handleAnalyze() {
    if (!labText.trim()) {
      Alert.alert("Required", "Please paste your lab results.");
      return;
    }
    if (!profile) {
      Alert.alert("Profile Required", "Complete your profile first.");
      return;
    }
    analyzeLabWork.mutate({
      data: {
        userId: userId ?? "",
        labText: labText.trim(),
        labType: labType as any,
        goal: profile.goal,
        age: profile.age,
        sex: profile.sex,
      },
    });
  }

  function handleSave() {
    if (!userId || !analysisResult) return;
    saveLabResult.mutate({
      data: {
        userId,
        labType,
        analysis: analysisResult,
        date: new Date().toISOString().split("T")[0],
      },
    });
  }

  const getStatusColor = (status: string) => STATUS_COLORS[status] || "#64748B";
  const getStatusLabel = (status: string) => STATUS_LABELS[status] || status;

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }]}>
      <View style={{ flexDirection: "row", padding: 16, gap: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Pressable
          onPress={() => setView("input")}
          style={[styles.tabBtn, view === "input" && { backgroundColor: "#3B82F622" }]}
        >
          <Text style={[styles.tabBtnText, view === "input" && { color: "#3B82F6" }]}>Analyze</Text>
        </Pressable>
        <Pressable
          onPress={() => setView("result")}
          disabled={!analysisResult}
          style={[styles.tabBtn, view === "result" && { backgroundColor: "#3B82F622" }, !analysisResult && { opacity: 0.4 }]}
        >
          <Text style={[styles.tabBtnText, view === "result" && { color: "#3B82F6" }]}>Results</Text>
        </Pressable>
      </View>

      {view === "input" && (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 16 }}>
            Copy and paste your lab results from Quest Diagnostics, LabCorp, or any blood panel. Our AI will analyze every marker and give you fitness-specific insights.
          </Text>

          <Text style={styles.inputLabel}>Lab Source</Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
            {LAB_TYPES.map(t => (
              <Pressable
                key={t}
                onPress={() => setLabTypeLabel(t)}
                style={[styles.typeChip, labTypeLabel === t && styles.typeChipSelected]}
              >
                <Text style={[styles.typeChipText, labTypeLabel === t && styles.typeChipTextSelected]}>
                  {t}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.inputLabel}>Paste Your Lab Results</Text>
          <TextInput
            style={[styles.textarea, { backgroundColor: colors.card, color: "#F1F5F9", borderColor: colors.border }]}
            placeholder={`Example:\nTestosterone: 650 ng/dL (300-1000)\nVitamin D, 25-OH: 28 ng/mL (30-100)\nHbA1c: 5.2% (<5.7)\n...`}
            placeholderTextColor="#1E2D44"
            multiline
            numberOfLines={10}
            textAlignVertical="top"
            value={labText}
            onChangeText={setLabText}
          />

          <Pressable
            onPress={handleAnalyze}
            disabled={analyzeLabWork.isPending || !labText.trim()}
            style={[styles.analyzeBtn, (analyzeLabWork.isPending || !labText.trim()) && { opacity: 0.6 }]}
          >
            {analyzeLabWork.isPending ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.analyzeBtnText}>Analyzing with AI...</Text>
              </View>
            ) : (
              <Text style={styles.analyzeBtnText}>Analyze Lab Results</Text>
            )}
          </Pressable>

          {(savedLabs as any[]).length > 0 && (
            <View style={{ marginTop: 24 }}>
              <Text style={styles.inputLabel}>Previous Results</Text>
              {(savedLabs as any[]).map((lab: any) => (
                <Pressable
                  key={lab.id}
                  onPress={() => {
                    setAnalysisResult(lab.analysis);
                    setView("result");
                  }}
                  style={[styles.savedLabRow, { backgroundColor: colors.card }]}
                >
                  <Feather name="file-text" size={16} color="#F59E0B" />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>{lab.labType}</Text>
                    <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" }}>{lab.labDate}</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color="#1E2D44" />
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {view === "result" && analysisResult && (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={styles.inputLabel}>Summary</Text>
            <Text style={{ color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 }}>
              {analysisResult.summary}
            </Text>
          </View>

          {analysisResult.urgentFlags?.length > 0 && (
            <View style={[styles.urgentCard, { backgroundColor: "#EF444411" }]}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Feather name="alert-circle" size={16} color="#EF4444" />
                <Text style={{ color: "#EF4444", fontSize: 13, fontFamily: "Inter_700Bold" }}>Requires Attention</Text>
              </View>
              {analysisResult.urgentFlags.map((flag: string, i: number) => (
                <Text key={i} style={{ color: "#FCA5A5", fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 }}>
                  • {flag}
                </Text>
              ))}
            </View>
          )}

          <Text style={[styles.inputLabel, { marginTop: 8 }]}>Markers</Text>
          <View style={{ gap: 8, marginBottom: 16 }}>
            {analysisResult.markers?.map((marker: any, i: number) => {
              const statusColor = getStatusColor(marker.status);
              return (
                <View key={i} style={[styles.markerRow, { backgroundColor: colors.card }]}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <Text style={{ color: "#F1F5F9", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>{marker.name}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: statusColor + "22" }]}>
                        <Text style={{ color: statusColor, fontSize: 10, fontFamily: "Inter_600SemiBold" }}>
                          {getStatusLabel(marker.status)}
                        </Text>
                      </View>
                    </View>
                    <Text style={{ color: "#F1F5F9", fontSize: 16, fontFamily: "Inter_700Bold" }}>
                      {marker.value} {marker.unit}
                    </Text>
                    <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                      Ref: {marker.referenceRange}
                    </Text>
                    {marker.interpretation && (
                      <Text style={{ color: "#94A3B8", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 17 }}>
                        {marker.interpretation}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          {analysisResult.recommendations?.length > 0 && (
            <View style={[styles.recsCard, { backgroundColor: colors.card }]}>
              <Text style={styles.inputLabel}>Recommendations</Text>
              {analysisResult.recommendations.map((rec: string, i: number) => (
                <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 6 }}>
                  <Text style={{ color: "#3B82F6", marginTop: 1 }}>•</Text>
                  <Text style={{ color: "#94A3B8", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 }}>{rec}</Text>
                </View>
              ))}
            </View>
          )}

          {analysisResult.disclaimer && (
            <View style={[styles.disclaimer, { backgroundColor: "#F59E0B11" }]}>
              <Feather name="alert-triangle" size={14} color="#F59E0B" />
              <Text style={{ color: "#F59E0B", fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 }}>
                {analysisResult.disclaimer}
              </Text>
            </View>
          )}

          <Pressable
            onPress={handleSave}
            disabled={saveLabResult.isPending}
            style={[styles.saveBtn, saveLabResult.isPending && { opacity: 0.6 }]}
          >
            <Feather name="save" size={16} color="#3B82F6" />
            <Text style={{ color: "#3B82F6", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
              {saveLabResult.isPending ? "Saving..." : "Save to History"}
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  tabBtnText: { color: "#64748B", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  inputLabel: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  typeChip: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: "#0F1626", alignItems: "center", borderWidth: 1, borderColor: "#1E2D44" },
  typeChipSelected: { backgroundColor: "#3B82F622", borderColor: "#3B82F6" },
  typeChipText: { color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" },
  typeChipTextSelected: { color: "#3B82F6" },
  textarea: { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 14, fontFamily: "Inter_400Regular", height: 200, marginBottom: 20, lineHeight: 20 },
  analyzeBtn: { backgroundColor: "#F59E0B", borderRadius: 14, paddingVertical: 16, alignItems: "center", marginBottom: 20 },
  analyzeBtnText: { color: "#000000", fontSize: 15, fontFamily: "Inter_700Bold" },
  savedLabRow: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, padding: 14, marginBottom: 8 },
  summaryCard: { borderRadius: 14, padding: 16, marginBottom: 12 },
  urgentCard: { borderRadius: 14, padding: 14, marginBottom: 12 },
  markerRow: { borderRadius: 12, padding: 14 },
  statusBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  recsCard: { borderRadius: 14, padding: 16, marginBottom: 12 },
  disclaimer: { flexDirection: "row", alignItems: "flex-start", gap: 8, borderRadius: 12, padding: 14, marginBottom: 12 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, padding: 14, backgroundColor: "#3B82F611" },
});
