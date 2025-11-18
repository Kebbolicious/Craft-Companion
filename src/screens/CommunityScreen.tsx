import React, { useState, useEffect, useRef } from "react";
import { View, Text, Pressable, ScrollView, RefreshControl, Animated } from "react-native";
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
  const getUserNotifications = useCommunityStore((s) => s.getUserNotifications);
  const markNotificationAsRead = useCommunityStore((s) => s.markNotificationAsRead);
  const getUnreadCount = useCommunityStore((s) => s.getUnreadCount);

  const [activeTab, setActiveTab] = useState<PostType>("plan");
  const [refreshing, setRefreshing] = useState(false);
  const [showNotificationBanner, setShowNotificationBanner] = useState(false);
  const [latestNotification, setLatestNotification] = useState<string>("");
  const notificationAnim = useRef(new Animated.Value(-100)).current;

  const theme = getThemeColors(isDarkMode);
  const posts = getPostsByType(activeTab);
  const unreadCount = userId ? getUnreadCount(userId) : 0;

  // Poll for new notifications
  useEffect(() => {
    if (!userId) return;

    const checkForNewNotifications = () => {
      const notifications = getUserNotifications(userId);
      const unreadNotifications = notifications.filter(n => !n.read);

      if (unreadNotifications.length > 0) {
        const latest = unreadNotifications[0];
        setLatestNotification(latest.message);
        setShowNotificationBanner(true);

        // Animate in
        Animated.spring(notificationAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }).start();

        // Mark as read after showing
        markNotificationAsRead(latest.id);

        // Auto-hide after 5 seconds
        setTimeout(() => {
          hideNotificationBanner();
        }, 5000);
      }
    };

    // Check immediately and then every 3 seconds
    checkForNewNotifications();
    const interval = setInterval(checkForNewNotifications, 3000);

    return () => clearInterval(interval);
  }, [userId, posts]); // Re-check when posts change (indicating new activity)

  const hideNotificationBanner = () => {
    Animated.timing(notificationAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowNotificationBanner(false);
    });
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleLike = (postId: string) => {
    if (userId && username) {
      toggleLike(postId, userId, username);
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

      {/* In-App Notification Banner */}
      {showNotificationBanner && (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            transform: [{ translateY: notificationAnim }],
            zIndex: 9999,
          }}
        >
          <SafeAreaView edges={["top"]}>
            <Pressable onPress={hideNotificationBanner}>
              <View className="mx-4 mt-2 rounded-xl p-4 border-2 border-blue-400" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE" }}>
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center mr-3">
                    <Ionicons name="notifications" size={24} color="white" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold mb-1" style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }}>
                      New Activity
                    </Text>
                    <Text className="text-sm" style={{ color: isDarkMode ? "#93C5FD" : "#1E40AF" }}>
                      {latestNotification}
                    </Text>
                  </View>
                  <Pressable onPress={hideNotificationBanner} className="p-2">
                    <Ionicons name="close" size={20} color={isDarkMode ? "#BFDBFE" : "#1E3A8A"} />
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </SafeAreaView>
        </Animated.View>
      )}
    </View>
  );
}
