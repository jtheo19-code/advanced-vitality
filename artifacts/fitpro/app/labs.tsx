import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { useColors } from "@/hooks/useColors";
import { useGetLabResults, useSaveLabResult } from "@workspace/api-client-react";

const LAB_TYPE_OPTIONS = [
  { label: "Quest Diagnostics", value: "quest" },
  { label: "LabCorp", value: "labcorp" },
  { label: "Other", value: "other" },
];
const LAB_TYPES = LAB_TYPE_OPTIONS.map(o => o.label);
const STATUS_COLORS: Record<string, string> = {
  normal: "#22C55E",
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

type InputMode = "pdf" | "manual";

export default function LabsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, userId } = useApp();

  const [labText, setLabText] = useState("");
  const [labTypeLabel, setLabTypeLabel] = useState("Quest Diagnostics");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [view, setView] = useState<"input" | "result">("input");
  const [inputMode, setInputMode] = useState<InputMode>("pdf");
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [pdfPages, setPdfPages] = useState<number | null>(null);
  const [parsingPdf, setParsingPdf] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);

  const labType = LAB_TYPE_OPTIONS.find(o => o.label === labTypeLabel)?.value ?? "other";
  const domain = process.env.EXPO_PUBLIC_DOMAIN ?? "";
  const apiBase = domain ? `https://${domain}/api` : "/api";

  const { data: savedLabs = [], refetch } = useGetLabResults(
    { userId: userId ?? "none" },
    { query: { enabled: !!userId } as any }
  );

  const saveLabResult = useSaveLabResult({
    mutation: {
      onSuccess: () => {
        refetch();
        Alert.alert("Saved", "Lab results saved to your history.");
      },
    },
  });

  async function handlePickPdf() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setPdfName(asset.name);
      setPdfPages(null);
      setLabText("");
      setParsingPdf(true);

      const formData = new FormData();
      if (Platform.OS === "web") {
        const blobResp = await fetch(asset.uri);
        const blob = await blobResp.blob();
        const file = new File([blob], asset.name, { type: "application/pdf" });
        formData.append("pdf", file);
      } else {
        formData.append("pdf", {
          uri: asset.uri,
          name: asset.name,
          type: "application/pdf",
        } as any);
      }

      const response = await fetch(`${apiBase}/labs/parse-pdf`, {
        method: "POST",
        body: formData,
      });

      const json = await response.json();
      if (!response.ok) {
        Alert.alert("PDF Error", json.error ?? "Could not read this PDF.");
        setPdfName(null);
        setParsingPdf(false);
        return;
      }

      setLabText(json.text);
      setPdfPages(json.pages);
      setParsingPdf(false);
    } catch {
      Alert.alert("Error", "Failed to open PDF. Please try again or paste your results manually.");
      setParsingPdf(false);
    }
  }

  function clearPdf() {
    setPdfName(null);
    setPdfPages(null);
    setLabText("");
  }

  async function handleAnalyze() {
    if (!labText.trim()) {
      Alert.alert(inputMode === "pdf" ? "No PDF" : "Required",
        inputMode === "pdf" ? "Please attach a PDF or switch to manual entry." : "Please paste your lab results.");
      return;
    }
    if (!profile) {
      Alert.alert("Profile Required", "Complete your profile first.");
      return;
    }
    setAnalyzing(true);
    setAnalyzeProgress(0);
    try {
      const resp = await fetch(`${apiBase}/ai/analyze-labs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId ?? "",
          labText: labText.trim(),
          labType,
          goal: profile.goal,
          age: profile.age,
          sex: profile.sex,
        }),
      });
      if (!resp.ok || !resp.body) {
        Alert.alert("Error", "Failed to connect to analysis server. Please try again.");
        return;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let resolved = false;
      while (!resolved) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const event = JSON.parse(line.slice(6));
            if (event.type === "result") {
              setAnalysisResult(event.data);
              setView("result");
              resolved = true;
            } else if (event.type === "progress") {
              setAnalyzeProgress(p => p + 1);
            } else if (event.type === "error") {
              Alert.alert("Error", event.error ?? "Failed to analyze lab results.");
              resolved = true;
            }
          } catch {}
        }
      }
    } catch (e: any) {
      Alert.alert("Error", "Failed to analyze lab results. Please try again.");
    } finally {
      setAnalyzing(false);
    }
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

  const canAnalyze = labText.trim().length > 0 && !parsingPdf && !analyzing;

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }]}>
      <View style={{ flexDirection: "row", padding: 16, gap: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Pressable
          onPress={() => setView("input")}
          style={[styles.tabBtn, view === "input" && { backgroundColor: "#06B6D422" }]}
        >
          <Text style={[styles.tabBtnText, view === "input" && { color: "#06B6D4" }]}>Analyze</Text>
        </Pressable>
        <Pressable
          onPress={() => setView("result")}
          disabled={!analysisResult}
          style={[styles.tabBtn, view === "result" && { backgroundColor: "#06B6D422" }, !analysisResult && { opacity: 0.4 }]}
        >
          <Text style={[styles.tabBtnText, view === "result" && { color: "#06B6D4" }]}>Results</Text>
        </Pressable>
      </View>

      {view === "input" && (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 20 }}>
            Attach your lab PDF from Quest Diagnostics, LabCorp, or any blood panel — our AI will analyze every marker and give you fitness-specific insights.
          </Text>

          <Text style={styles.sectionLabel}>Lab Source</Text>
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

          <Text style={styles.sectionLabel}>Input Method</Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
            <Pressable
              onPress={() => { setInputMode("pdf"); clearPdf(); }}
              style={[styles.modeChip, inputMode === "pdf" && styles.modeChipSelected]}
            >
              <Feather name="file-text" size={14} color={inputMode === "pdf" ? "#22C55E" : "#64748B"} />
              <Text style={[styles.modeChipText, inputMode === "pdf" && { color: "#22C55E" }]}>Attach PDF</Text>
            </Pressable>
            <Pressable
              onPress={() => { setInputMode("manual"); clearPdf(); }}
              style={[styles.modeChip, inputMode === "manual" && styles.modeChipSelected]}
            >
              <Feather name="edit-3" size={14} color={inputMode === "manual" ? "#06B6D4" : "#64748B"} />
              <Text style={[styles.modeChipText, inputMode === "manual" && { color: "#06B6D4" }]}>Paste Text</Text>
            </Pressable>
          </View>

          {inputMode === "pdf" && (
            <>
              {!pdfName ? (
                <Pressable
                  onPress={handlePickPdf}
                  disabled={parsingPdf}
                  style={[styles.pdfDropzone, { backgroundColor: colors.card, borderColor: "#22C55E33" }]}
                >
                  {parsingPdf ? (
                    <>
                      <ActivityIndicator color="#22C55E" size="large" />
                      <Text style={{ color: "#22C55E", fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 12 }}>
                        Reading PDF...
                      </Text>
                    </>
                  ) : (
                    <>
                      <View style={styles.pdfIconBg}>
                        <Feather name="file-text" size={28} color="#22C55E" />
                      </View>
                      <Text style={{ color: "#0F172A", fontSize: 16, fontFamily: "Inter_600SemiBold", marginTop: 14, marginBottom: 6 }}>
                        Tap to attach lab PDF
                      </Text>
                      <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" }}>
                        Supports PDFs from Quest Diagnostics, LabCorp, and most lab portals
                      </Text>
                      <View style={styles.pdfBtnInline}>
                        <Feather name="upload" size={14} color="#22C55E" />
                        <Text style={{ color: "#22C55E", fontSize: 13, fontFamily: "Inter_600SemiBold" }}>Choose PDF</Text>
                      </View>
                    </>
                  )}
                </Pressable>
              ) : (
                <View style={[styles.pdfAttachedCard, { backgroundColor: colors.card }]}>
                  <View style={[styles.pdfIconBg, { backgroundColor: "#22C55E22" }]}>
                    <Feather name="check-circle" size={22} color="#22C55E" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={{ color: "#0F172A", fontSize: 14, fontFamily: "Inter_600SemiBold" }} numberOfLines={1}>
                      {pdfName}
                    </Text>
                    <Text style={{ color: "#22C55E", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 }}>
                      {pdfPages ? `${pdfPages} page${pdfPages > 1 ? "s" : ""} extracted` : "Text extracted"}
                      {" · "}
                      <Text style={{ color: "#64748B" }}>Ready to analyze</Text>
                    </Text>
                  </View>
                  <Pressable onPress={handlePickPdf} style={{ padding: 6 }}>
                    <Feather name="refresh-cw" size={16} color="#64748B" />
                  </Pressable>
                  <Pressable onPress={clearPdf} style={{ padding: 6 }}>
                    <Feather name="x" size={16} color="#64748B" />
                  </Pressable>
                </View>
              )}
            </>
          )}

          {inputMode === "manual" && (
            <>
              <Text style={styles.sectionLabel}>Paste Your Lab Results</Text>
              <TextInput
                style={[styles.textarea, { backgroundColor: colors.card, color: "#0F172A", borderColor: colors.border }]}
                placeholder={`Example:\nTestosterone: 650 ng/dL (300-1000)\nVitamin D, 25-OH: 28 ng/mL (30-100)\nHbA1c: 5.2% (<5.7)\n...`}
                placeholderTextColor="#D1E9E6"
                multiline
                numberOfLines={10}
                textAlignVertical="top"
                value={labText}
                onChangeText={setLabText}
              />
            </>
          )}

          <Pressable
            onPress={handleAnalyze}
            disabled={!canAnalyze}
            style={[styles.analyzeBtn, !canAnalyze && { opacity: 0.5 }]}
          >
            {analyzing ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <ActivityIndicator color="#000000" size="small" />
                <Text style={styles.analyzeBtnText}>
                  {analyzeProgress === 0
                    ? "Reading labs..."
                    : `Analyzing${".".repeat((analyzeProgress % 3) + 1)}`}
                </Text>
              </View>
            ) : (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Feather name="zap" size={16} color="#000000" />
                <Text style={styles.analyzeBtnText}>
                  {pdfName ? "Analyze PDF Results" : "Analyze Lab Results"}
                </Text>
              </View>
            )}
          </Pressable>

          {(savedLabs as any[]).length > 0 && (
            <View style={{ marginTop: 8 }}>
              <Text style={styles.sectionLabel}>Previous Results</Text>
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
                    <Text style={{ color: "#0F172A", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>{lab.labType}</Text>
                    <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" }}>{lab.date ?? lab.labDate}</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color="#D1E9E6" />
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
            <Text style={styles.sectionLabel}>Summary</Text>
            <Text style={{ color: "#0F172A", fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 }}>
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

          <Text style={[styles.sectionLabel, { marginTop: 8 }]}>Markers</Text>
          <View style={{ gap: 8, marginBottom: 16 }}>
            {analysisResult.markers?.map((marker: any, i: number) => {
              const statusColor = getStatusColor(marker.status);
              return (
                <View key={i} style={[styles.markerRow, { backgroundColor: colors.card }]}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <Text style={{ color: "#0F172A", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>{marker.name}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: statusColor + "22" }]}>
                        <Text style={{ color: statusColor, fontSize: 10, fontFamily: "Inter_600SemiBold" }}>
                          {getStatusLabel(marker.status)}
                        </Text>
                      </View>
                    </View>
                    <Text style={{ color: "#0F172A", fontSize: 16, fontFamily: "Inter_700Bold" }}>
                      {marker.value} {marker.unit}
                    </Text>
                    <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 }}>
                      Ref: {marker.referenceRange}
                    </Text>
                    {marker.interpretation && (
                      <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 17 }}>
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
              <Text style={styles.sectionLabel}>Recommendations</Text>
              {analysisResult.recommendations.map((rec: string, i: number) => (
                <View key={i} style={{ flexDirection: "row", gap: 8, marginBottom: 6 }}>
                  <Text style={{ color: "#06B6D4", marginTop: 1 }}>•</Text>
                  <Text style={{ color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 }}>{rec}</Text>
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
            <Feather name="save" size={16} color="#06B6D4" />
            <Text style={{ color: "#06B6D4", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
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
  sectionLabel: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  typeChip: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: "#FFFFFF", alignItems: "center", borderWidth: 1, borderColor: "#D1E9E6" },
  typeChipSelected: { backgroundColor: "#06B6D422", borderColor: "#06B6D4" },
  typeChipText: { color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" },
  typeChipTextSelected: { color: "#06B6D4" },
  modeChip: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, paddingHorizontal: 10, borderRadius: 10, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1E9E6" },
  modeChipSelected: { borderColor: "#22C55E", backgroundColor: "#22C55E11" },
  modeChipText: { color: "#64748B", fontSize: 13, fontFamily: "Inter_500Medium" },
  pdfDropzone: { borderRadius: 16, borderWidth: 1.5, borderStyle: "dashed", padding: 36, alignItems: "center", marginBottom: 20 },
  pdfIconBg: { width: 60, height: 60, borderRadius: 16, backgroundColor: "#22C55E22", alignItems: "center", justifyContent: "center" },
  pdfBtnInline: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 20, backgroundColor: "#22C55E22", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  pdfAttachedCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 16, marginBottom: 20 },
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
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, padding: 14, backgroundColor: "#06B6D411" },
});
