import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Share, Modal, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useProjectsStore } from "../state/projectsStore";
import { useAppStore } from "../state/appStore";
import { useLanguageStore } from "../state/languageStore";
import { getCraftingRecipe } from "../api/minecraft-service";
import { Project, CraftingRecipe } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ProjectDetailRouteProp = RouteProp<RootStackParamList, "ProjectDetail">;

export default function ProjectDetailScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ProjectDetailRouteProp>();
  const { project } = route.params;

  const savedProjects = useProjectsStore((s) => s.savedProjects);
  const addSavedProject = useProjectsStore((s) => s.addSavedProject);
  const removeSavedProject = useProjectsStore((s) => s.removeSavedProject);
  const minecraftEdition = useAppStore((s) => s.minecraftEdition);
  const language = useLanguageStore((s) => s.language);

  const isSaved = savedProjects.some((p) => p.id === project.id);
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set([project.steps[0]?.id]));
  const [nestedRecipe, setNestedRecipe] = useState<CraftingRecipe | null>(null);
  const [isNestedModalVisible, setIsNestedModalVisible] = useState(false);
  const [isLoadingNested, setIsLoadingNested] = useState(false);

  const toggleSave = () => {
    if (isSaved) {
      removeSavedProject(project.id);
    } else {
      addSavedProject(project);
    }
  };

  const toggleStep = (stepId: string) => {
    setExpandedSteps((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stepId)) {
        newSet.delete(stepId);
      } else {
        newSet.add(stepId);
      }
      return newSet;
    });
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

  const handleShare = async () => {
    try {
      const materialsText = project.materials.map((m) => `${m.quantity}x ${m.name}`).join("\n");
      const stepsText = project.steps.map((s) => `${s.stepNumber}. ${s.title}\n   ${s.description}`).join("\n\n");

      const shareMessage = `${project.name}\n\nMaterials needed:\n${materialsText}\n\nSteps:\n${stepsText}\n\nBuilt with Craft Companion`;

      await Share.share({
        message: shareMessage,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const renderCraftingGrid = (currentRecipe: CraftingRecipe, isMini = false) => {
    if (!currentRecipe || !currentRecipe.pattern) {
      return null;
    }

    const cellSize = isMini ? "w-12 h-12" : "w-16 h-16";
    const textSize = isMini ? "text-[10px]" : "text-xs";

    return (
      <View className="items-center mb-6">
        {!isMini && <Text className="text-lg font-semibold text-gray-800 mb-3">{t.craftingTable.craftingPattern}</Text>}
        <View className="bg-gray-200 p-4 rounded-xl border-4 border-gray-300">
          {currentRecipe.pattern.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row">
              {row.map((cell, cellIndex) => (
                <View
                  key={`${rowIndex}-${cellIndex}`}
                  className={`${cellSize} border-2 border-gray-400 bg-white items-center justify-center m-1`}
                >
                  {cell && cell !== "null" && (
                    <Text className={`${textSize} text-center text-gray-700`} numberOfLines={2}>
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
        <SafeAreaView className="flex-1 bg-white">
          {/* Modal Header */}
          <View className="flex-row items-center justify-between px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
            <Text className="text-xl font-bold text-white flex-1">{t.craftingTable.recipeDetails}</Text>
            <Pressable onPress={() => setIsNestedModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
            {isLoadingNested ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color="#7CB342" />
                <Text className="text-gray-600 mt-4">{t.common.loading}</Text>
              </View>
            ) : nestedRecipe ? (
              <View className="bg-white rounded-xl border-2 border-gray-200 p-6 mb-6">
                <Text className="text-2xl font-bold text-gray-800 mb-4 text-center">{nestedRecipe.name}</Text>

                {renderCraftingGrid(nestedRecipe, true)}

                {/* Materials */}
                {nestedRecipe.materials.length > 0 && (
                  <View className="mb-4">
                    <Text className="text-lg font-semibold text-gray-800 mb-3">{t.craftingTable.materialsNeeded}</Text>
                    <View className="bg-gray-50 rounded-lg p-4">
                      {nestedRecipe.materials.map((material, index) => (
                        <Pressable
                          key={material.id}
                          onPress={() => handleMaterialPress(material.name)}
                          className={`flex-row items-center justify-between py-2 ${index < nestedRecipe.materials.length - 1 ? "border-b border-gray-200" : ""}`}
                        >
                          <View className="flex-row items-center flex-1">
                            <Ionicons name="search" size={16} color="#7CB342" />
                            <Text className="text-base text-gray-800 ml-2">{material.name}</Text>
                          </View>
                          <View className="bg-[#7CB342] rounded-full px-3 py-1">
                            <Text className="text-white font-semibold">{material.quantity}</Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                    <Text className="text-xs text-gray-500 mt-2 text-center">{t.craftingTable.tapToViewRecipe}</Text>
                  </View>
                )}

                {/* Description */}
                <View className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                  <Text className="text-gray-700 leading-6">{nestedRecipe.description}</Text>
                </View>

                {/* Where to Find */}
                {nestedRecipe.whereToFind && (
                  <View className="bg-green-50 border-l-4 border-green-400 p-4 rounded mt-4">
                    <View className="flex-row items-start">
                      <Ionicons name="location" size={18} color="#7CB342" />
                      <View className="ml-2 flex-1">
                        <Text className="text-sm font-semibold text-gray-800 mb-1">{t.craftingTable.whereToFind}</Text>
                        <Text className="text-sm text-gray-700 leading-5">{nestedRecipe.whereToFind}</Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            ) : (
              <View className="bg-red-100 border-2 border-red-300 rounded-lg p-4">
                <Text className="text-red-700 text-center">{t.common.error}</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  const difficultyColors: Record<string, string> = {
    easy: "#4CAF50",
    medium: "#FF9800",
    hard: "#F44336",
  };

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#000" />
          </Pressable>
          <View className="flex-row">
            <Pressable onPress={handleShare} className="p-2 mr-2">
              <Ionicons name="share-outline" size={24} color="#000" />
            </Pressable>
            <Pressable onPress={toggleSave} className="p-2">
              <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={24} color={isSaved ? "#FF9800" : "#000"} />
            </Pressable>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Project Header */}
          <View className="px-6 pt-6 pb-4 bg-[#7CB342]">
            <Text className="text-3xl font-bold text-white mb-2">{project.name}</Text>
            <View className="flex-row items-center mb-3">
              <View className="px-3 py-1 rounded-full mr-2" style={{ backgroundColor: difficultyColors[project.difficulty] }}>
                <Text className="text-xs font-semibold text-white uppercase">{project.difficulty}</Text>
              </View>
              {project.estimatedTime && (
                <View className="flex-row items-center bg-white/20 px-3 py-1 rounded-full">
                  <Ionicons name="time-outline" size={14} color="white" />
                  <Text className="text-xs text-white ml-1">{project.estimatedTime}</Text>
                </View>
              )}
            </View>
            <Text className="text-white text-base leading-6">{project.description}</Text>
            {project.efficiency && (
              <View className="mt-3 bg-white/20 rounded-lg p-3">
                <Text className="text-white text-sm">
                  <Text className="font-semibold">{t.projectDetail.efficiency}: </Text>
                  {project.efficiency}
                </Text>
              </View>
            )}
          </View>

          {/* Materials Section */}
          <View className="px-6 py-6 bg-gray-50 border-b-4 border-[#8B4513]">
            <Text className="text-2xl font-bold text-gray-800 mb-4">{t.projectDetail.materialsNeeded}</Text>
            <View className="bg-white rounded-xl p-4 border-2 border-gray-200">
              {project.materials.map((material, index) => (
                <Pressable
                  key={material.id}
                  onPress={() => handleMaterialPress(material.name)}
                  className={`flex-row items-center justify-between py-3 ${index < project.materials.length - 1 ? "border-b border-gray-200" : ""}`}
                >
                  <View className="flex-row items-center flex-1">
                    <Ionicons name="search" size={16} color="#7CB342" />
                    <Text className="text-base text-gray-800 ml-2 flex-1">{material.name}</Text>
                  </View>
                  <View className="bg-[#7CB342] rounded-full px-3 py-1">
                    <Text className="text-white font-semibold">{material.quantity}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
            <Text className="text-xs text-gray-500 mt-2 text-center">{t.craftingTable.tapToViewRecipe}</Text>
          </View>

          {/* Build Steps */}
          <View className="px-6 py-6">
            <Text className="text-2xl font-bold text-gray-800 mb-4">{t.projectDetail.buildSteps}</Text>
            {project.steps.map((step) => {
              const isExpanded = expandedSteps.has(step.id);
              return (
                <View key={step.id} className="mb-4">
                  <Pressable
                    onPress={() => toggleStep(step.id)}
                    className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: 2,
                    }}
                  >
                    <View className="flex-row items-center justify-between p-4 bg-[#8B4513]">
                      <View className="flex-row items-center flex-1">
                        <View className="w-8 h-8 rounded-full bg-white items-center justify-center mr-3">
                          <Text className="font-bold text-[#8B4513]">{step.stepNumber}</Text>
                        </View>
                        <Text className="text-lg font-semibold text-white flex-1">{step.title}</Text>
                      </View>
                      <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={24} color="white" />
                    </View>
                    {isExpanded && (
                      <View className="p-4">
                        <Text className="text-base text-gray-700 leading-6 mb-3">{step.description}</Text>
                        {step.tip && (
                          <View className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded">
                            <View className="flex-row items-start">
                              <Ionicons name="bulb-outline" size={18} color="#F59E0B" />
                              <Text className="text-sm text-gray-700 ml-2 flex-1">
                                <Text className="font-semibold">{t.projectDetail.tip}: </Text>
                                {step.tip}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>

          {/* Bottom Padding */}
          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>

      {/* Nested Recipe Modal */}
      {renderNestedRecipeModal()}
    </View>
  );
}
