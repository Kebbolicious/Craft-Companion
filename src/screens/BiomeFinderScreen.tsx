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
import { useTranslation } from "../hooks/useTranslation";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function BiomeFinderScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);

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
    } catch (err) {
      setError(t.common.error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderList = (items: string[], icon: string, color: string) => {
    return items.map((item, index) => (
      <View key={index} className="flex-row items-center py-2">
        <Ionicons name={icon as any} size={16} color={color} />
        <Text className="text-base text-gray-700 ml-2">{item}</Text>
      </View>
    ));
  };

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView className="flex-1" edges={["top"]}>
        <View className="flex-row items-center justify-between px-4 py-3 bg-green-600 border-b-4 border-green-800">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">Biome Finder</Text>
        </View>

        <View className="px-6 py-4 bg-green-50 border-b-2 border-green-100">
          <Text className="text-sm text-gray-800 mb-2 font-semibold">Search for a biome</Text>
          <View className="flex-row">
            <TextInput
              className="flex-1 bg-white border-2 border-green-300 rounded-lg px-4 py-3 text-base text-gray-800"
              placeholder="e.g., Jungle, Desert, Nether..."
              placeholderTextColor="#9CA3AF"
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
              <Text className="text-gray-600 mt-4">{t.common.loading}</Text>
            </View>
          )}

          {error && (
            <View className="mx-6 mt-6 bg-red-100 border-2 border-red-300 rounded-lg p-4">
              <View className="flex-row items-center">
                <Ionicons name="alert-circle" size={24} color="#DC2626" />
                <Text className="text-red-700 ml-2 flex-1">{error}</Text>
              </View>
            </View>
          )}

          {biomeGuide && !isLoading && (
            <View className="px-6 pt-6">
              <View className="bg-green-600 rounded-xl p-6 mb-6">
                <Text className="text-3xl font-bold text-white text-center mb-2">{biomeGuide.biomeName}</Text>
                <Text className="text-green-100 text-center leading-6">{biomeGuide.description}</Text>
              </View>

              <View className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg mb-6">
                <View className="flex-row items-start">
                  <Ionicons name="map" size={20} color="#3B82F6" />
                  <View className="ml-2 flex-1">
                    <Text className="text-base font-semibold text-gray-800 mb-1">How to Find</Text>
                    <Text className="text-gray-700 leading-6">{biomeGuide.howToFind}</Text>
                  </View>
                </View>
              </View>

              {biomeGuide.resources.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold text-gray-800 mb-3">Unique Resources</Text>
                  <View className="bg-white rounded-xl border-2 border-gray-200 p-4">
                    {renderList(biomeGuide.resources, "cube", "#7CB342")}
                  </View>
                </View>
              )}

              {biomeGuide.structures.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold text-gray-800 mb-3">Structures</Text>
                  <View className="bg-white rounded-xl border-2 border-gray-200 p-4">
                    {renderList(biomeGuide.structures, "home", "#8B4513")}
                  </View>
                </View>
              )}

              {biomeGuide.mobs.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold text-gray-800 mb-3">Mobs</Text>
                  <View className="bg-white rounded-xl border-2 border-gray-200 p-4">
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
                <Text className="text-xl font-semibold text-gray-800 mb-2 text-center">Explore Biomes</Text>
                <Text className="text-gray-600 text-center leading-6">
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
