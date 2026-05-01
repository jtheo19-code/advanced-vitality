import { Feather } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Modal,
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
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PHOTO_SIZE = (SCREEN_WIDTH - 32 - 10) / 2;
const PHOTOS_DIR = `${FileSystem.documentDirectory}progressPhotos/`;
const PHOTOS_KEY = "@fitpro/progressPhotos_v2";
const WEIGHT_KEY = "@fitpro/weightEntries";

interface ProgressPhoto {
  id: string;
  uri: string;
  date: string;
  weightLbs?: number;
  note?: string;
}

interface WeightEntry {
  date: string;
  weightLbs: number;
}

const todayStr = () => new Date().toISOString().split("T")[0];

function daysBetween(a: string, b: string) {
  return Math.floor((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareModal, setCompareModal] = useState(false);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [weightInput, setWeightInput] = useState("");

  React.useEffect(() => {
    ensureDir().then(() => {
      loadPhotos();
      loadWeightEntries();
    });
  }, []);

  async function ensureDir() {
    if (Platform.OS === "web") return;
    const info = await FileSystem.getInfoAsync(PHOTOS_DIR);
    if (!info.exists) await FileSystem.makeDirectoryAsync(PHOTOS_DIR, { intermediates: true });
  }

  async function loadPhotos() {
    try {
      const stored = await AsyncStorage.getItem(PHOTOS_KEY);
      if (stored) {
        const parsed: ProgressPhoto[] = JSON.parse(stored);
        if (Platform.OS === "web") {
          const valid = parsed.filter(p => p.uri.startsWith("data:") || p.uri.startsWith("http"));
          if (valid.length !== parsed.length) {
            await AsyncStorage.setItem(PHOTOS_KEY, JSON.stringify(valid));
          }
          setPhotos(valid);
        } else {
          const valid: ProgressPhoto[] = [];
          for (const p of parsed) {
            const info = await FileSystem.getInfoAsync(p.uri);
            if (info.exists) valid.push(p);
          }
          if (valid.length !== parsed.length) {
            await AsyncStorage.setItem(PHOTOS_KEY, JSON.stringify(valid));
          }
          setPhotos(valid);
        }
      }
    } catch {}
    setLoaded(true);
  }

  async function savePhotos(updated: ProgressPhoto[]) {
    setPhotos(updated);
    await AsyncStorage.setItem(PHOTOS_KEY, JSON.stringify(updated));
  }

  async function loadWeightEntries() {
    try {
      const stored = await AsyncStorage.getItem(WEIGHT_KEY);
      if (stored) setWeightEntries(JSON.parse(stored));
    } catch {}
  }

  async function logWeight() {
    const val = parseFloat(weightInput);
    if (!val || val < 50 || val > 700) {
      Alert.alert("Invalid weight", "Please enter a valid weight in lbs.");
      return;
    }
    const today = todayStr();
    const updated = [
      ...weightEntries.filter(e => e.date !== today),
      { date: today, weightLbs: val },
    ].sort((a, b) => a.date.localeCompare(b.date));
    setWeightEntries(updated);
    setWeightInput("");
    await AsyncStorage.setItem(WEIGHT_KEY, JSON.stringify(updated));
  }

  async function persistPhoto(tempUri: string): Promise<string> {
    if (Platform.OS === "web") {
      if (tempUri.startsWith("data:")) return tempUri;
      const resp = await fetch(tempUri);
      const blob = await resp.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
    const filename = `photo_${Date.now()}.jpg`;
    const dest = `${PHOTOS_DIR}${filename}`;
    await FileSystem.copyAsync({ from: tempUri, to: dest });
    return dest;
  }

  async function handleAddPhoto() {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) {
      Alert.alert("Permission needed", "Enable photo library access in Settings.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true, aspect: [3, 4], quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) await confirmPhoto(result.assets[0].uri);
  }

  async function confirmPhoto(tempUri: string) {
    try {
      const permanentUri = await persistPhoto(tempUri);
      const photo: ProgressPhoto = {
        id: Date.now().toString(),
        uri: permanentUri,
        date: todayStr(),
      };
      const updated = [photo, ...photos];
      await savePhotos(updated);
    } catch (err) {
      Alert.alert("Error", "Could not save photo. Please try again.");
    }
  }

  async function deletePhoto(id: string) {
    Alert.alert("Delete Photo", "Are you sure you want to delete this progress photo?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const photo = photos.find(p => p.id === id);
          if (photo && Platform.OS !== "web") {
            try { await FileSystem.deleteAsync(photo.uri, { idempotent: true }); } catch {}
          }
          await savePhotos(photos.filter(p => p.id !== id));
        },
      },
    ]);
  }

  function toggleCompareSelect(id: string) {
    setSelectedIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  function getWeeklyStats() {
    const now = new Date();
    const dayMs = 86400000;
    const thisWeekStart = new Date(now.getTime() - 6 * dayMs).toISOString().split("T")[0];
    const lastWeekStart = new Date(now.getTime() - 13 * dayMs).toISOString().split("T")[0];
    const lastWeekEnd = new Date(now.getTime() - 7 * dayMs).toISOString().split("T")[0];
    const thisWeek = weightEntries.filter(e => e.date >= thisWeekStart);
    const lastWeek = weightEntries.filter(e => e.date >= lastWeekStart && e.date <= lastWeekEnd);
    const avg = (arr: WeightEntry[]) =>
      arr.length ? arr.reduce((s, e) => s + e.weightLbs, 0) / arr.length : null;
    return {
      thisAvg: avg(thisWeek), lastAvg: avg(lastWeek), thisCount: thisWeek.length,
    };
  }

  const lastPhoto = photos[0];
  const daysSinceLastPhoto = lastPhoto ? daysBetween(lastPhoto.date, todayStr()) : null;
  const showPhotoReminder = daysSinceLastPhoto !== null && daysSinceLastPhoto >= 7;
  const comparePhotos = photos.filter(p => selectedIds.includes(p.id));
  const formatDate = (s: string) =>
    new Date(s + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const todayEntry = weightEntries.find(e => e.date === todayStr());
  const { thisAvg, lastAvg, thisCount } = getWeeklyStats();
  const diff = thisAvg && lastAvg ? thisAvg - lastAvg : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <Text style={styles.screenTitle}>Progress</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {photos.length >= 2 && (
              <Pressable
                onPress={() => { setCompareMode(!compareMode); setSelectedIds([]); }}
                style={[styles.iconBtn, { backgroundColor: compareMode ? "#8B5CF622" : colors.card }]}
              >
                <Feather name="columns" size={16} color={compareMode ? "#8B5CF6" : "#8EAAA7"} />
              </Pressable>
            )}
            <Pressable onPress={handleAddPhoto} style={styles.addBtn}>
              <Feather name="camera" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add Photo</Text>
            </Pressable>
          </View>
        </View>

        {/* 7-day reminder banner */}
        {showPhotoReminder && (
          <Pressable onPress={handleAddPhoto} style={[styles.reminderBanner, { backgroundColor: "#8B5CF615", borderColor: "#8B5CF630" }]}>
            <View style={{ backgroundColor: "#8B5CF622", borderRadius: 8, padding: 8 }}>
              <Feather name="camera" size={18} color="#8B5CF6" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#8B5CF6", fontSize: 14, fontFamily: "Inter_700Bold" }}>
                Time for a new photo!
              </Text>
              <Text style={{ color: "#7C3AED", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 }}>
                Your last photo was {daysSinceLastPhoto} days ago. Take one now to track your progress.
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color="#8B5CF6" />
          </Pressable>
        )}

        {/* Weight tracker */}
        <View style={[styles.weightCard, { backgroundColor: colors.card }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <Feather name="activity" size={16} color="#14B8A6" />
            <Text style={{ color: "#F0FDFA", fontSize: 15, fontFamily: "Inter_700Bold" }}>Daily Weight</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 10, marginBottom: 12 }}>
            <TextInput
              style={[styles.weightInput, { backgroundColor: colors.background, color: "#F0FDFA" }]}
              placeholder={todayEntry ? `Today: ${todayEntry.weightLbs} lbs` : "Enter today's weight (lbs)"}
              placeholderTextColor="#8EAAA7"
              keyboardType="decimal-pad"
              value={weightInput}
              onChangeText={setWeightInput}
              returnKeyType="done"
              onSubmitEditing={logWeight}
            />
            <Pressable onPress={logWeight} style={styles.logWeightBtn}>
              <Text style={{ color: "#FFFFFF", fontSize: 13, fontFamily: "Inter_700Bold" }}>
                {todayEntry ? "Update" : "Log"}
              </Text>
            </Pressable>
          </View>
          {thisAvg !== null ? (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={[styles.weekStatBox, { backgroundColor: "#14B8A611", flex: 1 }]}>
                <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 2 }}>This Week Avg</Text>
                <Text style={{ color: "#14B8A6", fontSize: 18, fontFamily: "Inter_700Bold" }}>{thisAvg.toFixed(1)}</Text>
                <Text style={{ color: "#8EAAA7", fontSize: 10, fontFamily: "Inter_400Regular" }}>lbs · {thisCount} {thisCount === 1 ? "entry" : "entries"}</Text>
              </View>
              {diff !== null && (
                <View style={[styles.weekStatBox, {
                  backgroundColor: diff < 0 ? "#22C55E11" : diff > 0 ? "#EF444411" : "#1E293B", flex: 1,
                }]}>
                  <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 2 }}>vs Last Week</Text>
                  <Text style={{ fontSize: 18, fontFamily: "Inter_700Bold", color: diff < 0 ? "#22C55E" : diff > 0 ? "#EF4444" : "#8EAAA7" }}>
                    {diff > 0 ? "+" : ""}{diff.toFixed(1)}
                  </Text>
                  <Text style={{ fontSize: 10, fontFamily: "Inter_600SemiBold", color: diff < 0 ? "#22C55E" : diff > 0 ? "#EF4444" : "#8EAAA7" }}>
                    {diff < 0 ? "lbs lost" : diff > 0 ? "lbs gained" : "no change"}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={{ color: "#8EAAA7", fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 4 }}>
              Log your weight daily to see weekly trends.
            </Text>
          )}
          {weightEntries.length > 0 && (
            <Pressable
              onPress={() => router.push("/weight-history" as never)}
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#1E293B" }}
            >
              <Feather name="list" size={14} color="#14B8A6" />
              <Text style={{ color: "#14B8A6", fontSize: 13, fontFamily: "Inter_600SemiBold" }}>
                View Full History ({weightEntries.length} {weightEntries.length === 1 ? "entry" : "entries"})
              </Text>
              <Feather name="chevron-right" size={14} color="#14B8A6" />
            </Pressable>
          )}
        </View>

        <View style={{ height: 16 }} />

        {/* Compare mode banner */}
        {compareMode && (
          <View style={[styles.compareHint, { backgroundColor: "#8B5CF622" }]}>
            <Feather name="info" size={14} color="#8B5CF6" />
            <Text style={{ color: "#8B5CF6", fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 }}>
              Select 2 photos to compare. ({selectedIds.length}/2 selected)
            </Text>
            {selectedIds.length === 2 && (
              <Pressable
                onPress={() => setCompareModal(true)}
                style={{ backgroundColor: "#8B5CF6", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontFamily: "Inter_600SemiBold" }}>Compare</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Photos grid */}
        {photos.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <Feather name="camera" size={40} color="#8B5CF6" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Progress Photos</Text>
            <Text style={styles.emptySubtitle}>
              Use the Add Photo button above to track your transformation over time.
            </Text>
          </View>
        ) : (
          <>
            {/* Photo streak info */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <Text style={{ color: "#8EAAA7", fontSize: 13, fontFamily: "Inter_500Medium" }}>
                {photos.length} {photos.length === 1 ? "photo" : "photos"} saved
              </Text>
              {daysSinceLastPhoto !== null && daysSinceLastPhoto < 7 && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#22C55E15", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Feather name="clock" size={11} color="#22C55E" />
                  <Text style={{ color: "#22C55E", fontSize: 11, fontFamily: "Inter_600SemiBold" }}>
                    Next photo in {7 - daysSinceLastPhoto} {7 - daysSinceLastPhoto === 1 ? "day" : "days"}
                  </Text>
                </View>
              )}
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {photos.map(photo => {
                const isSelected = selectedIds.includes(photo.id);
                return (
                  <Pressable
                    key={photo.id}
                    onPress={() => compareMode ? toggleCompareSelect(photo.id) : undefined}
                    onLongPress={() => deletePhoto(photo.id)}
                    style={{ width: PHOTO_SIZE }}
                  >
                    <View style={[styles.photoCard, isSelected && { borderColor: "#8B5CF6", borderWidth: 2 }]}>
                      <Image
                        source={{ uri: photo.uri }}
                        style={{ width: "100%", height: PHOTO_SIZE * 1.3, borderRadius: 12 }}
                        contentFit="cover"
                        cachePolicy="none"
                      />
                      {isSelected && (
                        <View style={styles.selectedOverlay}>
                          <Feather name="check-circle" size={24} color="#8B5CF6" />
                        </View>
                      )}
                      <View style={styles.photoMeta}>
                        <Text style={styles.photoDate}>{formatDate(photo.date)}</Text>
                        {photo.weightLbs && (
                          <Text style={styles.photoWeight}>{photo.weightLbs} lbs</Text>
                        )}
                      </View>
                      <Text style={{ color: "#6EA8A4", fontSize: 10, fontFamily: "Inter_400Regular", paddingHorizontal: 8, paddingBottom: 6 }}>
                        Hold to delete
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* Compare modal */}
      <Modal visible={compareModal} animationType="fade" presentationStyle="fullScreen">
        <View style={{ flex: 1, backgroundColor: "#000000" }}>
          <Pressable
            onPress={() => setCompareModal(false)}
            style={{ position: "absolute", top: insets.top + 16, right: 16, zIndex: 10, backgroundColor: "#FFFFFF22", borderRadius: 20, padding: 8 }}
          >
            <Feather name="x" size={22} color="#FFFFFF" />
          </Pressable>
          <View style={{ flex: 1, flexDirection: "row", paddingTop: insets.top + 60 }}>
            {comparePhotos.map(photo => (
              <View key={photo.id} style={{ flex: 1 }}>
                <Image source={{ uri: photo.uri }} style={{ flex: 1 }} contentFit="cover" cachePolicy="none" />
                <View style={{ backgroundColor: "#00000088", padding: 10, alignItems: "center" }}>
                  <Text style={{ color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
                    {formatDate(photo.date)}
                  </Text>
                  {photo.weightLbs && (
                    <Text style={{ color: "#F59E0B", fontFamily: "Inter_700Bold", fontSize: 16 }}>
                      {photo.weightLbs} lbs
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screenTitle: { color: "#F0FDFA", fontSize: 24, fontFamily: "Inter_700Bold" },
  iconBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#8B5CF6", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: "#FFFFFF", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  reminderBanner: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 14, marginBottom: 16, borderWidth: 1 },
  compareHint: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, padding: 12, marginBottom: 14 },
  emptyCard: { borderRadius: 16, padding: 32, alignItems: "center", marginTop: 20 },
  emptyTitle: { color: "#F0FDFA", fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  emptySubtitle: { color: "#8EAAA7", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  primaryBtn: { backgroundColor: "#8B5CF6", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, alignItems: "center" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" },
  photoCard: { borderRadius: 12, overflow: "hidden", backgroundColor: "#0C1918" },
  selectedOverlay: { position: "absolute", top: 8, right: 8, backgroundColor: "#FFFFFF22", borderRadius: 20, padding: 4 },
  photoMeta: { flexDirection: "row", justifyContent: "space-between", padding: 8 },
  photoDate: { color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_500Medium" },
  photoWeight: { color: "#F59E0B", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  weightCard: { borderRadius: 16, padding: 16 },
  weightInput: { flex: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, fontFamily: "Inter_500Medium", borderWidth: 1, borderColor: "#1E293B" },
  logWeightBtn: { backgroundColor: "#14B8A6", borderRadius: 10, paddingHorizontal: 18, justifyContent: "center", alignItems: "center" },
  weekStatBox: { borderRadius: 12, padding: 12, alignItems: "center" },
});
