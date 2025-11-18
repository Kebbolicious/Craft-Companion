import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Switch, Modal, TextInput, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../state/appStore";
import { useProjectsStore } from "../state/projectsStore";
import { useLanguageStore } from "../state/languageStore";
import { useUserStore } from "../state/userStore";
import { MinecraftEdition } from "../types/minecraft";
import { SupportedLanguage } from "../i18n";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SettingsScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const setMinecraftEdition = useAppStore((s) => s.setMinecraftEdition);
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const savedProjects = useProjectsStore((s) => s.savedProjects);
  const recentSearches = useProjectsStore((s) => s.recentSearches);
  const clearRecentSearches = useProjectsStore((s) => s.clearRecentSearches);

  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const toggleDarkMode = useUserStore((s) => s.toggleDarkMode);
  const username = useUserStore((s) => s.username);
  const usernameChanges = useUserStore((s) => s.usernameChanges);
  const canChangeUsername = useUserStore((s) => s.canChangeUsername);
  const changeUsername = useUserStore((s) => s.changeUsername);
  const isUsernameTaken = useUserStore((s) => s.isUsernameTaken);
  const favorites = useUserStore((s) => s.favorites);

  const [isUsernameChangeModalVisible, setIsUsernameChangeModalVisible] = useState(false);
  const [newUsernameInput, setNewUsernameInput] = useState("");
  const [usernameError, setUsernameError] = useState("");

  const theme = getThemeColors(isDarkMode);

  const handleEditionChange = (edition: MinecraftEdition) => {
    setMinecraftEdition(edition);
  };

  const handleLanguageChange = (newLanguage: SupportedLanguage) => {
    setLanguage(newLanguage);
  };

  const handleClearSearches = () => {
    clearRecentSearches();
  };

  const handleUsernameChange = () => {
    const trimmedUsername = newUsernameInput.trim();

    if (!trimmedUsername) {
      setUsernameError(t.community.usernameRequired);
      return;
    }

    if (trimmedUsername.length < 3) {
      setUsernameError(t.community.usernameTooShort);
      return;
    }

    if (trimmedUsername.length > 20) {
      setUsernameError(t.community.usernameTooLong);
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      setUsernameError(t.community.usernameInvalidChars);
      return;
    }

    if (trimmedUsername.toLowerCase() === username?.toLowerCase()) {
      setUsernameError(t.community.usernameIsCurrent);
      return;
    }

    if (isUsernameTaken(trimmedUsername)) {
      setUsernameError(t.community.usernameTaken);
      return;
    }

    // Check if user can change username
    if (!canChangeUsername()) {
      Alert.alert(
        t.community.cannotChangePaid,
        t.community.paymentNotAvailable
      );
      return;
    }

    const success = changeUsername(trimmedUsername);
    if (success) {
      setIsUsernameChangeModalVisible(false);
      setNewUsernameInput("");
      setUsernameError("");
      Alert.alert(t.community.usernameChangeSuccess, t.community.usernameChangedSuccessfully);
    }
  };

  return (
    <View style={{ backgroundColor: theme.background }} className="flex-1">
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
          <View className="flex-row items-center">
            <Ionicons name="settings" size={28} color="white" />
            <Text className="text-2xl font-bold text-white ml-3">{t.settings.title}</Text>
          </View>
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="close" size={28} color="white" />
          </Pressable>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Language Selection */}
          <View style={{ borderBottomColor: theme.border }} className="px-6 py-6 border-b">
            <Text style={{ color: theme.text }} className="text-lg font-bold mb-4">{t.settings.language}</Text>
            <Text style={{ color: theme.textSecondary }} className="text-sm mb-4">
              {t.settings.languageDescription}
            </Text>

            <Pressable
              onPress={() => handleLanguageChange("en")}
              style={{
                backgroundColor: language === "en" ? "#7CB342" + "1A" : theme.card,
                borderColor: language === "en" ? "#7CB342" : theme.cardBorder
              }}
              className="flex-row items-center justify-between p-4 rounded-xl mb-3 border-2"
            >
              <View className="flex-row items-center flex-1">
                <View className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${language === "en" ? "border-[#7CB342]" : ""}`} style={{ borderColor: language === "en" ? "#7CB342" : theme.border }}>
                  {language === "en" && <View className="w-3 h-3 rounded-full bg-[#7CB342]" />}
                </View>
                <View>
                  <Text style={{ color: language === "en" ? "#7CB342" : theme.text }} className="text-base font-semibold">
                    {t.settings.english}
                  </Text>
                </View>
              </View>
              {language === "en" && <Ionicons name="checkmark-circle" size={24} color="#7CB342" />}
            </Pressable>

            <Pressable
              onPress={() => handleLanguageChange("de")}
              style={{
                backgroundColor: language === "de" ? "#7CB342" + "1A" : theme.card,
                borderColor: language === "de" ? "#7CB342" : theme.cardBorder
              }}
              className="flex-row items-center justify-between p-4 rounded-xl border-2"
            >
              <View className="flex-row items-center flex-1">
                <View className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3`} style={{ borderColor: language === "de" ? "#7CB342" : theme.border }}>
                  {language === "de" && <View className="w-3 h-3 rounded-full bg-[#7CB342]" />}
                </View>
                <View>
                  <Text style={{ color: language === "de" ? "#7CB342" : theme.text }} className="text-base font-semibold">
                    {t.settings.german}
                  </Text>
                </View>
              </View>
              {language === "de" && <Ionicons name="checkmark-circle" size={24} color="#7CB342" />}
            </Pressable>
          </View>

          {/* Minecraft Edition */}
          <View style={{ borderBottomColor: theme.border }} className="px-6 py-6 border-b">
            <Text style={{ color: theme.text }} className="text-lg font-bold mb-4">{t.settings.minecraftEdition}</Text>
            <Text style={{ color: theme.textSecondary }} className="text-sm mb-4">
              {t.settings.editionDescription}
            </Text>

            <Pressable
              onPress={() => handleEditionChange("java")}
              style={{
                backgroundColor: minecraftEdition === "java" ? "#8B4513" + "1A" : theme.card,
                borderColor: minecraftEdition === "java" ? "#8B4513" : theme.cardBorder
              }}
              className="flex-row items-center justify-between p-4 rounded-xl mb-3 border-2"
            >
              <View className="flex-row items-center flex-1">
                <View className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3" style={{ borderColor: minecraftEdition === "java" ? "#8B4513" : theme.border }}>
                  {minecraftEdition === "java" && <View className="w-3 h-3 rounded-full bg-[#8B4513]" />}
                </View>
                <View>
                  <Text style={{ color: minecraftEdition === "java" ? "#8B4513" : theme.text }} className="text-base font-semibold">
                    {t.settings.javaEdition}
                  </Text>
                  <Text style={{ color: theme.textSecondary }} className="text-sm">{t.settings.javaDescription}</Text>
                </View>
              </View>
              {minecraftEdition === "java" && <Ionicons name="checkmark-circle" size={24} color="#8B4513" />}
            </Pressable>

            <Pressable
              onPress={() => handleEditionChange("bedrock")}
              style={{
                backgroundColor: minecraftEdition === "bedrock" ? "#2196F3" + "1A" : theme.card,
                borderColor: minecraftEdition === "bedrock" ? "#2196F3" : theme.cardBorder
              }}
              className="flex-row items-center justify-between p-4 rounded-xl border-2"
            >
              <View className="flex-row items-center flex-1">
                <View className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3" style={{ borderColor: minecraftEdition === "bedrock" ? "#2196F3" : theme.border }}>
                  {minecraftEdition === "bedrock" && <View className="w-3 h-3 rounded-full bg-[#2196F3]" />}
                </View>
                <View>
                  <Text style={{ color: minecraftEdition === "bedrock" ? "#2196F3" : theme.text }} className="text-base font-semibold">
                    {t.settings.bedrockEdition}
                  </Text>
                  <Text style={{ color: theme.textSecondary }} className="text-sm">{t.settings.bedrockDescription}</Text>
                </View>
              </View>
              {minecraftEdition === "bedrock" && <Ionicons name="checkmark-circle" size={24} color="#2196F3" />}
            </Pressable>
          </View>

          {/* Appearance */}
          <View style={{ borderBottomColor: theme.border }} className="px-6 py-6 border-b">
            <Text style={{ color: theme.text }} className="text-lg font-bold mb-4">{t.settings.appearance}</Text>

            <View style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }} className="rounded-xl border-2 p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Ionicons name={isDarkMode ? "moon" : "sunny"} size={24} color={isDarkMode ? "#7C3AED" : "#F59E0B"} />
                  <View className="ml-3">
                    <Text style={{ color: theme.text }} className="text-base font-semibold">{t.settings.darkMode}</Text>
                    <Text style={{ color: theme.textSecondary }} className="text-sm">
                      {isDarkMode ? t.settings.darkModeEnabled : t.settings.lightModeEnabled}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={isDarkMode}
                  onValueChange={toggleDarkMode}
                  trackColor={{ false: "#D1D5DB", true: "#7CB342" }}
                  thumbColor={isDarkMode ? "#FFFFFF" : "#F3F4F6"}
                />
              </View>
            </View>
          </View>

          {/* User Profile */}
          {username && (
            <View style={{ borderBottomColor: theme.border }} className="px-6 py-6 border-b">
              <Text style={{ color: theme.text }} className="text-lg font-bold mb-4">{t.settings.userProfile}</Text>

              <View className="rounded-xl border-2 p-4 mb-3" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#EFF6FF", borderColor: isDarkMode ? "#1E40AF" : "#BFDBFE" }}>
                <View className="flex-row items-center mb-2">
                  <View className="w-10 h-10 bg-blue-600 rounded-full items-center justify-center">
                    <Ionicons name="person" size={20} color="white" />
                  </View>
                  <View className="ml-3">
                    <Text style={{ color: isDarkMode ? "#93C5FD" : "#6B7280" }} className="text-sm">{t.settings.username}</Text>
                    <Text className="text-lg font-bold" style={{ color: isDarkMode ? "#BFDBFE" : "#1E40AF" }}>{username}</Text>
                  </View>
                </View>
              </View>

              <Pressable
                onPress={() => setIsUsernameChangeModalVisible(true)}
                className="rounded-xl border-2 p-4 flex-row items-center justify-between"
                style={{ backgroundColor: theme.card, borderColor: theme.border }}
              >
                <View className="flex-row items-center flex-1">
                  <Ionicons name="create-outline" size={20} color="#7CB342" />
                  <Text style={{ color: theme.text }} className="font-semibold ml-3">{t.community.changeUsername}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
              </Pressable>
            </View>
          )}

          {/* Favorites */}
          {favorites.length > 0 && (
            <View style={{ borderBottomColor: theme.border }} className="px-6 py-6 border-b">
              <Text style={{ color: theme.text }} className="text-lg font-bold mb-4">{t.settings.favorites}</Text>

              <View style={{ backgroundColor: theme.backgroundSecondary }} className="rounded-xl p-4">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Ionicons name="star" size={20} color="#F59E0B" />
                    <Text style={{ color: theme.textSecondary }} className="text-sm ml-2">{t.settings.favoritedItems}</Text>
                  </View>
                  <Text style={{ color: theme.text }} className="text-base font-semibold">{favorites.length}</Text>
                </View>
              </View>
            </View>
          )}

          {/* App Data */}
          <View style={{ borderBottomColor: theme.border }} className="px-6 py-6 border-b">
            <Text style={{ color: theme.text }} className="text-lg font-bold mb-4">{t.settings.appData}</Text>

            <View style={{ backgroundColor: theme.backgroundSecondary }} className="rounded-xl p-4 mb-4">
              <View className="flex-row items-center justify-between mb-3">
                <Text style={{ color: theme.textSecondary }} className="text-sm">{t.settings.savedProjects}</Text>
                <Text style={{ color: theme.text }} className="text-base font-semibold">{savedProjects.length}</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text style={{ color: theme.textSecondary }} className="text-sm">{t.settings.recentSearches}</Text>
                <Text style={{ color: theme.text }} className="text-base font-semibold">{recentSearches.length}</Text>
              </View>
            </View>

            {recentSearches.length > 0 && (
              <Pressable
                onPress={handleClearSearches}
                className="border-2 rounded-xl p-4 flex-row items-center justify-between"
                style={{ backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2", borderColor: isDarkMode ? "#991B1B" : "#FCA5A5" }}
              >
                <View className="flex-row items-center flex-1">
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  <Text className="font-semibold ml-3" style={{ color: isDarkMode ? "#FCA5A5" : "#DC2626" }}>{t.settings.clearSearches}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#EF4444" />
              </Pressable>
            )}
          </View>

          {/* About */}
          <View className="px-6 py-6">
            <Text style={{ color: theme.text }} className="text-lg font-bold mb-4">{t.settings.about}</Text>

            <View className="bg-[#7CB342]/10 rounded-xl p-4 border-2 border-[#7CB342]/20">
              <View className="items-center mb-4">
                <Text className="text-3xl font-bold text-[#7CB342] mb-1">{t.onboarding.title}</Text>
                <View className="w-24 h-1 bg-[#7CB342] rounded-full" />
              </View>
              <Text style={{ color: theme.text }} className="text-sm text-center leading-6 mb-4">
                {t.settings.aboutDescription}
              </Text>
              <View className="items-center">
                <Text style={{ color: theme.textMuted }} className="text-xs">{t.settings.version} 1.0.0</Text>
              </View>
            </View>

            <View className="border-2 rounded-xl p-4 mt-4" style={{ backgroundColor: isDarkMode ? "#713F12" : "#FEFCE8", borderColor: isDarkMode ? "#854D0E" : "#FEF08A" }}>
              <View className="flex-row items-start">
                <Ionicons name="information-circle" size={20} color="#F59E0B" />
                <Text className="text-xs ml-2 flex-1 leading-5" style={{ color: isDarkMode ? "#FDE047" : "#713F12" }}>
                  {t.settings.disclaimer}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Username Change Modal */}
      <Modal
        visible={isUsernameChangeModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsUsernameChangeModalVisible(false)}
      >
        <SafeAreaView style={{ backgroundColor: theme.background }} className="flex-1">
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1"
          >
            {/* Header */}
            <View
              className="flex-row items-center justify-between px-4 py-3 border-b-4"
              style={{ backgroundColor: "#7CB342", borderBottomColor: "#689F38" }}
            >
              <Text className="text-xl font-bold text-white flex-1">
                {t.community.changeUsernameTitle}
              </Text>
              <Pressable onPress={() => setIsUsernameChangeModalVisible(false)} className="p-2">
                <Ionicons name="close" size={24} color="white" />
              </Pressable>
            </View>

            <ScrollView className="flex-1 p-6" keyboardShouldPersistTaps="handled">
              {/* Info Box */}
              <View
                className="border-2 rounded-lg p-4 mb-6"
                style={{
                  backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE",
                  borderColor: isDarkMode ? "#1E40AF" : "#BFDBFE",
                }}
              >
                <View className="flex-row items-start">
                  <Ionicons name="information-circle" size={24} color="#3B82F6" />
                  <View className="ml-3 flex-1">
                    <Text
                      className="font-semibold mb-2"
                      style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }}
                    >
                      {t.community.changeUsernameDescription}
                    </Text>
                    <Text
                      className="text-sm leading-5"
                      style={{ color: isDarkMode ? "#93C5FD" : "#1E40AF" }}
                    >
                      {canChangeUsername()
                        ? t.community.freeChangeAvailable
                        : t.community.changesCost}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Current Username */}
              <View className="mb-6">
                <Text style={{ color: theme.text }} className="text-base font-semibold mb-2">
                  {t.community.currentUsername}
                </Text>
                <View
                  className="rounded-lg border-2 px-4 py-3"
                  style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}
                >
                  <Text style={{ color: theme.textMuted }} className="text-base">
                    {username}
                  </Text>
                </View>
              </View>

              {/* New Username Input */}
              <View className="mb-6">
                <Text style={{ color: theme.text }} className="text-base font-semibold mb-2">
                  {t.community.newUsername}
                </Text>
                <TextInput
                  className="rounded-lg border-2 px-4 py-3 text-base"
                  style={{
                    backgroundColor: theme.input,
                    color: theme.text,
                    borderColor: theme.border,
                  }}
                  placeholder={t.community.usernamePlaceholder}
                  placeholderTextColor={theme.inputPlaceholder}
                  value={newUsernameInput}
                  onChangeText={(text) => {
                    setNewUsernameInput(text);
                    setUsernameError("");
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={20}
                />

                {usernameError !== "" && (
                  <View
                    className="mt-3 border-2 rounded-lg p-3"
                    style={{
                      backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2",
                      borderColor: isDarkMode ? "#991B1B" : "#FCA5A5",
                    }}
                  >
                    <Text style={{ color: isDarkMode ? "#FCA5A5" : "#991B1B" }} className="text-center font-semibold">
                      {usernameError}
                    </Text>
                  </View>
                )}
              </View>

              {/* Warning if no free changes */}
              {!canChangeUsername() && (
                <View
                  className="border-2 rounded-lg p-4 mb-6"
                  style={{
                    backgroundColor: isDarkMode ? "#713F12" : "#FEFCE8",
                    borderColor: isDarkMode ? "#854D0E" : "#FEF08A",
                  }}
                >
                  <View className="flex-row items-start">
                    <Ionicons name="warning" size={20} color="#F59E0B" />
                    <Text
                      className="ml-2 flex-1 text-sm leading-5"
                      style={{ color: isDarkMode ? "#FDE047" : "#713F12" }}
                    >
                      {t.community.paymentNotAvailable}
                    </Text>
                  </View>
                </View>
              )}

              {/* Change Button */}
              <Pressable
                onPress={handleUsernameChange}
                disabled={!newUsernameInput.trim()}
                className="bg-[#7CB342] rounded-lg p-4"
                style={{ opacity: newUsernameInput.trim() ? 1 : 0.5 }}
              >
                <Text className="text-white font-bold text-center text-lg">
                  {t.community.changeUsername}
                </Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
