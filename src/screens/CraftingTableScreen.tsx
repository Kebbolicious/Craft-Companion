import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../state/appStore";
import { useLanguageStore } from "../state/languageStore";
import { getCraftingRecipe } from "../api/minecraft-service";
import { CraftingRecipe } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CraftingTableScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);

  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recipe, setRecipe] = useState<CraftingRecipe | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError(t.craftingTable.errorEnterItem);
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const recipeData = await getCraftingRecipe(searchQuery.trim(), minecraftEdition, language);
      setRecipe(recipeData);
      setSearchQuery("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderCraftingGrid = () => {
    if (!recipe || !recipe.pattern) {
      return null;
    }

    return (
      <View className="items-center mb-6">
        <Text className="text-lg font-semibold text-gray-800 mb-3">{t.craftingTable.craftingPattern}</Text>
        <View className="bg-gray-200 p-4 rounded-xl border-4 border-gray-300">
          {recipe.pattern.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row">
              {row.map((cell, cellIndex) => (
                <View
                  key={`${rowIndex}-${cellIndex}`}
                  className="w-16 h-16 border-2 border-gray-400 bg-white items-center justify-center m-1"
                >
                  {cell && cell !== "null" && (
                    <Text className="text-xs text-center text-gray-700" numberOfLines={2}>
                      {cell}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>
        <View className="flex-row items-center mt-4">
          <Ionicons name="arrow-down" size={32} color="#7CB342" />
        </View>
        <View className="bg-[#7CB342] rounded-xl px-6 py-3 mt-2">
          <Text className="text-white font-bold text-lg">{recipe.name}</Text>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView className="flex-1" edges={["top"]}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
          {/* Header */}
          <View className="flex-row items-center px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
            <Pressable onPress={() => navigation.goBack()} className="p-2 mr-2">
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
            <Ionicons name="grid-outline" size={28} color="white" />
            <Text className="text-2xl font-bold text-white ml-3">{t.craftingTable.title}</Text>
          </View>

          <ScrollView className="flex-1 px-6 pt-6" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Search Section */}
            <Text className="text-xl font-semibold text-gray-800 mb-3">{t.craftingTable.whatToCraft}</Text>

            <View className="bg-gray-100 rounded-xl p-4 mb-4 border-2 border-gray-200">
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t.craftingTable.searchPlaceholder}
                placeholderTextColor="#9CA3AF"
                className="text-base text-gray-800"
                onSubmitEditing={handleSearch}
                editable={!isLoading}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Pressable
              onPress={handleSearch}
              disabled={isLoading || !searchQuery.trim()}
              className={`py-4 rounded-xl mb-6 ${isLoading || !searchQuery.trim() ? "bg-gray-400" : "bg-[#8B4513]"}`}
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
                <Text className="text-center text-white font-bold text-lg">{t.craftingTable.getRecipe}</Text>
              )}
            </Pressable>

            {/* Error Message */}
            {error && (
              <View className="bg-red-100 border-2 border-red-300 rounded-lg p-3 mb-4">
                <Text className="text-red-700 text-center">{error}</Text>
              </View>
            )}

            {/* Recipe Display */}
            {recipe && (
              <View className="bg-white rounded-xl border-2 border-gray-200 p-6 mb-6">
                <Text className="text-2xl font-bold text-gray-800 mb-4 text-center">{recipe.name}</Text>

                {renderCraftingGrid()}

                {/* Materials */}
                {recipe.materials.length > 0 && (
                  <View className="mb-4">
                    <Text className="text-lg font-semibold text-gray-800 mb-3">{t.craftingTable.materialsNeeded}</Text>
                    <View className="bg-gray-50 rounded-lg p-4">
                      {recipe.materials.map((material, index) => (
                        <View
                          key={material.id}
                          className={`flex-row items-center justify-between py-2 ${index < recipe.materials.length - 1 ? "border-b border-gray-200" : ""}`}
                        >
                          <Text className="text-base text-gray-800">{material.name}</Text>
                          <View className="bg-[#7CB342] rounded-full px-3 py-1">
                            <Text className="text-white font-semibold">{material.quantity}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Description */}
                <View className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                  <Text className="text-gray-700 leading-6">{recipe.description}</Text>
                </View>
              </View>
            )}

            {/* Info Box */}
            {!recipe && !isLoading && !error && (
              <View className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mt-4">
                <View className="flex-row items-start">
                  <Ionicons name="information-circle" size={24} color="#F59E0B" />
                  <Text className="text-gray-700 ml-3 flex-1 leading-6">
                    {t.craftingTable.infoMessage} {minecraftEdition === "java" ? t.craftingTable.javaEdition : t.craftingTable.bedrockEdition} {t.craftingTable.edition}.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
