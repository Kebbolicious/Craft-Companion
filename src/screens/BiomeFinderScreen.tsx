import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { getBiomeGuide } from "../api/minecraft-service";
import { BiomeGuide } from "../types/minecraft";
import { useAppStore } from "../state/appStore";
import { useLanguageStore } from "../state/languageStore";
import { useUserStore } from "../state/userStore";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { triggerSuccessHaptic, triggerErrorHaptic } from "../utils/haptics";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function BiomeFinderScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const theme = getThemeColors(isDarkMode);

  const [searchQuery, setSearchQuery] = useState("");
  const [biomeGuide, setBiomeGuide] = useState<BiomeGuide | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);
    setBiomeGuide(null);

    try {
      const guide = await getBiomeGuide(searchQuery.trim(), minecraftEdition, language);
      setBiomeGuide(guide);
      await triggerSuccessHaptic();
    } catch (err) {
      setError(t.common.error);
      await triggerErrorHaptic();
    } finally {
      setIsLoading(false);
    }
  };

  const renderList = (items: string[], icon: string, color: string) => {
    return items.map((item, index) => (
      <View key={index} className="flex-row items-center py-2">
        <Ionicons name={icon as any} size={16} color={color} />
        <Text className="text-base ml-2" style={{ color: theme.textSecondary }}>{item}</Text>
      </View>
    ));
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <View className="flex-row items-center justify-between px-4 py-3 bg-green-600 border-b-4 border-green-800">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">{t.home.biomeFinder}</Text>
        </View>

        <View className="px-6 py-4 border-b-2" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7", borderColor: isDarkMode ? "#166534" : "#BBF7D0" }}>
          <Text className="text-sm mb-2 font-semibold" style={{ color: isDarkMode ? "#BBF7D0" : "#166534" }}>Search for a biome</Text>
          <View className="flex-row">
            <TextInput
              className="flex-1 border-2 rounded-lg px-4 py-3 text-base"
              style={{ backgroundColor: theme.input, color: theme.text, borderColor: isDarkMode ? "#166534" : "#86EFAC" }}
              placeholder="e.g., Jungle, Desert, Nether..."
              placeholderTextColor={theme.inputPlaceholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            <Pressable
              onPress={handleSearch}
              className="ml-3 bg-green-600 rounded-lg px-5 items-center justify-center"
              disabled={isLoading || !searchQuery.trim()}
            >
              <Ionicons name="search" size={24} color="white" />
            </Pressable>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {isLoading && (
            <View className="py-12 items-center">
              <ActivityIndicator size="large" color="#059669" />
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

          {biomeGuide && !isLoading && (
            <View className="px-6 pt-6">
              <View className="bg-green-600 rounded-xl p-6 mb-6">
                <Text className="text-3xl font-bold text-white text-center mb-2">{biomeGuide.biomeName}</Text>
                <Text className="text-green-100 text-center leading-6">{biomeGuide.description}</Text>
              </View>

              <View className="border-l-4 border-blue-400 p-4 rounded-lg mb-6" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE" }}>
                <View className="flex-row items-start">
                  <Ionicons name="map" size={20} color="#3B82F6" />
                  <View className="ml-2 flex-1">
                    <Text className="text-base font-semibold mb-1" style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }}>How to Find</Text>
                    <Text className="leading-6" style={{ color: isDarkMode ? "#93C5FD" : "#1E40AF" }}>{biomeGuide.howToFind}</Text>
                  </View>
                </View>
              </View>

              {biomeGuide.resources.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold mb-3" style={{ color: theme.text }}>Unique Resources</Text>
                  <View className="rounded-xl border-2 p-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                    {renderList(biomeGuide.resources, "cube", "#7CB342")}
                  </View>
                </View>
              )}

              {biomeGuide.structures.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold mb-3" style={{ color: theme.text }}>Structures</Text>
                  <View className="rounded-xl border-2 p-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                    {renderList(biomeGuide.structures, "home", "#8B4513")}
                  </View>
                </View>
              )}

              {biomeGuide.mobs.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold mb-3" style={{ color: theme.text }}>Mobs</Text>
                  <View className="rounded-xl border-2 p-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                    {renderList(biomeGuide.mobs, "paw", "#F59E0B")}
                  </View>
                </View>
              )}
            </View>
          )}

          {!isLoading && !error && !biomeGuide && (
            <View className="px-6 py-12">
              <View className="items-center">
                <View className="w-24 h-24 bg-green-100 rounded-full items-center justify-center mb-4">
                  <Ionicons name="globe" size={48} color="#059669" />
                </View>
                <Text className="text-xl font-semibold mb-2 text-center" style={{ color: theme.text }}>Explore Biomes</Text>
                <Text className="text-center leading-6" style={{ color: theme.textSecondary }}>
                  Search for any biome to learn about its resources, structures, mobs, and how to find it.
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
