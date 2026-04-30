import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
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

interface ProgressPhoto {
  id: string;
  uri: string;
  date: string;
  weightLbs?: number;
  note?: string;
}

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newWeight, setNewWeight] = useState(profile?.weightLbs ? String(profile.weightLbs) : "");
  const [newNote, setNewNote] = useState("");
  const [compareModal, setCompareModal] = useState(false);

  React.useEffect(() => {
    loadPhotos();
  }, []);

  async function loadPhotos() {
    try {
      const stored = await AsyncStorage.getItem("@fitpro/progressPhotos");
      if (stored) setPhotos(JSON.parse(stored));
    } catch {}
    setLoaded(true);
  }

  async function savePhotos(updated: ProgressPhoto[]) {
    setPhotos(updated);
    await AsyncStorage.setItem("@fitpro/progressPhotos", JSON.stringify(updated));
  }

  async function handleAddPhoto() {
    if (Platform.OS === "web") {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.7,
      });
      if (!result.canceled && result.assets[0]) {
        confirmPhoto(result.assets[0].uri);
      }
      return;
    }

    Alert.alert("Add Progress Photo", "Choose source", [
      {
        text: "Camera",
        onPress: async () => {
          const { granted } = await ImagePicker.requestCameraPermissionsAsync();
          if (!granted) {
            Alert.alert("Permission needed", "Enable camera access in your device Settings.");
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.7,
          });
          if (!result.canceled && result.assets[0]) confirmPhoto(result.assets[0].uri);
        },
      },
      {
        text: "Photo Library",
        onPress: async () => {
          const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!granted) {
            Alert.alert("Permission needed", "Enable photo library access in your device Settings.");
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.7,
          });
          if (!result.canceled && result.assets[0]) confirmPhoto(result.assets[0].uri);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  async function confirmPhoto(uri: string) {
    const photo: ProgressPhoto = {
      id: Date.now().toString(),
      uri,
      date: new Date().toISOString().split("T")[0],
      weightLbs: newWeight ? parseFloat(newWeight) : undefined,
      note: newNote || undefined,
    };
    const updated = [photo, ...photos];
    await savePhotos(updated);
    setAddModal(false);
    setNewWeight(profile?.weightLbs ? String(profile.weightLbs) : "");
    setNewNote("");
  }

  async function deletePhoto(id: string) {
    Alert.alert("Delete Photo", "Are you sure you want to delete this progress photo?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updated = photos.filter(p => p.id !== id);
          await savePhotos(updated);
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

  const comparePhotos = photos.filter(p => selectedIds.includes(p.id));

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <Text style={styles.screenTitle}>Progress</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {photos.length >= 2 && (
              <Pressable
                onPress={() => {
                  setCompareMode(!compareMode);
                  setSelectedIds([]);
                }}
                style={[styles.iconBtn, { backgroundColor: compareMode ? "#8B5CF622" : colors.card }]}
              >
                <Feather name="columns" size={16} color={compareMode ? "#8B5CF6" : "#64748B"} />
              </Pressable>
            )}
            <Pressable
              onPress={handleAddPhoto}
              style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Feather name="camera" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add Photo</Text>
            </Pressable>
          </View>
        </View>

        {compareMode && (
          <View style={[styles.compareHint, { backgroundColor: "#8B5CF622" }]}>
            <Feather name="info" size={14} color="#8B5CF6" />
            <Text style={{ color: "#8B5CF6", fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 }}>
              Select 2 photos to compare side by side. ({selectedIds.length}/2 selected)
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

        {photos.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <Feather name="camera" size={40} color="#8B5CF6" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Progress Photos</Text>
            <Text style={styles.emptySubtitle}>
              Track your transformation week by week. Take your first progress photo to get started.
            </Text>
            <Pressable
              onPress={handleAddPhoto}
              style={({ pressed }) => [styles.primaryBtn, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Text style={styles.primaryBtnText}>Take First Photo</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {photos.map(photo => {
              const isSelected = selectedIds.includes(photo.id);
              return (
                <Pressable
                  key={photo.id}
                  onPress={() => compareMode ? toggleCompareSelect(photo.id) : null}
                  onLongPress={() => deletePhoto(photo.id)}
                  style={{ width: PHOTO_SIZE }}
                >
                  <View style={[styles.photoCard, isSelected && { borderColor: "#8B5CF6", borderWidth: 2 }]}>
                    <Image
                      source={{ uri: photo.uri }}
                      style={{ width: "100%", height: PHOTO_SIZE * 1.3, borderRadius: 12 }}
                      contentFit="cover"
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
                    {photo.note && (
                      <Text style={styles.photoNote} numberOfLines={1}>{photo.note}</Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal visible={compareModal} animationType="fade" presentationStyle="fullScreen">
        <View style={{ flex: 1, backgroundColor: "#000000" }}>
          <Pressable
            onPress={() => setCompareModal(false)}
            style={{ position: "absolute", top: insets.top + 16, right: 16, zIndex: 10, backgroundColor: "#FFFFFF22", borderRadius: 20, padding: 8 }}
          >
            <Feather name="x" size={22} color="#FFFFFF" />
          </Pressable>
          <View style={{ flex: 1, flexDirection: "row", paddingTop: insets.top + 60 }}>
            {comparePhotos.map((photo, i) => (
              <View key={photo.id} style={{ flex: 1 }}>
                <Image
                  source={{ uri: photo.uri }}
                  style={{ flex: 1 }}
                  contentFit="cover"
                />
                <View style={{ backgroundColor: "#00000088", padding: 10, alignItems: "center" }}>
                  <Text style={{ color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
                    {formatDate(photo.date)}
                  </Text>
                  {photo.weightLbs && (
                    <Text style={{ color: "#F59E0B", fontFamily: "Inter_700Bold", fontSize: 16 }}>{photo.weightLbs} lbs</Text>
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
  screenTitle: { color: "#F1F5F9", fontSize: 24, fontFamily: "Inter_700Bold" },
  iconBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#8B5CF6", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: "#FFFFFF", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  compareHint: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, padding: 12, marginBottom: 14 },
  emptyCard: { borderRadius: 16, padding: 32, alignItems: "center", marginTop: 40 },
  emptyTitle: { color: "#F1F5F9", fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  emptySubtitle: { color: "#64748B", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  primaryBtn: { backgroundColor: "#8B5CF6", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28, alignItems: "center" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" },
  photoCard: { borderRadius: 12, overflow: "hidden", backgroundColor: "#0F1626" },
  selectedOverlay: { position: "absolute", top: 8, right: 8, backgroundColor: "#FFFFFF22", borderRadius: 20, padding: 4 },
  photoMeta: { flexDirection: "row", justifyContent: "space-between", padding: 8 },
  photoDate: { color: "#64748B", fontSize: 11, fontFamily: "Inter_500Medium" },
  photoWeight: { color: "#F59E0B", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  photoNote: { color: "#94A3B8", fontSize: 11, fontFamily: "Inter_400Regular", paddingHorizontal: 8, paddingBottom: 8 },
});
