import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../state/appStore";
import { useLanguageStore } from "../state/languageStore";
import { useUserStore } from "../state/userStore";
import { getBrewingRecipe, getCraftingRecipe } from "../api/minecraft-service";
import { BrewingRecipe, CraftingRecipe } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { triggerSuccessHaptic, triggerErrorHaptic } from "../utils/haptics";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function BrewingStandScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const theme = getThemeColors(isDarkMode);

  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recipe, setRecipe] = useState<BrewingRecipe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nestedRecipe, setNestedRecipe] = useState<CraftingRecipe | null>(null);
  const [isNestedModalVisible, setIsNestedModalVisible] = useState(false);
  const [isLoadingNested, setIsLoadingNested] = useState(false);

  const handleSearch = async (potionName?: string) => {
    const query = potionName || searchQuery.trim();

    if (!query) {
      setError(t.brewingStand.errorEnterPotion);
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const recipeData = await getBrewingRecipe(query, minecraftEdition, language);
      setRecipe(recipeData);
      await triggerSuccessHaptic();
      if (!potionName) {
        setSearchQuery("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.error);
      await triggerErrorHaptic();
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaterialPress = async (materialName: string) => {
    setIsLoadingNested(true);
    setIsNestedModalVisible(true);
    setNestedRecipe(null);

    try {
      const nestedRecipeData = await getCraftingRecipe(materialName, minecraftEdition, language);
      setNestedRecipe(nestedRecipeData);
    } catch (err) {
      console.error("Error loading nested recipe:", err);
      setNestedRecipe(null);
    } finally {
      setIsLoadingNested(false);
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    setSearchQuery(suggestion);
    handleSearch(suggestion);
  };

  const renderBrewingStand = (currentRecipe: BrewingRecipe) => {
    return (
      <View className="items-center mb-6">
        <Text className="text-lg font-semibold mb-3" style={{ color: theme.text }}>{t.brewingStand.brewingProcess}</Text>

        {/* Brewing Stand Visualization */}
        <View className="bg-gray-800 p-6 rounded-xl border-4 border-gray-600">
          {/* Ingredient Slot */}
          <View className="items-center mb-4">
            <View className="w-20 h-20 bg-orange-100 border-4 border-orange-400 rounded-lg items-center justify-center">
              <Ionicons name="flask" size={32} color="#F97316" />
              <Text className="text-xs text-center text-orange-700 mt-1 font-semibold" numberOfLines={2}>
                {currentRecipe.ingredient}
              </Text>
            </View>
            <View className="w-1 h-8 bg-orange-400 mt-2" />
          </View>

          {/* Base Potion Slots */}
          <View className="flex-row justify-center space-x-4">
            {[1, 2, 3].map((slot) => (
              <View key={slot} className="items-center">
                <View className="w-16 h-20 bg-blue-100 border-4 border-blue-400 rounded-lg items-center justify-center">
                  <Ionicons name="water" size={24} color="#3B82F6" />
                  <Text className="text-[10px] text-center text-blue-700 mt-1 font-semibold" numberOfLines={2}>
                    {currentRecipe.basePotion}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Fuel Slot */}
          <View className="items-center mt-4">
            <Ionicons name="flame" size={20} color="#EF4444" />
            <Text className="text-xs text-white mt-1">{t.brewingStand.blazePowder}</Text>
          </View>
        </View>

        <View className="flex-row items-center mt-4">
          <Ionicons name="arrow-down" size={32} color="#7CB342" />
        </View>
        <View className="bg-purple-600 rounded-xl px-6 py-3 mt-2">
          <Text className="text-white font-bold text-lg text-center">{currentRecipe.name}</Text>
        </View>
      </View>
    );
  };

  const renderCraftingGrid = (currentRecipe: CraftingRecipe, isMini = false) => {
    if (!currentRecipe || !currentRecipe.pattern) {
      return null;
    }

    const cellSize = isMini ? "w-12 h-12" : "w-16 h-16";
    const textSize = isMini ? "text-[10px]" : "text-xs";

    return (
      <View className="items-center mb-6">
        {!isMini && <Text className="text-lg font-semibold mb-3" style={{ color: theme.text }}>{t.craftingTable.craftingPattern}</Text>}
        <View className="p-4 rounded-xl border-4" style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}>
          {currentRecipe.pattern.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row">
              {row.map((cell, cellIndex) => (
                <View
                  key={`${rowIndex}-${cellIndex}`}
                  className={`${cellSize} border-2 items-center justify-center m-1`}
                  style={{ backgroundColor: theme.card, borderColor: theme.border }}
                >
                  {cell && cell !== "null" && (
                    <Text className={`${textSize} text-center`} numberOfLines={2} style={{ color: theme.textSecondary }}>
                      {cell}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>
        <View className="flex-row items-center mt-4">
          <Ionicons name="arrow-down" size={isMini ? 24 : 32} color="#7CB342" />
        </View>
        <View className="bg-[#7CB342] rounded-xl px-6 py-3 mt-2">
          <Text className={`text-white font-bold ${isMini ? "text-base" : "text-lg"}`}>{currentRecipe.name}</Text>
        </View>
      </View>
    );
  };

  const renderNestedRecipeModal = () => {
    return (
      <Modal visible={isNestedModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsNestedModalVisible(false)}>
        <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
          {/* Modal Header */}
          <View className="flex-row items-center justify-between px-4 py-3 bg-purple-600 border-b-4 border-purple-800">
            <Text className="text-xl font-bold text-white flex-1">{t.craftingTable.recipeDetails}</Text>
            <Pressable onPress={() => setIsNestedModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
            {isLoadingNested ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color="#9333EA" />
                <Text className="mt-4" style={{ color: theme.textSecondary }}>{t.common.loading}</Text>
              </View>
            ) : nestedRecipe ? (
              <View className="rounded-xl border-2 p-6 mb-6" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                <Text className="text-2xl font-bold mb-4 text-center" style={{ color: theme.text }}>{nestedRecipe.name}</Text>

                {renderCraftingGrid(nestedRecipe, true)}

                {/* Materials */}
                {nestedRecipe.materials.length > 0 && (
                  <View className="mb-4">
                    <Text className="text-lg font-semibold mb-3" style={{ color: theme.text }}>{t.craftingTable.materialsNeeded}</Text>
                    <View className="rounded-lg p-4" style={{ backgroundColor: theme.backgroundSecondary }}>
                      {nestedRecipe.materials.map((material, index) => (
                        <Pressable
                          key={material.id}
                          onPress={() => handleMaterialPress(material.name)}
                          className="flex-row items-center justify-between py-2"
                          style={index < nestedRecipe.materials.length - 1 ? { borderBottomWidth: 1, borderBottomColor: theme.border } : undefined}
                        >
                          <View className="flex-row items-center flex-1">
                            <Ionicons name="search" size={16} color="#9333EA" />
                            <Text className="text-base ml-2" style={{ color: theme.text }}>{material.name}</Text>
                          </View>
                          <View className="bg-purple-600 rounded-full px-3 py-1">
                            <Text className="text-white font-semibold">{material.quantity}</Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                    <Text className="text-xs mt-2 text-center" style={{ color: theme.textMuted }}>{t.craftingTable.tapToViewRecipe}</Text>
                  </View>
                )}

                {/* Description */}
                <View className="border-l-4 border-blue-400 p-4 rounded" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE" }}>
                  <Text className="leading-6" style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }}>{nestedRecipe.description}</Text>
                </View>

                {/* Where to Find */}
                {nestedRecipe.whereToFind && (
                  <View className="border-l-4 border-green-400 p-4 rounded mt-4" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7" }}>
                    <View className="flex-row items-start">
                      <Ionicons name="location" size={18} color="#7CB342" />
                      <View className="ml-2 flex-1">
                        <Text className="text-sm font-semibold mb-1" style={{ color: isDarkMode ? "#BBF7D0" : "#14532D" }}>{t.craftingTable.whereToFind}</Text>
                        <Text className="text-sm leading-5" style={{ color: isDarkMode ? "#86EFAC" : "#166534" }}>{nestedRecipe.whereToFind}</Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            ) : (
              <View className="border-2 rounded-lg p-4" style={{ backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2", borderColor: isDarkMode ? "#991B1B" : "#FCA5A5" }}>
                <Text className="text-center" style={{ color: isDarkMode ? "#FCA5A5" : "#991B1B" }}>{t.common.error}</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
          {/* Header */}
          <View className="flex-row items-center px-4 py-3 bg-purple-600 border-b-4 border-purple-800">
            <Pressable onPress={() => navigation.goBack()} className="p-2 mr-2">
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
            <Ionicons name="flask" size={28} color="white" />
            <Text className="text-2xl font-bold text-white ml-3">{t.brewingStand.title}</Text>
          </View>

          <ScrollView className="flex-1 px-6 pt-6" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Search Section */}
            <Text className="text-xl font-semibold mb-3" style={{ color: theme.text }}>{t.brewingStand.whatToBrew}</Text>

            <View className="rounded-xl p-4 mb-4 border-2" style={{ backgroundColor: theme.input, borderColor: theme.inputBorder }}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t.brewingStand.searchPlaceholder}
                placeholderTextColor={theme.inputPlaceholder}
                className="text-base"
                style={{ color: theme.text }}
                onSubmitEditing={() => handleSearch()}
                editable={!isLoading}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Pressable
              onPress={() => handleSearch()}
              disabled={isLoading || !searchQuery.trim()}
              className={`py-4 rounded-xl mb-6 ${isLoading || !searchQuery.trim() ? "bg-gray-400" : "bg-purple-600"}`}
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
                <Text className="text-center text-white font-bold text-lg">{t.brewingStand.getRecipe}</Text>
              )}
            </Pressable>

            {/* Error Message */}
            {error && (
              <View className="border-2 rounded-lg p-3 mb-4" style={{ backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2", borderColor: isDarkMode ? "#991B1B" : "#FCA5A5" }}>
                <Text className="text-center" style={{ color: isDarkMode ? "#FCA5A5" : "#991B1B" }}>{error}</Text>
              </View>
            )}

            {/* Suggestions */}
            {recipe?.suggestions && recipe.suggestions.length > 0 && (
              <View className="mb-6">
                <View className="border-2 rounded-xl p-4 mb-3" style={{ backgroundColor: isDarkMode ? "#713F12" : "#FEFCE8", borderColor: isDarkMode ? "#854D0E" : "#FEF08A" }}>
                  <View className="flex-row items-start mb-2">
                    <Ionicons name="bulb-outline" size={20} color="#F59E0B" />
                    <Text className="font-semibold ml-2" style={{ color: isDarkMode ? "#FDE047" : "#713F12" }}>{t.brewingStand.similarPotions}</Text>
                  </View>
                </View>
                <View className="flex-row flex-wrap">
                  {recipe.suggestions.map((suggestion, index) => (
                    <Pressable
                      key={index}
                      onPress={() => handleSuggestionPress(suggestion)}
                      className="bg-purple-600 rounded-full px-4 py-2 mr-2 mb-2"
                      style={{
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.2,
                        shadowRadius: 2,
                        elevation: 2,
                      }}
                    >
                      <Text className="text-white font-semibold">{suggestion}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* Recipe Display */}
            {recipe && (
              <View className="rounded-xl border-2 p-6 mb-6" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                <Text className="text-2xl font-bold mb-4 text-center" style={{ color: theme.text }}>{recipe.name}</Text>

                {renderBrewingStand(recipe)}

                {/* Effects */}
                {recipe.effects && (
                  <View className="mb-4 border-2 rounded-lg p-4" style={{ backgroundColor: isDarkMode ? "#581C87" : "#F3E8FF", borderColor: isDarkMode ? "#6B21A8" : "#E9D5FF" }}>
                    <View className="flex-row items-start">
                      <Ionicons name="sparkles" size={18} color="#9333EA" />
                      <View className="ml-2 flex-1">
                        <Text className="text-sm font-semibold mb-1" style={{ color: isDarkMode ? "#E9D5FF" : "#581C87" }}>{t.brewingStand.effects}</Text>
                        <Text className="text-sm leading-5" style={{ color: isDarkMode ? "#D8B4FE" : "#6B21A8" }}>{recipe.effects}</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Materials */}
                {recipe.materials.length > 0 && (
                  <View className="mb-4">
                    <Text className="text-lg font-semibold mb-3" style={{ color: theme.text }}>{t.brewingStand.materialsNeeded}</Text>
                    <View className="rounded-lg p-4" style={{ backgroundColor: theme.backgroundSecondary }}>
                      {recipe.materials.map((material, index) => (
                        <Pressable
                          key={material.id}
                          onPress={() => handleMaterialPress(material.name)}
                          className="flex-row items-center justify-between py-2"
                          style={index < recipe.materials.length - 1 ? { borderBottomWidth: 1, borderBottomColor: theme.border } : undefined}
                        >
                          <View className="flex-row items-center flex-1">
                            <Ionicons name="search" size={16} color="#9333EA" />
                            <Text className="text-base ml-2" style={{ color: theme.text }}>{material.name}</Text>
                          </View>
                          <View className="bg-purple-600 rounded-full px-3 py-1">
                            <Text className="text-white font-semibold">{material.quantity}</Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                    <Text className="text-xs mt-2 text-center" style={{ color: theme.textMuted }}>{t.craftingTable.tapToViewRecipe}</Text>
                  </View>
                )}

                {/* Description */}
                <View className="border-l-4 border-blue-400 p-4 rounded" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE" }}>
                  <Text className="leading-6" style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }}>{recipe.description}</Text>
                </View>

                {/* Where to Find */}
                {recipe.whereToFind && (
                  <View className="border-l-4 border-green-400 p-4 rounded mt-4" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7" }}>
                    <View className="flex-row items-start">
                      <Ionicons name="location" size={18} color="#7CB342" />
                      <View className="ml-2 flex-1">
                        <Text className="text-sm font-semibold mb-1" style={{ color: isDarkMode ? "#BBF7D0" : "#14532D" }}>{t.craftingTable.whereToFind}</Text>
                        <Text className="text-sm leading-5" style={{ color: isDarkMode ? "#86EFAC" : "#166534" }}>{recipe.whereToFind}</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Brewing Time */}
                {recipe.brewingTime && (
                  <View className="border-l-4 border-orange-400 p-4 rounded mt-4" style={{ backgroundColor: isDarkMode ? "#7C2D12" : "#FFEDD5" }}>
                    <View className="flex-row items-start">
                      <Ionicons name="time-outline" size={18} color="#F97316" />
                      <View className="ml-2 flex-1">
                        <Text className="text-sm font-semibold mb-1" style={{ color: isDarkMode ? "#FED7AA" : "#7C2D12" }}>{t.brewingStand.brewingTime}</Text>
                        <Text className="text-sm leading-5" style={{ color: isDarkMode ? "#FDBA74" : "#9A3412" }}>{recipe.brewingTime}</Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* Info Box */}
            {!recipe && !isLoading && !error && (
              <View className="border-2 rounded-xl p-4 mt-4" style={{ backgroundColor: isDarkMode ? "#713F12" : "#FEFCE8", borderColor: isDarkMode ? "#854D0E" : "#FEF08A" }}>
                <View className="flex-row items-start">
                  <Ionicons name="information-circle" size={24} color="#F59E0B" />
                  <Text className="ml-3 flex-1 leading-6" style={{ color: isDarkMode ? "#FDE047" : "#713F12" }}>
                    {t.brewingStand.infoMessage} {minecraftEdition === "java" ? t.craftingTable.javaEdition : t.craftingTable.bedrockEdition} {t.craftingTable.edition}.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Nested Recipe Modal */}
      {renderNestedRecipeModal()}
    </View>
  );
}
