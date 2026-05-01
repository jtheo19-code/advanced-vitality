import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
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
import { useCreateReply, useGetCommunityPost } from "@workspace/api-client-react";

export default function PostDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, userId } = useApp();
  const [replyText, setReplyText] = useState("");

  const { data, isLoading, refetch } = useGetCommunityPost(id ?? "", {
    query: { enabled: !!id } as any,
  });

  const createReply = useCreateReply({
    mutation: {
      onSuccess: () => {
        setReplyText("");
        refetch();
      },
      onError: () => Alert.alert("Error", "Failed to post reply."),
    },
  });

  function handleReply() {
    if (!replyText.trim() || !userId || !profile || !id) return;
    createReply.mutate({
      id,
      data: {
        userId,
        username: profile.name,
        content: replyText.trim(),
      },
    });
  }

  function formatTimeAgo(dateStr: string) {
    const d = new Date(dateStr);
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  const post = (data as any)?.post;
  const replies = (data as any)?.replies ?? [];

  return (
    <KeyboardAvoidingView
      style={[{ flex: 1, backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}
    >
      {isLoading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color="#14B8A6" size="large" />
        </View>
      ) : !post ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: "#8EAAA7", fontFamily: "Inter_400Regular" }}>Post not found.</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.postCard, { backgroundColor: colors.card }]}>
            <Text style={styles.postTitle}>{post.title}</Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8, marginBottom: 12 }}>
              <Text style={{ color: "#14B8A6", fontSize: 13, fontFamily: "Inter_600SemiBold" }}>{post.authorName}</Text>
              <Text style={{ color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_400Regular" }}>{formatTimeAgo(post.createdAt)}</Text>
            </View>
            <Text style={styles.postContent}>{post.content}</Text>
          </View>

          <Text style={styles.repliesHeader}>
            {replies.length} {replies.length === 1 ? "Reply" : "Replies"}
          </Text>

          {replies.length === 0 ? (
            <View style={{ alignItems: "center", padding: 24 }}>
              <Text style={{ color: "#8EAAA7", fontSize: 14, fontFamily: "Inter_400Regular" }}>
                Be the first to reply!
              </Text>
            </View>
          ) : (
            replies.map((reply: any) => (
              <View key={reply.id} style={[styles.replyCard, { backgroundColor: colors.card }]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
                  <Text style={{ color: "#14B8A6", fontSize: 13, fontFamily: "Inter_600SemiBold" }}>{reply.authorName}</Text>
                  <Text style={{ color: "#8EAAA7", fontSize: 11, fontFamily: "Inter_400Regular" }}>{formatTimeAgo(reply.createdAt)}</Text>
                </View>
                <Text style={{ color: "#8EAAA7", fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 }}>
                  {reply.content}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      )}

      <View style={[styles.replyInput, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 8 }]}>
        <TextInput
          style={[styles.replyTextInput, { backgroundColor: colors.cardElevated, color: "#F0FDFA" }]}
          placeholder="Write a reply..."
          placeholderTextColor="#8EAAA7"
          value={replyText}
          onChangeText={setReplyText}
          multiline
        />
        <Pressable
          onPress={handleReply}
          disabled={createReply.isPending || !replyText.trim()}
          style={[styles.sendBtn, (!replyText.trim() || createReply.isPending) && { opacity: 0.5 }]}
        >
          {createReply.isPending ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Feather name="send" size={18} color="#FFFFFF" />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  postCard: { borderRadius: 14, padding: 16, marginBottom: 16 },
  postTitle: { color: "#F0FDFA", fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 26 },
  postContent: { color: "#8EAAA7", fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 22 },
  repliesHeader: { color: "#8EAAA7", fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 },
  replyCard: { borderRadius: 12, padding: 14, marginBottom: 8 },
  replyInput: { flexDirection: "row", alignItems: "flex-end", gap: 10, padding: 12, borderTopWidth: 1 },
  replyTextInput: { flex: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", maxHeight: 100 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#14B8A6", justifyContent: "center", alignItems: "center" },
});
