import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { getEnchantmentInfo } from "../api/minecraft-service";
import { EnchantmentRecipe } from "../types/minecraft";
import { useAppStore } from "../state/appStore";
import { useLanguageStore } from "../state/languageStore";
import { useTranslation } from "../hooks/useTranslation";
import { useUserStore } from "../state/userStore";
import { getThemeColors } from "../utils/theme";
import { triggerSuccessHaptic, triggerErrorHaptic } from "../utils/haptics";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function EnchantmentTableScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);
  const favorites = useUserStore((s) => s.favorites);
  const addFavorite = useUserStore((s) => s.addFavorite);
  const removeFavorite = useUserStore((s) => s.removeFavorite);
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const theme = getThemeColors(isDarkMode);

  const [searchQuery, setSearchQuery] = useState("");
  const [enchantmentInfo, setEnchantmentInfo] = useState<EnchantmentRecipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);
    setEnchantmentInfo(null);

    try {
      const info = await getEnchantmentInfo(searchQuery.trim(), minecraftEdition, language);
      setEnchantmentInfo(info);
      await triggerSuccessHaptic();
    } catch (err) {
      setError(t.common.error);
      await triggerErrorHaptic();
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = () => {
    if (!enchantmentInfo) return;
    const isFavorited = favorites.includes(enchantmentInfo.id);
    if (isFavorited) {
      removeFavorite(enchantmentInfo.id);
    } else {
      addFavorite(enchantmentInfo.id);
    }
  };

  const isFavorited = enchantmentInfo ? favorites.includes(enchantmentInfo.id) : false;

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 bg-purple-600 border-b-4 border-purple-800">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">{t.home.enchantmentTable}</Text>
          {enchantmentInfo && (
            <Pressable onPress={toggleFavorite} className="p-2">
              <Ionicons name={isFavorited ? "star" : "star-outline"} size={24} color="white" />
            </Pressable>
          )}
        </View>

        {/* Search Bar */}
        <View className="px-6 py-4" style={{ backgroundColor: isDarkMode ? "#581C87" : "#F3E8FF", borderBottomWidth: 2, borderBottomColor: isDarkMode ? "#6B21A8" : "#E9D5FF" }}>
          <Text className="text-sm mb-2 font-semibold" style={{ color: isDarkMode ? "#FAF5FF" : "#581C87" }}>Search for an item to enchant</Text>
          <View className="flex-row">
            <TextInput
              className="flex-1 border-2 rounded-lg px-4 py-3 text-base"
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              placeholder="e.g., Diamond Sword, Bow, Helmet..."
              placeholderTextColor={theme.inputPlaceholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            <Pressable
              onPress={handleSearch}
              className="ml-3 bg-purple-600 rounded-lg px-5 items-center justify-center"
              disabled={isLoading || !searchQuery.trim()}
            >
              <Ionicons name="search" size={24} color="white" />
            </Pressable>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {isLoading && (
            <View className="py-12 items-center">
              <ActivityIndicator size="large" color="#9333EA" />
              <Text className="mt-4" style={{ color: theme.textSecondary }}>{t.common.loading}</Text>
            </View>
          )}

          {error && (
            <View className="mx-6 mt-6 bg-red-100 border-2 border-red-300 rounded-lg p-4" style={{ backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2", borderColor: isDarkMode ? "#991B1B" : "#FCA5A5" }}>
              <View className="flex-row items-center">
                <Ionicons name="alert-circle" size={24} color="#DC2626" />
                <Text className="ml-2 flex-1" style={{ color: isDarkMode ? "#FCA5A5" : "#991B1B" }}>{error}</Text>
              </View>
            </View>
          )}

          {enchantmentInfo && !isLoading && (
            <View className="px-6 pt-6">
              {/* Item Header */}
              <View className="bg-purple-600 rounded-xl p-6 mb-6">
                <Text className="text-3xl font-bold text-white text-center mb-2">{enchantmentInfo.itemName}</Text>
                <Text className="text-purple-100 text-center">{enchantmentInfo.description}</Text>
              </View>

              {/* Bookshelves Needed */}
              <View className="rounded-xl p-4 mb-6 border-2" style={{ backgroundColor: isDarkMode ? "#7C2D12" : "#FFEDD5", borderColor: isDarkMode ? "#9A3412" : "#FED7AA" }}>
                <View className="flex-row items-center justify-center">
                  <Ionicons name="library" size={24} color="#EA580C" />
                  <Text className="text-lg font-semibold ml-2" style={{ color: isDarkMode ? "#FDBA74" : "#7C2D12" }}>
                    Minimum {enchantmentInfo.minBookshelvesNeeded} bookshelves needed
                  </Text>
                </View>
              </View>

              {/* Available Enchantments */}
              <View className="mb-6">
                <Text className="text-2xl font-bold mb-4" style={{ color: theme.text }}>Available Enchantments</Text>
                {enchantmentInfo.enchantments.map((enchant, index) => (
                  <View
                    key={enchant.id}
                    className="rounded-xl border-2 p-4 mb-3"
                    style={{
                      backgroundColor: theme.card,
                      borderColor: isDarkMode ? "#6B21A8" : "#E9D5FF",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: 2,
                    }}
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-xl font-bold flex-1" style={{ color: isDarkMode ? "#E9D5FF" : "#581C87" }}>{enchant.name}</Text>
                      <View className="bg-purple-600 rounded-full px-3 py-1">
                        <Text className="text-white font-semibold">Max Level {enchant.maxLevel}</Text>
                      </View>
                    </View>

                    <Text className="text-base mb-3 leading-6" style={{ color: theme.textSecondary }}>{enchant.description}</Text>

                    {enchant.treasureOnly && (
                      <View className="rounded-lg px-3 py-2 mb-2" style={{ backgroundColor: isDarkMode ? "#713F12" : "#FEF3C7" }}>
                        <View className="flex-row items-center">
                          <Ionicons name="diamond" size={16} color="#F59E0B" />
                          <Text className="text-sm font-semibold ml-2" style={{ color: isDarkMode ? "#FDE047" : "#713F12" }}>Treasure Enchantment</Text>
                        </View>
                      </View>
                    )}

                    {enchant.conflictsWith && enchant.conflictsWith.length > 0 && (
                      <View className="rounded-lg px-3 py-2" style={{ backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2" }}>
                        <Text className="text-sm" style={{ color: theme.textSecondary }}>
                          <Text className="font-semibold">Conflicts with: </Text>
                          {enchant.conflictsWith.join(", ")}
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>

              {/* Materials Needed */}
              {enchantmentInfo.materials.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold mb-4" style={{ color: theme.text }}>Materials Needed</Text>
                  <View className="rounded-xl p-4 border-2" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                    {enchantmentInfo.materials.map((material, index) => (
                      <View
                        key={material.id}
                        className={`flex-row items-center justify-between py-3 ${index < enchantmentInfo.materials.length - 1 ? "border-b" : ""}`}
                        style={{ borderBottomColor: theme.border }}
                      >
                        <Text className="text-base flex-1" style={{ color: theme.text }}>{material.name}</Text>
                        <View className="bg-purple-600 rounded-full px-3 py-1">
                          <Text className="text-white font-semibold">{material.quantity}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {!isLoading && !error && !enchantmentInfo && (
            <View className="px-6 py-12">
              <View className="items-center">
                <View className="w-24 h-24 rounded-full items-center justify-center mb-4" style={{ backgroundColor: isDarkMode ? "#581C87" : "#F3E8FF" }}>
                  <Ionicons name="star" size={48} color="#9333EA" />
                </View>
                <Text className="text-xl font-semibold mb-2 text-center" style={{ color: theme.text }}>Enchant Your Gear</Text>
                <Text className="text-center leading-6" style={{ color: theme.textSecondary }}>
                  Search for any item to see what enchantments you can apply and what materials you need.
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
