import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { getSmithingRecipe } from "../api/minecraft-service";
import { SmithingRecipe } from "../types/minecraft";
import { useAppStore } from "../state/appStore";
import { useLanguageStore } from "../state/languageStore";
import { useUserStore } from "../state/userStore";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { triggerSuccessHaptic, triggerErrorHaptic } from "../utils/haptics";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SmithingTableScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const theme = getThemeColors(isDarkMode);

  const [searchQuery, setSearchQuery] = useState("");
  const [smithingRecipe, setSmithingRecipe] = useState<SmithingRecipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);
    setSmithingRecipe(null);

    try {
      const recipe = await getSmithingRecipe(searchQuery.trim(), minecraftEdition, language);
      setSmithingRecipe(recipe);
      await triggerSuccessHaptic();
    } catch (err) {
      setError(t.common.error);
      await triggerErrorHaptic();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 bg-gray-700 border-b-4 border-gray-900">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">{t.home.smithingTable}</Text>
        </View>

        {/* Search Bar */}
        <View className="px-6 py-4 border-b-2" style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}>
          <Text className="text-sm mb-2 font-semibold" style={{ color: theme.text }}>Search for an upgrade or trim</Text>
          <View className="flex-row">
            <TextInput
              className="flex-1 border-2 rounded-lg px-4 py-3 text-base"
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              placeholder="e.g., Netherite Helmet, Coast Armor Trim..."
              placeholderTextColor={theme.inputPlaceholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            <Pressable
              onPress={handleSearch}
              className="ml-3 bg-gray-700 rounded-lg px-5 items-center justify-center"
              disabled={isLoading || !searchQuery.trim()}
            >
              <Ionicons name="search" size={24} color="white" />
            </Pressable>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {isLoading && (
            <View className="py-12 items-center">
              <ActivityIndicator size="large" color="#374151" />
              <Text className="mt-4" style={{ color: theme.textSecondary }}>{t.common.loading}</Text>
            </View>
          )}

          {error && (
            <View className="mx-6 mt-6 border-2 rounded-lg p-4" style={{ backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2", borderColor: isDarkMode ? "#991B1B" : "#FCA5A5" }}>
              <View className="flex-row items-center">
                <Ionicons name="alert-circle" size={24} color="#DC2626" />
                <Text className="ml-2 flex-1" style={{ color: isDarkMode ? "#FCA5A5" : "#991B1B" }}>{error}</Text>
              </View>
            </View>
          )}

          {smithingRecipe && !isLoading && (
            <View className="px-6 pt-6">
              {/* Recipe Header */}
              <View className="rounded-xl p-6 mb-6" style={{ backgroundColor: isDarkMode ? "#374151" : "#4B5563" }}>
                <Text className="text-3xl font-bold text-white text-center mb-2">{smithingRecipe.name}</Text>
                <Text className="text-center" style={{ color: isDarkMode ? "#E5E7EB" : "#E5E7EB" }}>{smithingRecipe.description}</Text>
              </View>

              {/* Smithing Table Visual */}
              <View className="items-center mb-6">
                <Text className="text-lg font-semibold mb-3" style={{ color: theme.text }}>Smithing Table Recipe</Text>
                <View className="p-6 rounded-xl border-4 w-full" style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}>
                  {/* Template */}
                  <View className="mb-4">
                    <Text className="text-xs mb-2 font-semibold" style={{ color: theme.textSecondary }}>TEMPLATE</Text>
                    <View className="border-2 rounded-lg p-3" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                      <Text className="text-base" style={{ color: theme.text }}>{smithingRecipe.template}</Text>
                    </View>
                  </View>

                  {/* Base + Addition */}
                  <View className="flex-row mb-4">
                    <View className="flex-1 mr-2">
                      <Text className="text-xs mb-2 font-semibold" style={{ color: theme.textSecondary }}>BASE</Text>
                      <View className="border-2 rounded-lg p-3" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                        <Text className="text-base" style={{ color: theme.text }}>{smithingRecipe.base}</Text>
                      </View>
                    </View>
                    <View className="flex-1 ml-2">
                      <Text className="text-xs mb-2 font-semibold" style={{ color: theme.textSecondary }}>ADDITION</Text>
                      <View className="border-2 rounded-lg p-3" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                        <Text className="text-base" style={{ color: theme.text }}>{smithingRecipe.addition}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Arrow */}
                  <View className="flex-row items-center justify-center mb-4">
                    <Ionicons name="arrow-down" size={32} color="#374151" />
                  </View>

                  {/* Result */}
                  <View>
                    <Text className="text-xs mb-2 font-semibold" style={{ color: theme.textSecondary }}>RESULT</Text>
                    <View className="bg-[#7CB342] rounded-xl p-4">
                      <Text className="text-lg font-bold text-white text-center">{smithingRecipe.result}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Materials */}
              {smithingRecipe.materials.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold mb-4" style={{ color: theme.text }}>Materials Needed</Text>
                  <View className="rounded-xl p-4 border-2" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                    {smithingRecipe.materials.map((material, index) => (
                      <View
                        key={material.id}
                        className="flex-row items-center justify-between py-3"
                        style={index < smithingRecipe.materials.length - 1 ? { borderBottomWidth: 1, borderBottomColor: theme.border } : undefined}
                      >
                        <Text className="text-base flex-1" style={{ color: theme.text }}>{material.name}</Text>
                        <View className="bg-gray-700 rounded-full px-3 py-1">
                          <Text className="text-white font-semibold">{material.quantity}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {!isLoading && !error && !smithingRecipe && (
            <View className="px-6 py-12">
              <View className="items-center">
                <View className="w-24 h-24 rounded-full items-center justify-center mb-4" style={{ backgroundColor: theme.backgroundSecondary }}>
                  <Ionicons name="hammer" size={48} color="#374151" />
                </View>
                <Text className="text-xl font-semibold mb-2 text-center" style={{ color: theme.text }}>Upgrade Your Gear</Text>
                <Text className="text-center leading-6" style={{ color: theme.textSecondary }}>
                  Search for netherite upgrades or armor trims to see what you need at the smithing table.
                </Text>
              </View>
            </View>
          )}

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
