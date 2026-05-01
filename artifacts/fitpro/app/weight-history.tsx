import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Svg, Polyline, Line, Circle, Text as SvgText } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const WEIGHT_KEY = "@fitpro/weightEntries";
const SCREEN_W = Dimensions.get("window").width;
const CHART_W = SCREEN_W - 64;
const CHART_H = 160;
const PAD = { top: 16, bottom: 28, left: 8, right: 8 };

interface WeightEntry {
  date: string;
  weightLbs: number;
}

function formatDate(s: string) {
  return new Date(s + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateShort(s: string) {
  return new Date(s + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getDayOfWeek(s: string) {
  return new Date(s + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
}

export default function WeightHistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const stored = await AsyncStorage.getItem(WEIGHT_KEY);
    if (stored) setEntries(JSON.parse(stored));
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  async function deleteEntry(date: string) {
    Alert.alert(
      "Delete Entry",
      `Remove the weight entry for ${formatDate(date)}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const updated = entries.filter(e => e.date !== date);
            setEntries(updated);
            await AsyncStorage.setItem(WEIGHT_KEY, JSON.stringify(updated));
          },
        },
      ]
    );
  }

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const newestFirst = [...sorted].reverse();

  const weights = sorted.map(e => e.weightLbs);
  const minW = weights.length ? Math.min(...weights) : 0;
  const maxW = weights.length ? Math.max(...weights) : 1;
  const range = maxW - minW || 1;

  const totalChange = weights.length >= 2 ? weights[weights.length - 1] - weights[0] : null;
  const currentWeight = newestFirst[0]?.weightLbs ?? null;

  function toChartPoint(index: number, weight: number) {
    const x = PAD.left + (index / Math.max(sorted.length - 1, 1)) * (CHART_W - PAD.left - PAD.right);
    const y = PAD.top + ((maxW - weight) / range) * (CHART_H - PAD.top - PAD.bottom);
    return { x, y };
  }

  const points = sorted.map((e, i) => toChartPoint(i, e.weightLbs));
  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(" ");

  const labelStep = sorted.length <= 7 ? 1 : Math.ceil(sorted.length / 6);
  const labelIndices = sorted
    .map((_, i) => i)
    .filter(i => i === 0 || i === sorted.length - 1 || i % labelStep === 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#06B6D4" />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={20} color="#0F172A" />
          </Pressable>
          <Text style={styles.screenTitle}>Weight History</Text>
          <View style={{ width: 40 }} />
        </View>

        {entries.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <Feather name="bar-chart-2" size={40} color="#06B6D4" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Entries Yet</Text>
            <Text style={styles.emptySubtitle}>
              Log your weight on the Progress screen and it will appear here.
            </Text>
          </View>
        ) : (
          <>
            {/* Summary row */}
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
              <View style={[styles.statBox, { backgroundColor: colors.card, flex: 1 }]}>
                <Text style={styles.statLabel}>Current</Text>
                <Text style={styles.statValue}>{currentWeight?.toFixed(1)}</Text>
                <Text style={styles.statUnit}>lbs</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.card, flex: 1 }]}>
                <Text style={styles.statLabel}>Entries</Text>
                <Text style={styles.statValue}>{entries.length}</Text>
                <Text style={styles.statUnit}>logged</Text>
              </View>
              {totalChange !== null && (
                <View style={[styles.statBox, {
                  backgroundColor: totalChange < 0 ? "#22C55E11" : totalChange > 0 ? "#EF444411" : colors.card,
                  flex: 1,
                }]}>
                  <Text style={styles.statLabel}>Total Change</Text>
                  <Text style={[styles.statValue, {
                    color: totalChange < 0 ? "#22C55E" : totalChange > 0 ? "#EF4444" : "#64748B",
                  }]}>
                    {totalChange > 0 ? "+" : ""}{totalChange.toFixed(1)}
                  </Text>
                  <Text style={[styles.statUnit, {
                    color: totalChange < 0 ? "#22C55E" : totalChange > 0 ? "#EF4444" : "#64748B",
                  }]}>
                    {totalChange < 0 ? "lbs lost" : totalChange > 0 ? "lbs gained" : "no change"}
                  </Text>
                </View>
              )}
            </View>

            {/* Min / Max row */}
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
              <View style={[styles.statBox, { backgroundColor: "#22C55E11", flex: 1 }]}>
                <Text style={[styles.statLabel, { color: "#22C55E" }]}>Lowest</Text>
                <Text style={[styles.statValue, { color: "#22C55E" }]}>{minW.toFixed(1)}</Text>
                <Text style={[styles.statUnit, { color: "#22C55E" }]}>lbs</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: "#EF444411", flex: 1 }]}>
                <Text style={[styles.statLabel, { color: "#EF4444" }]}>Highest</Text>
                <Text style={[styles.statValue, { color: "#EF4444" }]}>{maxW.toFixed(1)}</Text>
                <Text style={[styles.statUnit, { color: "#EF4444" }]}>lbs</Text>
              </View>
            </View>

            {/* Chart */}
            {sorted.length >= 2 && (
              <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
                <Text style={styles.sectionTitle}>Trend</Text>
                <Svg width={CHART_W} height={CHART_H}>
                  <Line
                    x1={PAD.left} y1={CHART_H - PAD.bottom}
                    x2={CHART_W - PAD.right} y2={CHART_H - PAD.bottom}
                    stroke="#1E293B" strokeWidth={1}
                  />
                  <Polyline
                    points={polylinePoints}
                    fill="none"
                    stroke="#06B6D4"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {points.map((p, i) => (
                    <Circle key={i} cx={p.x} cy={p.y} r={3} fill="#06B6D4" />
                  ))}
                  {labelIndices.map(i => (
                    <SvgText
                      key={i}
                      x={points[i].x}
                      y={CHART_H - PAD.bottom + 14}
                      fill="#64748B"
                      fontSize={9}
                      textAnchor="middle"
                      fontFamily="Inter_400Regular"
                    >
                      {formatDateShort(sorted[i].date)}
                    </SvgText>
                  ))}
                  <SvgText
                    x={PAD.left}
                    y={PAD.top + 4}
                    fill="#64748B"
                    fontSize={9}
                    textAnchor="start"
                    fontFamily="Inter_400Regular"
                  >
                    {maxW.toFixed(0)}
                  </SvgText>
                  <SvgText
                    x={PAD.left}
                    y={CHART_H - PAD.bottom - 4}
                    fill="#64748B"
                    fontSize={9}
                    textAnchor="start"
                    fontFamily="Inter_400Regular"
                  >
                    {minW.toFixed(0)}
                  </SvgText>
                </Svg>
              </View>
            )}

            {/* Entry list */}
            <View style={[styles.listCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.sectionTitle, { marginBottom: 4 }]}>All Entries</Text>
              <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 14 }}>
                Long-press an entry to delete it
              </Text>
              {newestFirst.map((entry, idx) => {
                const prev = newestFirst[idx + 1];
                const delta = prev ? entry.weightLbs - prev.weightLbs : null;
                return (
                  <Pressable
                    key={entry.date}
                    onLongPress={() => deleteEntry(entry.date)}
                    style={[styles.entryRow, idx < newestFirst.length - 1 && styles.entryBorder]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.entryDate}>
                        {getDayOfWeek(entry.date)}, {formatDate(entry.date)}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                      {delta !== null && (
                        <Text style={[styles.entryDelta, {
                          color: delta < 0 ? "#22C55E" : delta > 0 ? "#EF4444" : "#64748B",
                        }]}>
                          {delta > 0 ? "+" : ""}{delta.toFixed(1)}
                        </Text>
                      )}
                      <Text style={styles.entryWeight}>{entry.weightLbs.toFixed(1)} lbs</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  backBtn: {
    width: 40, height: 40,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  screenTitle: {
    color: "#0F172A",
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  emptyCard: {
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    marginTop: 40,
  },
  emptyTitle: {
    color: "#0F172A",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
  },
  emptySubtitle: {
    color: "#64748B",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  statBox: {
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  statLabel: {
    color: "#64748B",
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginBottom: 4,
  },
  statValue: {
    color: "#0F172A",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 26,
  },
  statUnit: {
    color: "#64748B",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  chartCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    overflow: "hidden",
  },
  sectionTitle: {
    color: "#0F172A",
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
  },
  listCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
  },
  entryBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  entryDate: {
    color: "#0F172A",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  entryWeight: {
    color: "#06B6D4",
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  entryDelta: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});
