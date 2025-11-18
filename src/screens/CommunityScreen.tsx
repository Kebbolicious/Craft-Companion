import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useUserStore } from "../state/userStore";
import { useCommunityStore, CommunityPost, PostType } from "../state/communityStore";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { Ionicons } from "@expo/vector-icons";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CommunityScreen() {
  const navigation = useNavigation<NavigationProp>();
  const t = useTranslation();
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const username = useUserStore((s) => s.username);
  const userId = useUserStore((s) => s.userId);
  const getPostsByType = useCommunityStore((s) => s.getPostsByType);
  const toggleLike = useCommunityStore((s) => s.toggleLike);

  const [activeTab, setActiveTab] = useState<PostType>("plan");
  const [refreshing, setRefreshing] = useState(false);

  const theme = getThemeColors(isDarkMode);
  const posts = getPostsByType(activeTab);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleLike = (postId: string) => {
    if (userId) {
      toggleLike(postId, userId);
    }
  };

  const handlePostPress = (post: CommunityPost) => {
    navigation.navigate("PostDetail", { post });
  };

  const handleCreatePost = () => {
    navigation.navigate("CreatePost", { type: activeTab });
  };

  const renderPost = (post: CommunityPost) => {
    const isLiked = userId ? post.likes.includes(userId) : false;
    const isOwnPost = userId === post.userId;

    return (
      <Pressable
        key={post.id}
        onPress={() => handlePostPress(post)}
        className="mb-4 rounded-xl border-2 overflow-hidden"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        {/* Post Header */}
        <View className="p-4 border-b" style={{ borderBottomColor: theme.border }}>
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center flex-1">
              <View
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#BFDBFE" }}
              >
                <Ionicons name="person" size={20} color={isDarkMode ? "#BFDBFE" : "#1E3A8A"} />
              </View>
              <View className="ml-3 flex-1">
                <Text style={{ color: theme.text }} className="font-bold text-base">
                  {post.username}
                </Text>
                <Text style={{ color: theme.textMuted }} className="text-xs">
                  {new Date(post.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
            {isOwnPost && (
              <Ionicons name="shield-checkmark" size={20} color="#7CB342" />
            )}
          </View>

          <Text style={{ color: theme.text }} className="text-xl font-bold mb-2">
            {post.title}
          </Text>
          <Text style={{ color: theme.textSecondary }} className="text-sm">
            {post.description}
          </Text>
        </View>

        {/* Post Footer */}
        <View className="px-4 py-3 flex-row items-center justify-between">
          <Pressable
            onPress={() => handleLike(post.id)}
            className="flex-row items-center"
          >
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={20}
              color={isLiked ? "#EF4444" : theme.textMuted}
            />
            <Text style={{ color: theme.textMuted }} className="ml-2 text-sm">
              {post.likes.length} {t.community.likes}
            </Text>
          </Pressable>

          <View className="flex-row items-center">
            <Ionicons name="chatbubble-outline" size={18} color={theme.textMuted} />
            <Text style={{ color: theme.textMuted }} className="ml-2 text-sm">
              {post.comments.length} {post.comments.length === 1 ? t.community.comment : t.community.comments}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-4 py-3 border-b-4"
          style={{ backgroundColor: "#7CB342", borderBottomColor: "#689F38" }}
        >
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">
            {t.community.title}
          </Text>
          <Pressable onPress={handleCreatePost} className="p-2">
            <Ionicons name="add-circle" size={28} color="white" />
          </Pressable>
        </View>

        {/* Tabs */}
        <View className="flex-row border-b" style={{ borderBottomColor: theme.border }}>
          <Pressable
            onPress={() => setActiveTab("plan")}
            className="flex-1 py-4 items-center border-b-2"
            style={{
              borderBottomColor: activeTab === "plan" ? "#7CB342" : "transparent",
            }}
          >
            <Text
              className="font-semibold text-base"
              style={{
                color: activeTab === "plan" ? "#7CB342" : theme.textMuted,
              }}
            >
              {t.community.plans}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab("idea")}
            className="flex-1 py-4 items-center border-b-2"
            style={{
              borderBottomColor: activeTab === "idea" ? "#7CB342" : "transparent",
            }}
          >
            <Text
              className="font-semibold text-base"
              style={{
                color: activeTab === "idea" ? "#7CB342" : theme.textMuted,
              }}
            >
              {t.community.ideas}
            </Text>
          </Pressable>
        </View>

        {/* Posts List */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7CB342" />
          }
        >
          {posts.length === 0 ? (
            <View className="py-20 items-center">
              <View
                className="w-24 h-24 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: isDarkMode ? "#374151" : "#F3F4F6" }}
              >
                <Ionicons
                  name={activeTab === "plan" ? "hammer" : "bulb"}
                  size={48}
                  color={theme.textMuted}
                />
              </View>
              <Text style={{ color: theme.textSecondary }} className="text-center text-base">
                {t.community.noPosts}
              </Text>
              <Pressable
                onPress={handleCreatePost}
                className="mt-6 bg-[#7CB342] rounded-lg px-6 py-3"
              >
                <Text className="text-white font-semibold">
                  {t.community.createPost}
                </Text>
              </Pressable>
            </View>
          ) : (
            posts.map(renderPost)
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
