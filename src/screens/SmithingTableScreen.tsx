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
import { useTranslation } from "../hooks/useTranslation";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SmithingTableScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);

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
    } catch (err) {
      setError(t.common.error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 bg-gray-700 border-b-4 border-gray-900">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">Smithing Table</Text>
        </View>

        {/* Search Bar */}
        <View className="px-6 py-4 bg-gray-100 border-b-2 border-gray-200">
          <Text className="text-sm text-gray-900 mb-2 font-semibold">Search for an upgrade or trim</Text>
          <View className="flex-row">
            <TextInput
              className="flex-1 bg-white border-2 border-gray-300 rounded-lg px-4 py-3 text-base text-gray-800"
              placeholder="e.g., Netherite Helmet, Coast Armor Trim..."
              placeholderTextColor="#9CA3AF"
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

          {smithingRecipe && !isLoading && (
            <View className="px-6 pt-6">
              {/* Recipe Header */}
              <View className="bg-gray-700 rounded-xl p-6 mb-6">
                <Text className="text-3xl font-bold text-white text-center mb-2">{smithingRecipe.name}</Text>
                <Text className="text-gray-200 text-center">{smithingRecipe.description}</Text>
              </View>

              {/* Smithing Table Visual */}
              <View className="items-center mb-6">
                <Text className="text-lg font-semibold text-gray-800 mb-3">Smithing Table Recipe</Text>
                <View className="bg-gray-200 p-6 rounded-xl border-4 border-gray-300 w-full">
                  {/* Template */}
                  <View className="mb-4">
                    <Text className="text-xs text-gray-600 mb-2 font-semibold">TEMPLATE</Text>
                    <View className="bg-white border-2 border-gray-400 rounded-lg p-3">
                      <Text className="text-base text-gray-800">{smithingRecipe.template}</Text>
                    </View>
                  </View>

                  {/* Base + Addition */}
                  <View className="flex-row mb-4">
                    <View className="flex-1 mr-2">
                      <Text className="text-xs text-gray-600 mb-2 font-semibold">BASE</Text>
                      <View className="bg-white border-2 border-gray-400 rounded-lg p-3">
                        <Text className="text-base text-gray-800">{smithingRecipe.base}</Text>
                      </View>
                    </View>
                    <View className="flex-1 ml-2">
                      <Text className="text-xs text-gray-600 mb-2 font-semibold">ADDITION</Text>
                      <View className="bg-white border-2 border-gray-400 rounded-lg p-3">
                        <Text className="text-base text-gray-800">{smithingRecipe.addition}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Arrow */}
                  <View className="flex-row items-center justify-center mb-4">
                    <Ionicons name="arrow-down" size={32} color="#374151" />
                  </View>

                  {/* Result */}
                  <View>
                    <Text className="text-xs text-gray-600 mb-2 font-semibold">RESULT</Text>
                    <View className="bg-[#7CB342] rounded-xl p-4">
                      <Text className="text-lg font-bold text-white text-center">{smithingRecipe.result}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Materials */}
              {smithingRecipe.materials.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold text-gray-800 mb-4">Materials Needed</Text>
                  <View className="bg-white rounded-xl p-4 border-2 border-gray-200">
                    {smithingRecipe.materials.map((material, index) => (
                      <View
                        key={material.id}
                        className={`flex-row items-center justify-between py-3 ${index < smithingRecipe.materials.length - 1 ? "border-b border-gray-200" : ""}`}
                      >
                        <Text className="text-base text-gray-800 flex-1">{material.name}</Text>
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
                <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
                  <Ionicons name="hammer" size={48} color="#374151" />
                </View>
                <Text className="text-xl font-semibold text-gray-800 mb-2 text-center">Upgrade Your Gear</Text>
                <Text className="text-gray-600 text-center leading-6">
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
