import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useUserStore } from "../state/userStore";
import { useCommunityStore, Comment } from "../state/communityStore";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { Ionicons } from "@expo/vector-icons";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type PostDetailRouteProp = RouteProp<RootStackParamList, "PostDetail">;

export default function PostDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<PostDetailRouteProp>();
  const t = useTranslation();
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const username = useUserStore((s) => s.username);
  const userId = useUserStore((s) => s.userId);
  const getPost = useCommunityStore((s) => s.getPost);
  const toggleLike = useCommunityStore((s) => s.toggleLike);
  const addComment = useCommunityStore((s) => s.addComment);
  const deleteComment = useCommunityStore((s) => s.deleteComment);
  const deletePost = useCommunityStore((s) => s.deletePost);

  const [commentText, setCommentText] = useState("");

  const theme = getThemeColors(isDarkMode);
  const post = getPost(route.params.post.id);

  if (!post) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.background }}>
        <Text style={{ color: theme.text }}>{t.community.postNotFound}</Text>
      </View>
    );
  }

  const isLiked = userId ? post.likes.includes(userId) : false;
  const isOwnPost = userId === post.userId;

  const handleLike = () => {
    if (userId && username) {
      toggleLike(post.id, userId, username);
    }
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    if (!username || !userId) return;

    const newComment: Comment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      postId: post.id,
      userId,
      username,
      text: commentText.trim(),
      createdAt: new Date().toISOString(),
    };

    addComment(post.id, newComment);
    setCommentText("");
  };

  const handleDeleteComment = (commentId: string) => {
    Alert.alert(
      t.community.deleteComment,
      t.community.confirmDelete,
      [
        { text: t.community.cancel, style: "cancel" },
        {
          text: t.common.delete,
          style: "destructive",
          onPress: () => deleteComment(post.id, commentId),
        },
      ]
    );
  };

  const handleDeletePost = () => {
    Alert.alert(
      t.community.deletePost,
      t.community.confirmDelete,
      [
        { text: t.community.cancel, style: "cancel" },
        {
          text: t.common.delete,
          style: "destructive",
          onPress: () => {
            deletePost(post.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          {/* Header */}
          <View
            className="flex-row items-center justify-between px-4 py-3 border-b-4"
            style={{ backgroundColor: "#7CB342", borderBottomColor: "#689F38" }}
          >
            <Pressable onPress={() => navigation.goBack()} className="p-2">
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
            <Text className="text-xl font-bold text-white flex-1 ml-2">
              {post.type === "plan" ? t.community.buildPlan : t.community.ideaOrTip}
            </Text>
            {isOwnPost && (
              <Pressable onPress={handleDeletePost} className="p-2">
                <Ionicons name="trash-outline" size={24} color="white" />
              </Pressable>
            )}
          </View>

          <ScrollView className="flex-1">
            {/* Post Content */}
            <View className="p-6">
              {/* Author Info */}
              <View className="flex-row items-center mb-4">
                <View
                  className="w-12 h-12 rounded-full items-center justify-center"
                  style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#BFDBFE" }}
                >
                  <Ionicons name="person" size={24} color={isDarkMode ? "#BFDBFE" : "#1E3A8A"} />
                </View>
                <View className="ml-3 flex-1">
                  <View className="flex-row items-center">
                    <Text style={{ color: theme.text }} className="font-bold text-lg">
                      {post.username}
                    </Text>
                    {isOwnPost && (
                      <Ionicons name="shield-checkmark" size={18} color="#7CB342" style={{ marginLeft: 6 }} />
                    )}
                  </View>
                  <Text style={{ color: theme.textMuted }} className="text-sm">
                    {new Date(post.createdAt).toLocaleDateString()} • {new Date(post.createdAt).toLocaleTimeString()}
                  </Text>
                </View>
              </View>

              {/* Title */}
              <Text style={{ color: theme.text }} className="text-2xl font-bold mb-3">
                {post.title}
              </Text>

              {/* Description */}
              <Text style={{ color: theme.textSecondary }} className="text-base mb-4">
                {post.description}
              </Text>

              {/* Content */}
              <View className="rounded-lg border-2 p-4 mb-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                <Text style={{ color: theme.text }} className="text-base leading-6">
                  {post.content}
                </Text>
              </View>

              {/* Materials */}
              {post.materials && post.materials.length > 0 && (
                <View className="rounded-lg border-2 p-4 mb-4" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7", borderColor: isDarkMode ? "#166534" : "#BBF7D0" }}>
                  <View className="flex-row items-center mb-3">
                    <Ionicons name="cube" size={20} color="#7CB342" />
                    <Text style={{ color: isDarkMode ? "#BBF7D0" : "#14532D" }} className="ml-2 font-bold text-base">
                      {t.community.materials}
                    </Text>
                  </View>
                  {post.materials.map((material, index) => (
                    <View key={index} className="flex-row items-center mb-1">
                      <Ionicons name="ellipse" size={8} color={isDarkMode ? "#86EFAC" : "#166534"} />
                      <Text style={{ color: isDarkMode ? "#86EFAC" : "#166534" }} className="ml-2 text-base">
                        {material}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Like and Comment Stats */}
              <View className="flex-row items-center justify-around py-4 border-t border-b" style={{ borderColor: theme.border }}>
                <Pressable onPress={handleLike} className="flex-row items-center">
                  <Ionicons
                    name={isLiked ? "heart" : "heart-outline"}
                    size={24}
                    color={isLiked ? "#EF4444" : theme.textMuted}
                  />
                  <Text style={{ color: theme.text }} className="ml-2 font-semibold text-base">
                    {post.likes.length} {t.community.likes}
                  </Text>
                </Pressable>

                <View className="flex-row items-center">
                  <Ionicons name="chatbubble-outline" size={22} color={theme.textMuted} />
                  <Text style={{ color: theme.text }} className="ml-2 font-semibold text-base">
                    {post.comments.length} {post.comments.length === 1 ? t.community.comment : t.community.comments}
                  </Text>
                </View>
              </View>

              {/* Comments Section */}
              <View className="mt-6">
                <Text style={{ color: theme.text }} className="text-xl font-bold mb-4">
                  {t.community.comments}
                </Text>

                {post.comments.length === 0 ? (
                  <View className="items-center py-8">
                    <Ionicons name="chatbubbles-outline" size={48} color={theme.textMuted} />
                    <Text style={{ color: theme.textSecondary }} className="mt-3 text-center">
                      {t.community.noComments}
                    </Text>
                  </View>
                ) : (
                  post.comments.map((comment) => (
                    <View
                      key={comment.id}
                      className="mb-4 rounded-lg border p-4"
                      style={{ backgroundColor: theme.card, borderColor: theme.border }}
                    >
                      <View className="flex-row items-start justify-between mb-2">
                        <View className="flex-row items-center flex-1">
                          <View
                            className="w-8 h-8 rounded-full items-center justify-center"
                            style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#BFDBFE" }}
                          >
                            <Ionicons name="person" size={16} color={isDarkMode ? "#BFDBFE" : "#1E3A8A"} />
                          </View>
                          <View className="ml-2 flex-1">
                            <Text style={{ color: theme.text }} className="font-semibold">
                              {comment.username}
                            </Text>
                            <Text style={{ color: theme.textMuted }} className="text-xs">
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </Text>
                          </View>
                        </View>
                        {comment.userId === userId && (
                          <Pressable onPress={() => handleDeleteComment(comment.id)}>
                            <Ionicons name="trash-outline" size={18} color="#EF4444" />
                          </Pressable>
                        )}
                      </View>
                      <Text style={{ color: theme.textSecondary }} className="text-base leading-6">
                        {comment.text}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            </View>
          </ScrollView>

          {/* Comment Input */}
          <View className="border-t p-4" style={{ borderTopColor: theme.border, backgroundColor: theme.background }}>
            <View className="flex-row items-center">
              <TextInput
                className="flex-1 rounded-lg border-2 px-4 py-3 mr-3"
                style={{ backgroundColor: theme.input, color: theme.text, borderColor: theme.border }}
                placeholder={t.community.commentPlaceholder}
                placeholderTextColor={theme.inputPlaceholder}
                value={commentText}
                onChangeText={setCommentText}
                multiline
                maxLength={500}
              />
              <Pressable
                onPress={handleAddComment}
                disabled={!commentText.trim()}
                className="bg-[#7CB342] rounded-lg p-3"
                style={{ opacity: commentText.trim() ? 1 : 0.5 }}
              >
                <Ionicons name="send" size={24} color="white" />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
