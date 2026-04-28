import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import {
  useCreateCommunityPost,
  useGetCommunityPosts,
} from "@workspace/api-client-react";

const CATEGORIES = ["all", "progress", "nutrition", "workouts", "supplements", "labs"];
const CATEGORY_LABELS: Record<string, string> = {
  all: "All", progress: "Progress", nutrition: "Nutrition",
  workouts: "Workouts", supplements: "Supplements", labs: "Labs",
};

export default function CommunityScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, userId } = useApp();
  const [activeCategory, setActiveCategory] = useState("all");
  const [postModal, setPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postCategory, setPostCategory] = useState("progress");

  const { data: posts = [], isLoading, refetch, isRefetching } = useGetCommunityPosts(
    activeCategory === "all" ? {} : { category: activeCategory },
    { query: { refetchInterval: 30000 } as any }
  );

  const createPost = useCreateCommunityPost({
    mutation: {
      onSuccess: () => {
        setPostModal(false);
        setPostTitle("");
        setPostContent("");
        refetch();
        Alert.alert("Posted!", "Your post is live.");
      },
      onError: () => Alert.alert("Error", "Failed to create post."),
    },
  });

  function handleSubmit() {
    if (!postTitle.trim() || !postContent.trim()) {
      Alert.alert("Required", "Please fill in both title and content.");
      return;
    }
    if (!userId || !profile) return;
    createPost.mutate({
      data: {
        userId,
        username: profile.name,
        title: postTitle.trim(),
        content: postContent.trim(),
        category: postCategory as any,
      },
    });
  }

  function formatTimeAgo(dateStr: string) {
    const d = new Date(dateStr);
    const now = Date.now();
    const diff = now - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }

  const CATEGORY_COLORS: Record<string, string> = {
    progress: "#8B5CF6", nutrition: "#F59E0B", workouts: "#3B82F6",
    supplements: "#10B981", labs: "#F97316", all: "#64748B",
  };

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }]}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
        >
          {CATEGORIES.map(cat => (
            <Pressable
              key={cat}
              onPress={() => setActiveCategory(cat)}
              style={[
                styles.categoryChip,
                activeCategory === cat && { backgroundColor: (CATEGORY_COLORS[cat] || "#3B82F6") + "22", borderColor: CATEGORY_COLORS[cat] || "#3B82F6" }
              ]}
            >
              <Text style={[
                styles.categoryChipText,
                activeCategory === cat && { color: CATEGORY_COLORS[cat] || "#3B82F6" }
              ]}>
                {CATEGORY_LABELS[cat]}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color="#3B82F6" size="large" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 80 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#3B82F6"
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {(posts as any[]).length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
              <Feather name="message-circle" size={36} color="#1E2D44" style={{ marginBottom: 12 }} />
              <Text style={{ color: "#64748B", fontSize: 15, fontFamily: "Inter_500Medium" }}>No posts yet</Text>
              <Text style={{ color: "#1E2D44", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4 }}>
                Be the first to post!
              </Text>
            </View>
          ) : (
            (posts as any[]).map((post: any) => (
              <Pressable
                key={post.id}
                onPress={() => router.push(`/community/${post.id}`)}
                style={({ pressed }) => [styles.postCard, { backgroundColor: colors.card, opacity: pressed ? 0.8 : 1 }]}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <View style={[styles.catBadge, { backgroundColor: (CATEGORY_COLORS[post.category] || "#3B82F6") + "22" }]}>
                    <Text style={{ color: CATEGORY_COLORS[post.category] || "#3B82F6", fontSize: 10, fontFamily: "Inter_600SemiBold" }}>
                      {post.category?.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={{ color: "#1E2D44", fontSize: 11, fontFamily: "Inter_400Regular" }}>
                    {formatTimeAgo(post.createdAt)}
                  </Text>
                </View>
                <Text style={styles.postTitle} numberOfLines={2}>{post.title}</Text>
                <Text style={styles.postContent} numberOfLines={2}>{post.content}</Text>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                  <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" }}>
                    {post.authorName}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Feather name="message-square" size={13} color="#64748B" />
                    <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "Inter_400Regular" }}>
                      {post.repliesCount || 0}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      )}

      <Pressable
        onPress={() => setPostModal(true)}
        style={[styles.fab, { bottom: insets.bottom + 24 }]}
      >
        <Feather name="edit-2" size={20} color="#FFFFFF" />
        <Text style={{ color: "#FFFFFF", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>Post</Text>
      </Pressable>

      <Modal visible={postModal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Pressable onPress={() => setPostModal(false)}>
              <Text style={{ color: "#64748B", fontSize: 15, fontFamily: "Inter_500Medium" }}>Cancel</Text>
            </Pressable>
            <Text style={styles.modalTitle}>New Post</Text>
            <Pressable
              onPress={handleSubmit}
              disabled={createPost.isPending}
              style={[styles.postBtn, createPost.isPending && { opacity: 0.6 }]}
            >
              {createPost.isPending ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={{ color: "#FFFFFF", fontSize: 14, fontFamily: "Inter_600SemiBold" }}>Post</Text>
              )}
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={styles.inputLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {CATEGORIES.filter(c => c !== "all").map(cat => (
                  <Pressable
                    key={cat}
                    onPress={() => setPostCategory(cat)}
                    style={[styles.categoryChip, postCategory === cat && { backgroundColor: (CATEGORY_COLORS[cat]) + "22", borderColor: CATEGORY_COLORS[cat] }]}
                  >
                    <Text style={[styles.categoryChipText, postCategory === cat && { color: CATEGORY_COLORS[cat] }]}>
                      {CATEGORY_LABELS[cat]}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.inputLabel}>Title</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: "#F1F5F9", borderColor: colors.border }]}
              placeholder="What's your post about?"
              placeholderTextColor="#64748B"
              value={postTitle}
              onChangeText={setPostTitle}
              autoFocus
            />

            <Text style={styles.inputLabel}>Content</Text>
            <TextInput
              style={[styles.textarea, { backgroundColor: colors.card, color: "#F1F5F9", borderColor: colors.border }]}
              placeholder="Share your thoughts, progress, or questions..."
              placeholderTextColor="#64748B"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              value={postContent}
              onChangeText={setPostContent}
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  categoryChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: "#0F1626", borderWidth: 1, borderColor: "#1E2D44" },
  categoryChipText: { color: "#64748B", fontSize: 12, fontFamily: "Inter_500Medium" },
  emptyCard: { borderRadius: 16, padding: 40, alignItems: "center" },
  postCard: { borderRadius: 14, padding: 16, marginBottom: 10 },
  catBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  postTitle: { color: "#F1F5F9", fontSize: 16, fontFamily: "Inter_700Bold", lineHeight: 22, marginBottom: 4 },
  postContent: { color: "#64748B", fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  fab: { position: "absolute", right: 20, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#3B82F6", borderRadius: 28, paddingHorizontal: 20, paddingVertical: 14 },
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1 },
  modalTitle: { color: "#F1F5F9", fontSize: 17, fontFamily: "Inter_700Bold" },
  postBtn: { backgroundColor: "#3B82F6", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  inputLabel: { color: "#64748B", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 20 },
  textarea: { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 14, fontFamily: "Inter_400Regular", height: 150, marginBottom: 20, lineHeight: 20 },
});
