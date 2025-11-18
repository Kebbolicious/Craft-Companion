import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../state/appStore";
import { useProjectsStore } from "../state/projectsStore";
import { Difficulty, MinecraftEdition } from "../types/minecraft";
import { generateProjectInfo } from "../api/minecraft-service";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const recentSearches = useProjectsStore((s) => s.recentSearches);
  const addRecentSearch = useProjectsStore((s) => s.addRecentSearch);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>("easy");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError("Please enter a project name");
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);

    try {
      const project = await generateProjectInfo(searchQuery.trim(), selectedDifficulty, minecraftEdition);
      addRecentSearch(searchQuery.trim());
      setSearchQuery("");
      navigation.navigate("ProjectDetail", { project });
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecentSearchPress = (query: string) => {
    setSearchQuery(query);
  };

  const difficultyOptions: { value: Difficulty; label: string; color: string }[] = [
    { value: "easy", label: "Easy", color: "#4CAF50" },
    { value: "medium", label: "Medium", color: "#FF9800" },
    { value: "hard", label: "Hard", color: "#F44336" },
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
                  Craft Companion
                </Text>
                <Pressable onPress={() => navigation.navigate("Settings")} className="p-2">
                  <Ionicons name="settings-outline" size={28} color="white" />
                </Pressable>
              </View>
              <View className="flex-row items-center">
                <View className="px-3 py-1 rounded-full" style={{ backgroundColor: editionBadgeColor }}>
                  <Text className="text-xs font-semibold text-white">
                    {minecraftEdition === "java" ? "Java Edition" : "Bedrock Edition"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Main Content Card */}
            <View className="flex-1 bg-white rounded-t-3xl px-6 pt-8 pb-6" style={{ minHeight: 600 }}>
              {/* Search Section */}
              <Text className="text-2xl font-bold text-gray-800 mb-4">What do you want to build?</Text>

              <View className="bg-gray-100 rounded-xl p-4 mb-4 border-2 border-gray-200">
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="e.g., iron farm, modern house, redstone door"
                  placeholderTextColor="#9CA3AF"
                  className="text-base text-gray-800 mb-0"
                  onSubmitEditing={handleSearch}
                  editable={!isLoading}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Difficulty Selection */}
              <Text className="text-lg font-semibold text-gray-800 mb-3">Difficulty Level</Text>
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
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-center text-white font-bold text-lg">Generate Build Guide</Text>
                )}
              </Pressable>

              {/* Error Message */}
              {error && (
                <View className="bg-red-100 border-2 border-red-300 rounded-lg p-3 mb-4">
                  <Text className="text-red-700 text-center">{error}</Text>
                </View>
              )}

              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <View className="mt-4">
                  <Text className="text-lg font-semibold text-gray-800 mb-3">Recent Searches</Text>
                  <View className="flex-row flex-wrap">
                    {recentSearches.slice(0, 6).map((search, index) => (
                      <Pressable
                        key={index}
                        onPress={() => handleRecentSearchPress(search)}
                        className="bg-gray-200 rounded-full px-4 py-2 mr-2 mb-2"
                        disabled={isLoading}
                      >
                        <Text className="text-gray-700">{search}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}

              {/* Quick Actions */}
              <View className="mt-8">
                <Text className="text-lg font-semibold text-gray-800 mb-3">Quick Access</Text>
                <View className="flex-row">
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
                    <Text className="text-white font-semibold mt-2 text-center">Crafting Table</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate("SavedProjects")}
                    className="flex-1 bg-[#FF9800] rounded-xl p-4 ml-2 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <Ionicons name="bookmark-outline" size={32} color="white" />
                    <Text className="text-white font-semibold mt-2 text-center">Saved Projects</Text>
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
