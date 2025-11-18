import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useUserStore } from "../state/userStore";
import { useCommunityStore, PostType } from "../state/communityStore";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { Ionicons } from "@expo/vector-icons";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type CreatePostRouteProp = RouteProp<RootStackParamList, "CreatePost">;

export default function CreatePostScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<CreatePostRouteProp>();
  const t = useTranslation();
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const username = useUserStore((s) => s.username);
  const userId = useUserStore((s) => s.userId);
  const addPost = useCommunityStore((s) => s.addPost);

  const [postType, setPostType] = useState<PostType>(route.params.type);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [materialsText, setMaterialsText] = useState("");

  const theme = getThemeColors(isDarkMode);

  const handlePublish = () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a title");
      return;
    }

    if (!description.trim()) {
      Alert.alert("Error", "Please enter a description");
      return;
    }

    if (!content.trim()) {
      Alert.alert("Error", "Please enter content");
      return;
    }

    if (!username || !userId) {
      Alert.alert("Error", "Username not found");
      return;
    }

    const materials = materialsText
      .split(",")
      .map((m) => m.trim())
      .filter((m) => m.length > 0);

    const newPost = {
      id: `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: postType,
      userId,
      username,
      title: title.trim(),
      description: description.trim(),
      content: content.trim(),
      materials: materials.length > 0 ? materials : undefined,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addPost(newPost);
    navigation.goBack();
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
              <Ionicons name="close" size={24} color="white" />
            </Pressable>
            <Text className="text-xl font-bold text-white flex-1 ml-2">
              {postType === "plan" ? t.community.shareYourBuild : t.community.shareYourIdea}
            </Text>
            <Pressable
              onPress={handlePublish}
              className="bg-white/20 rounded-lg px-4 py-2"
            >
              <Text className="text-white font-semibold">{t.community.publishPost}</Text>
            </Pressable>
          </View>

          <ScrollView className="flex-1 p-6" keyboardShouldPersistTaps="handled">
            {/* Post Type Selector */}
            <View className="mb-6">
              <Text style={{ color: theme.text }} className="text-base font-semibold mb-3">
                {t.community.postType}
              </Text>
              <View className="flex-row">
                <Pressable
                  onPress={() => setPostType("plan")}
                  className="flex-1 mr-2 rounded-lg p-4 border-2"
                  style={{
                    backgroundColor: postType === "plan" ? "#7CB342" : theme.card,
                    borderColor: postType === "plan" ? "#689F38" : theme.border,
                  }}
                >
                  <View className="items-center">
                    <Ionicons
                      name="hammer"
                      size={24}
                      color={postType === "plan" ? "white" : theme.textMuted}
                    />
                    <Text
                      className="mt-2 font-semibold"
                      style={{ color: postType === "plan" ? "white" : theme.text }}
                    >
                      {t.community.buildPlan}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => setPostType("idea")}
                  className="flex-1 ml-2 rounded-lg p-4 border-2"
                  style={{
                    backgroundColor: postType === "idea" ? "#7CB342" : theme.card,
                    borderColor: postType === "idea" ? "#689F38" : theme.border,
                  }}
                >
                  <View className="items-center">
                    <Ionicons
                      name="bulb"
                      size={24}
                      color={postType === "idea" ? "white" : theme.textMuted}
                    />
                    <Text
                      className="mt-2 font-semibold"
                      style={{ color: postType === "idea" ? "white" : theme.text }}
                    >
                      {t.community.ideaOrTip}
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>

            {/* Title */}
            <View className="mb-6">
              <Text style={{ color: theme.text }} className="text-base font-semibold mb-2">
                {t.community.postTitle}
              </Text>
              <TextInput
                className="rounded-lg border-2 px-4 py-3 text-base"
                style={{ backgroundColor: theme.input, color: theme.text, borderColor: theme.border }}
                placeholder={t.community.postTitlePlaceholder}
                placeholderTextColor={theme.inputPlaceholder}
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />
            </View>

            {/* Description */}
            <View className="mb-6">
              <Text style={{ color: theme.text }} className="text-base font-semibold mb-2">
                {t.community.postDescription}
              </Text>
              <TextInput
                className="rounded-lg border-2 px-4 py-3 text-base"
                style={{ backgroundColor: theme.input, color: theme.text, borderColor: theme.border }}
                placeholder={t.community.postDescriptionPlaceholder}
                placeholderTextColor={theme.inputPlaceholder}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                maxLength={200}
              />
            </View>

            {/* Content */}
            <View className="mb-6">
              <Text style={{ color: theme.text }} className="text-base font-semibold mb-2">
                {t.community.postContent}
              </Text>
              <TextInput
                className="rounded-lg border-2 px-4 py-3 text-base"
                style={{ backgroundColor: theme.input, color: theme.text, borderColor: theme.border, minHeight: 150 }}
                placeholder={t.community.postContentPlaceholder}
                placeholderTextColor={theme.inputPlaceholder}
                value={content}
                onChangeText={setContent}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
              />
            </View>

            {/* Materials (Optional for Plans) */}
            {postType === "plan" && (
              <View className="mb-6">
                <Text style={{ color: theme.text }} className="text-base font-semibold mb-2">
                  {t.community.materials}
                </Text>
                <TextInput
                  className="rounded-lg border-2 px-4 py-3 text-base"
                  style={{ backgroundColor: theme.input, color: theme.text, borderColor: theme.border }}
                  placeholder={t.community.materialsPlaceholder}
                  placeholderTextColor={theme.inputPlaceholder}
                  value={materialsText}
                  onChangeText={setMaterialsText}
                  multiline
                  numberOfLines={3}
                />
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
