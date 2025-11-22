import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../state/appStore";
import { useProjectsStore } from "../state/projectsStore";
import { useLanguageStore } from "../state/languageStore";
import { useUserStore } from "../state/userStore";
import { Difficulty, MinecraftEdition } from "../types/minecraft";
import { generateProjectInfo } from "../api/minecraft-service";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { triggerSuccessHaptic, triggerErrorHaptic } from "../utils/haptics";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);
  const recentSearches = useProjectsStore((s) => s.recentSearches);
  const addRecentSearch = useProjectsStore((s) => s.addRecentSearch);
  const isDarkMode = useUserStore((s) => s.isDarkMode);

  const theme = getThemeColors(isDarkMode);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>("easy");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError(t.home.errorEnterProject);
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);

    try {
      const project = await generateProjectInfo(searchQuery.trim(), selectedDifficulty, minecraftEdition, language);
      addRecentSearch(searchQuery.trim());
      setSearchQuery("");
      await triggerSuccessHaptic();
      navigation.navigate("ProjectDetail", { project });
    } catch (err) {
      console.error("Failed to generate project:", err);
      setError(language === "de"
        ? "Projekt konnte nicht generiert werden. Bitte versuche es erneut."
        : "Failed to generate project. Please try again.");
      await triggerErrorHaptic();
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecentSearchPress = (query: string) => {
    setSearchQuery(query);
  };

  const difficultyOptions: { value: Difficulty; label: string; color: string }[] = [
    { value: "easy", label: t.home.easy, color: "#4CAF50" },
    { value: "medium", label: t.home.medium, color: "#FF9800" },
    { value: "hard", label: t.home.hard, color: "#F44336" },
  ];

  const editionBadgeColor = minecraftEdition === "java" ? "#8B4513" : "#2196F3";

  return (
    <View className="flex-1 bg-[#7CB342]">
      <SafeAreaView className="flex-1" edges={["top"]}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
          <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View className="px-6 pt-6 pb-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-4xl font-bold text-white" style={{ textShadowColor: "rgba(0, 0, 0, 0.3)", textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 3 }}>
                  {t.home.title}
                </Text>
                <Pressable onPress={() => navigation.navigate("Settings")} className="p-2">
                  <Ionicons name="settings-outline" size={28} color="white" />
                </Pressable>
              </View>
              <View className="flex-row items-center">
                <View className="px-3 py-1 rounded-full" style={{ backgroundColor: editionBadgeColor }}>
                  <Text className="text-xs font-semibold text-white">
                    {minecraftEdition === "java" ? t.onboarding.javaEdition : t.onboarding.bedrockEdition}
                  </Text>
                </View>
              </View>
            </View>

            {/* Main Content Card */}
            <View style={{ backgroundColor: theme.background, minHeight: 600 }} className="flex-1 rounded-t-3xl px-6 pt-8 pb-6">
              {/* Search Section */}
              <Text style={{ color: theme.text }} className="text-2xl font-bold mb-4">{t.home.whatToBuild}</Text>

              <View style={{ backgroundColor: theme.input, borderColor: theme.inputBorder }} className="rounded-xl p-4 mb-4 border-2">
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder={t.home.searchPlaceholder}
                  placeholderTextColor={theme.inputPlaceholder}
                  style={{ color: theme.text }}
                  className="text-base mb-0"
                  onSubmitEditing={handleSearch}
                  editable={!isLoading}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Difficulty Selection */}
              <Text style={{ color: theme.text }} className="text-lg font-semibold mb-3">{t.home.difficultyLevel}</Text>
              <View className="flex-row mb-6">
                {difficultyOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setSelectedDifficulty(option.value)}
                    className={`flex-1 py-3 rounded-lg mr-2 border-2 ${selectedDifficulty === option.value ? "opacity-100" : "opacity-50"}`}
                    style={{
                      backgroundColor: option.color,
                      borderColor: selectedDifficulty === option.value ? "#000" : option.color,
                    }}
                    disabled={isLoading}
                  >
                    <Text className="text-center text-white font-semibold">{option.label}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Search Button */}
              <Pressable
                onPress={handleSearch}
                disabled={isLoading || !searchQuery.trim()}
                className={`py-4 rounded-xl mb-4 ${isLoading || !searchQuery.trim() ? "bg-gray-400" : "bg-[#8B4513]"}`}
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 3,
                  elevation: 4,
                }}
              >
                {isLoading ? (
                  <View className="flex-row items-center justify-center">
                    <ActivityIndicator color="white" />
                    <Text className="text-white font-semibold ml-2">{t.home.generating || "Generating..."}</Text>
                  </View>
                ) : (
                  <Text className="text-center text-white font-bold text-lg">{t.home.generateButton}</Text>
                )}
              </Pressable>

              {/* Error Message */}
              {error && (
                <View style={{ backgroundColor: theme.error + "20", borderColor: theme.error }} className="border-2 rounded-lg p-3 mb-4">
                  <Text style={{ color: theme.error }} className="text-center">{error}</Text>
                </View>
              )}

              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <View className="mt-4">
                  <Text style={{ color: theme.text }} className="text-lg font-semibold mb-3">{t.home.recentSearches}</Text>
                  <View className="flex-row flex-wrap">
                    {recentSearches.slice(0, 6).map((search, index) => (
                      <Pressable
                        key={index}
                        onPress={() => handleRecentSearchPress(search)}
                        style={{ backgroundColor: theme.backgroundTertiary }}
                        className="rounded-full px-4 py-2 mr-2 mb-2"
                        disabled={isLoading}
                      >
                        <Text style={{ color: theme.text }}>{search}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}

              {/* Quick Actions */}
              <View className="mt-8">
                <Text style={{ color: theme.text }} className="text-lg font-semibold mb-3">{t.home.quickAccess}</Text>

                {/* First Row */}
                <View className="flex-row mb-3">
                  <Pressable
                    onPress={() => navigation.navigate("CraftingTable")}
                    className="flex-1 bg-[#2196F3] rounded-xl p-4 mr-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="grid-outline" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.craftingTable}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate("BrewingStand")}
                    className="flex-1 bg-purple-600 rounded-xl p-4 ml-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="flask" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.brewingStand}</Text>
                  </Pressable>
                </View>

                {/* Second Row */}
                <View className="flex-row mb-3">
                  <Pressable
                    onPress={() => navigation.navigate("EnchantmentTable")}
                    className="flex-1 bg-purple-800 rounded-xl p-4 mr-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="star" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.enchantmentTable}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate("SmithingTable")}
                    className="flex-1 bg-gray-700 rounded-xl p-4 ml-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="hammer" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.smithingTable}</Text>
                  </Pressable>
                </View>

                {/* Third Row */}
                <View className="flex-row mb-3">
                  <Pressable
                    onPress={() => navigation.navigate("MaterialCalculator")}
                    className="flex-1 bg-[#7CB342] rounded-xl p-4 mr-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="calculator" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.materialCalculator}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate("BiomeFinder")}
                    className="flex-1 bg-green-600 rounded-xl p-4 ml-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="globe" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.biomeFinder}</Text>
                  </Pressable>
                </View>

                {/* Fourth Row */}
                <View className="flex-row mb-3">
                  <Pressable
                    onPress={() => navigation.navigate("QuickReference")}
                    className="flex-1 bg-indigo-600 rounded-xl p-4 mr-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="book" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.quickReference}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate("Timers")}
                    className="flex-1 bg-blue-600 rounded-xl p-4 ml-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="timer" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.timers}</Text>
                  </Pressable>
                </View>

                {/* Fifth Row */}
                <View className="flex-row mb-3">
                  <Pressable
                    onPress={() => navigation.navigate("SavedProjects")}
                    className="flex-1 bg-[#FF9800] rounded-xl p-4 mr-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="bookmark-outline" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.home.savedProjects}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate("Community")}
                    className="flex-1 bg-[#7CB342] rounded-xl p-4 ml-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="people" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">{t.community.title}</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
