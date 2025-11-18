import React from "react";
import { View, Text, ScrollView, Pressable, Switch } from "react-native";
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
  const favorites = useUserStore((s) => s.favorites);

  const handleEditionChange = (edition: MinecraftEdition) => {
    setMinecraftEdition(edition);
  };

  const handleLanguageChange = (newLanguage: SupportedLanguage) => {
    setLanguage(newLanguage);
  };

  const handleClearSearches = () => {
    clearRecentSearches();
  };

  return (
    <View className="flex-1 bg-white">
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
          <View className="px-6 py-6 border-b border-gray-200">
            <Text className="text-lg font-bold text-gray-800 mb-4">{t.settings.language}</Text>
            <Text className="text-sm text-gray-600 mb-4">
              {t.settings.languageDescription}
            </Text>

            <Pressable
              onPress={() => handleLanguageChange("en")}
              className={`flex-row items-center justify-between p-4 rounded-xl mb-3 border-2 ${language === "en" ? "border-[#7CB342] bg-[#7CB342]/10" : "border-gray-200 bg-white"}`}
            >
              <View className="flex-row items-center flex-1">
                <View className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${language === "en" ? "border-[#7CB342]" : "border-gray-300"}`}>
                  {language === "en" && <View className="w-3 h-3 rounded-full bg-[#7CB342]" />}
                </View>
                <View>
                  <Text className={`text-base font-semibold ${language === "en" ? "text-[#7CB342]" : "text-gray-800"}`}>
                    {t.settings.english}
                  </Text>
                </View>
              </View>
              {language === "en" && <Ionicons name="checkmark-circle" size={24} color="#7CB342" />}
            </Pressable>

            <Pressable
              onPress={() => handleLanguageChange("de")}
              className={`flex-row items-center justify-between p-4 rounded-xl border-2 ${language === "de" ? "border-[#7CB342] bg-[#7CB342]/10" : "border-gray-200 bg-white"}`}
            >
              <View className="flex-row items-center flex-1">
                <View className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${language === "de" ? "border-[#7CB342]" : "border-gray-300"}`}>
                  {language === "de" && <View className="w-3 h-3 rounded-full bg-[#7CB342]" />}
                </View>
                <View>
                  <Text className={`text-base font-semibold ${language === "de" ? "text-[#7CB342]" : "text-gray-800"}`}>
                    {t.settings.german}
                  </Text>
                </View>
              </View>
              {language === "de" && <Ionicons name="checkmark-circle" size={24} color="#7CB342" />}
            </Pressable>
          </View>

          {/* Minecraft Edition */}
          <View className="px-6 py-6 border-b border-gray-200">
            <Text className="text-lg font-bold text-gray-800 mb-4">{t.settings.minecraftEdition}</Text>
            <Text className="text-sm text-gray-600 mb-4">
              {t.settings.editionDescription}
            </Text>

            <Pressable
              onPress={() => handleEditionChange("java")}
              className={`flex-row items-center justify-between p-4 rounded-xl mb-3 border-2 ${minecraftEdition === "java" ? "border-[#8B4513] bg-[#8B4513]/10" : "border-gray-200 bg-white"}`}
            >
              <View className="flex-row items-center flex-1">
                <View className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${minecraftEdition === "java" ? "border-[#8B4513]" : "border-gray-300"}`}>
                  {minecraftEdition === "java" && <View className="w-3 h-3 rounded-full bg-[#8B4513]" />}
                </View>
                <View>
                  <Text className={`text-base font-semibold ${minecraftEdition === "java" ? "text-[#8B4513]" : "text-gray-800"}`}>
                    {t.settings.javaEdition}
                  </Text>
                  <Text className="text-sm text-gray-600">{t.settings.javaDescription}</Text>
                </View>
              </View>
              {minecraftEdition === "java" && <Ionicons name="checkmark-circle" size={24} color="#8B4513" />}
            </Pressable>

            <Pressable
              onPress={() => handleEditionChange("bedrock")}
              className={`flex-row items-center justify-between p-4 rounded-xl border-2 ${minecraftEdition === "bedrock" ? "border-[#2196F3] bg-[#2196F3]/10" : "border-gray-200 bg-white"}`}
            >
              <View className="flex-row items-center flex-1">
                <View className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${minecraftEdition === "bedrock" ? "border-[#2196F3]" : "border-gray-300"}`}>
                  {minecraftEdition === "bedrock" && <View className="w-3 h-3 rounded-full bg-[#2196F3]" />}
                </View>
                <View>
                  <Text className={`text-base font-semibold ${minecraftEdition === "bedrock" ? "text-[#2196F3]" : "text-gray-800"}`}>
                    {t.settings.bedrockEdition}
                  </Text>
                  <Text className="text-sm text-gray-600">{t.settings.bedrockDescription}</Text>
                </View>
              </View>
              {minecraftEdition === "bedrock" && <Ionicons name="checkmark-circle" size={24} color="#2196F3" />}
            </Pressable>
          </View>

          {/* Appearance */}
          <View className="px-6 py-6 border-b border-gray-200">
            <Text className="text-lg font-bold text-gray-800 mb-4">{t.settings.appearance}</Text>

            <View className="bg-white rounded-xl border-2 border-gray-200 p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Ionicons name={isDarkMode ? "moon" : "sunny"} size={24} color={isDarkMode ? "#7C3AED" : "#F59E0B"} />
                  <View className="ml-3">
                    <Text className="text-base font-semibold text-gray-800">{t.settings.darkMode}</Text>
                    <Text className="text-sm text-gray-600">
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
            <View className="px-6 py-6 border-b border-gray-200">
              <Text className="text-lg font-bold text-gray-800 mb-4">{t.settings.userProfile}</Text>

              <View className="bg-blue-50 rounded-xl border-2 border-blue-200 p-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-10 h-10 bg-blue-600 rounded-full items-center justify-center">
                    <Ionicons name="person" size={20} color="white" />
                  </View>
                  <View className="ml-3">
                    <Text className="text-sm text-gray-600">{t.settings.username}</Text>
                    <Text className="text-lg font-bold text-blue-700">{username}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Favorites */}
          {favorites.length > 0 && (
            <View className="px-6 py-6 border-b border-gray-200">
              <Text className="text-lg font-bold text-gray-800 mb-4">{t.settings.favorites}</Text>

              <View className="bg-gray-50 rounded-xl p-4">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Ionicons name="star" size={20} color="#F59E0B" />
                    <Text className="text-sm text-gray-600 ml-2">{t.settings.favoritedItems}</Text>
                  </View>
                  <Text className="text-base font-semibold text-gray-800">{favorites.length}</Text>
                </View>
              </View>
            </View>
          )}

          {/* App Data */}
          <View className="px-6 py-6 border-b border-gray-200">
            <Text className="text-lg font-bold text-gray-800 mb-4">{t.settings.appData}</Text>

            <View className="bg-gray-50 rounded-xl p-4 mb-4">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-gray-600">{t.settings.savedProjects}</Text>
                <Text className="text-base font-semibold text-gray-800">{savedProjects.length}</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">{t.settings.recentSearches}</Text>
                <Text className="text-base font-semibold text-gray-800">{recentSearches.length}</Text>
              </View>
            </View>

            {recentSearches.length > 0 && (
              <Pressable
                onPress={handleClearSearches}
                className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex-row items-center justify-between"
              >
                <View className="flex-row items-center flex-1">
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  <Text className="text-red-600 font-semibold ml-3">{t.settings.clearSearches}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#EF4444" />
              </Pressable>
            )}
          </View>

          {/* About */}
          <View className="px-6 py-6">
            <Text className="text-lg font-bold text-gray-800 mb-4">{t.settings.about}</Text>

            <View className="bg-[#7CB342]/10 rounded-xl p-4 border-2 border-[#7CB342]/20">
              <View className="items-center mb-4">
                <Text className="text-3xl font-bold text-[#7CB342] mb-1">{t.onboarding.title}</Text>
                <View className="w-24 h-1 bg-[#7CB342] rounded-full" />
              </View>
              <Text className="text-sm text-gray-700 text-center leading-6 mb-4">
                {t.settings.aboutDescription}
              </Text>
              <View className="items-center">
                <Text className="text-xs text-gray-500">{t.settings.version} 1.0.0</Text>
              </View>
            </View>

            <View className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mt-4">
              <View className="flex-row items-start">
                <Ionicons name="information-circle" size={20} color="#F59E0B" />
                <Text className="text-xs text-gray-600 ml-2 flex-1 leading-5">
                  {t.settings.disclaimer}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
