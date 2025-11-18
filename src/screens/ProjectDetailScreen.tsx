import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Share, Modal, ActivityIndicator, TextInput, Alert, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useProjectsStore } from "../state/projectsStore";
import { useAppStore } from "../state/appStore";
import { useLanguageStore } from "../state/languageStore";
import { useProgressStore } from "../state/progressStore";
import { useUserStore } from "../state/userStore";
import { useCommunityStore } from "../state/communityStore";
import { getCraftingRecipe, modifyProject, generateProjectImage } from "../api/minecraft-service";
import { Project, CraftingRecipe, CommunityTip } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { triggerSuccessHaptic, triggerErrorHaptic } from "../utils/haptics";
import { getMinecraftItemImageSmart } from "../utils/minecraft-images";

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

  const toggleStepProgress = useProgressStore((s) => s.toggleStep);
  const toggleMaterial = useProgressStore((s) => s.toggleMaterial);
  const initializeProgress = useProgressStore((s) => s.initializeProgress);
  const buildProgress = useProgressStore((s) => s.buildProgress.find((p) => p.projectId === project.id));

  const username = useUserStore((s) => s.username);
  const registerUsername = useUserStore((s) => s.registerUsername);
  const isUsernameTaken = useUserStore((s) => s.isUsernameTaken);
  const isDarkMode = useUserStore((s) => s.isDarkMode);

  const allTips = useCommunityStore((s) => s.tips);
  const addTip = useCommunityStore((s) => s.addTip);
  const deleteTip = useCommunityStore((s) => s.deleteTip);

  const tips = React.useMemo(() => allTips.filter((t) => t.projectId === project.id), [allTips, project.id]);

  const isSaved = savedProjects.some((p) => p.id === project.id);
  const theme = getThemeColors(isDarkMode);


  const [isUsernameModalVisible, setIsUsernameModalVisible] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [isTipModalVisible, setIsTipModalVisible] = useState(false);
  const [newTipText, setNewTipText] = useState("");
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set([project.steps[0]?.id]));
  const [nestedRecipe, setNestedRecipe] = useState<CraftingRecipe | null>(null);
  const [isNestedModalVisible, setIsNestedModalVisible] = useState(false);
  const [isLoadingNested, setIsLoadingNested] = useState(false);
  const [isMaterialCalculatorVisible, setIsMaterialCalculatorVisible] = useState(false);
  const [calculatorMaterialName, setCalculatorMaterialName] = useState("");
  const [calculatorQuantity, setCalculatorQuantity] = useState(1);
  const [calculatedMaterials, setCalculatedMaterials] = useState<Array<{ name: string; quantity: number }>>([]);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isModifyModalVisible, setIsModifyModalVisible] = useState(false);
  const [modifyPrompt, setModifyPrompt] = useState("");
  const [isModifying, setIsModifying] = useState(false);
  const [projectImageUrl, setProjectImageUrl] = useState<string | undefined>(project.imageUrl);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [isImageModalVisible, setIsImageModalVisible] = useState(false);

  React.useEffect(() => {
    initializeProgress(project.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  // Load project image asynchronously if not already present
  React.useEffect(() => {
    const loadProjectImage = async () => {
      if (!projectImageUrl && !isLoadingImage && !imageLoadError) {
        setIsLoadingImage(true);
        setImageLoadError(false);
        try {
          const imageUrl = await generateProjectImage(project.name, project.category);
          if (imageUrl) {
            setProjectImageUrl(imageUrl);
          } else {
            setImageLoadError(true);
          }
        } catch (error) {
          console.error("Error loading project image:", error);
          setImageLoadError(true);
        } finally {
          setIsLoadingImage(false);
        }
      }
    };

    loadProjectImage();
  }, [project.name, project.category, projectImageUrl, isLoadingImage, imageLoadError]);

  const toggleSave = () => {
    if (isSaved) {
      removeSavedProject(project.id);
    } else {
      addSavedProject(project);
    }
  };

  const toggleStepExpanded = (stepId: string) => {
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
      await triggerSuccessHaptic();
    } catch (err) {
      console.error("Error loading nested recipe:", err);
      setNestedRecipe(null);
      await triggerErrorHaptic();
    } finally {
      setIsLoadingNested(false);
    }
  };

  const handleMaterialCalculator = async (materialName: string, quantity: number) => {
    setCalculatorMaterialName(materialName);
    setCalculatorQuantity(quantity);
    setIsMaterialCalculatorVisible(true);
    setIsCalculating(true);
    setCalculatedMaterials([]);

    try {
      // Get the recipe for this material
      const recipe = await getCraftingRecipe(materialName, minecraftEdition, language);

      if (!recipe.materials || recipe.materials.length === 0) {
        // This is a base material (cannot be crafted)
        setCalculatedMaterials([{ name: materialName, quantity }]);
      } else {
        // Calculate how many times we need to craft this recipe
        const craftingIterations = Math.ceil(quantity / (recipe.outputQuantity || 1));

        // Calculate the total materials needed
        const materialsMap: Record<string, number> = {};
        for (const material of recipe.materials) {
          const neededQuantity = material.quantity * craftingIterations;
          materialsMap[material.name] = (materialsMap[material.name] || 0) + neededQuantity;
        }

        const materialsArray = Object.entries(materialsMap)
          .map(([name, qty]) => ({ name, quantity: qty }))
          .sort((a, b) => b.quantity - a.quantity);

        setCalculatedMaterials(materialsArray);
      }
      await triggerSuccessHaptic();
    } catch (err) {
      console.error("Error calculating materials:", err);
      setCalculatedMaterials([]);
      await triggerErrorHaptic();
    } finally {
      setIsCalculating(false);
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

  const handleModifyProject = async () => {
    if (!modifyPrompt.trim()) return;

    setIsModifying(true);
    try {
      const modifiedProject = await modifyProject(project, modifyPrompt.trim(), language);
      await triggerSuccessHaptic();
      setIsModifyModalVisible(false);
      setModifyPrompt("");

      // Navigate to the modified project
      navigation.replace("ProjectDetail", { project: modifiedProject });
    } catch (error) {
      console.error("Error modifying project:", error);
      await triggerErrorHaptic();
      alert(t.projectDetail.modifyError);
    } finally {
      setIsModifying(false);
    }
  };

  const handleAddTipPress = () => {
    if (!username) {
      setIsUsernameModalVisible(true);
    } else {
      setIsTipModalVisible(true);
    }
  };

  const handleUsernameSubmit = () => {
    if (!usernameInput.trim()) {
      setUsernameError(t.communityTips.usernameEmpty);
      return;
    }

    if (isUsernameTaken(usernameInput.trim())) {
      setUsernameError(t.communityTips.usernameTaken);
      return;
    }

    const success = registerUsername(usernameInput.trim());
    if (success) {
      setUsernameError("");
      setUsernameInput("");
      setIsUsernameModalVisible(false);
      setIsTipModalVisible(true);
    }
  };

  const handleSubmitTip = () => {
    if (!newTipText.trim() || !username) return;

    const newTip: CommunityTip = {
      id: `tip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      projectId: project.id,
      username,
      tip: newTipText.trim(),
      createdAt: Date.now(),
    };

    addTip(newTip);
    setNewTipText("");
    setIsTipModalVisible(false);
  };

  const handleDeleteTip = (tipId: string, tipUsername: string) => {
    if (tipUsername === username) {
      deleteTip(tipId);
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
        {!isMini && <Text style={{ color: theme.text }} className="text-lg font-semibold mb-3">{t.craftingTable.craftingPattern}</Text>}
        <View style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }} className="p-4 rounded-xl border-4">
          {currentRecipe.pattern.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row">
              {row.map((cell, cellIndex) => (
                <View
                  key={`${rowIndex}-${cellIndex}`}
                  style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }}
                  className={`${cellSize} border-2 items-center justify-center m-1`}
                >
                  {cell && cell !== "null" && (
                    <Text style={{ color: theme.text }} className={`${textSize} text-center`} numberOfLines={2}>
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
        <SafeAreaView style={{ backgroundColor: theme.background }} className="flex-1">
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
                <Text style={{ color: theme.textSecondary }} className="mt-4">{t.common.loading}</Text>
              </View>
            ) : nestedRecipe ? (
              <View style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }} className="rounded-xl border-2 p-6 mb-6">
                <Text style={{ color: theme.text }} className="text-2xl font-bold mb-4 text-center">{nestedRecipe.name}</Text>

                {renderCraftingGrid(nestedRecipe, true)}

                {/* Materials */}
                {nestedRecipe.materials.length > 0 && (
                  <View className="mb-4">
                    <Text style={{ color: theme.text }} className="text-lg font-semibold mb-3">{t.craftingTable.materialsNeeded}</Text>
                    <View style={{ backgroundColor: theme.backgroundSecondary }} className="rounded-lg p-4">
                      {nestedRecipe.materials.map((material, index) => (
                        <Pressable
                          key={material.id}
                          onPress={() => handleMaterialPress(material.name)}
                          style={{ borderBottomColor: theme.border }}
                          className={`flex-row items-center justify-between py-2 ${index < nestedRecipe.materials.length - 1 ? "border-b" : ""}`}
                        >
                          <View className="flex-row items-center flex-1">
                            <Ionicons name="search" size={16} color="#7CB342" />
                            <Text style={{ color: theme.text }} className="text-base ml-2">{material.name}</Text>
                          </View>
                          <View className="bg-[#7CB342] rounded-full px-3 py-1">
                            <Text className="text-white font-semibold">{material.quantity}</Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                    <Text style={{ color: theme.textMuted }} className="text-xs mt-2 text-center">{t.craftingTable.tapToViewRecipe}</Text>
                  </View>
                )}

                {/* Description */}
                <View className="border-l-4 border-blue-400 p-4 rounded" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE" }}>
                  <Text style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }} className="leading-6">{nestedRecipe.description}</Text>
                </View>

                {/* Where to Find */}
                {nestedRecipe.whereToFind && (
                  <View className="border-l-4 border-green-400 p-4 rounded mt-4" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7" }}>
                    <View className="flex-row items-start">
                      <Ionicons name="location" size={18} color="#7CB342" />
                      <View className="ml-2 flex-1">
                        <Text style={{ color: isDarkMode ? "#BBF7D0" : "#14532D" }} className="text-sm font-semibold mb-1">{t.craftingTable.whereToFind}</Text>
                        <Text style={{ color: isDarkMode ? "#86EFAC" : "#166534" }} className="text-sm leading-5">{nestedRecipe.whereToFind}</Text>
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

  const difficultyColors: Record<string, string> = {
    easy: "#4CAF50",
    medium: "#FF9800",
    hard: "#F44336",
  };

  return (
    <View style={{ backgroundColor: theme.background }} className="flex-1">
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View style={{ borderBottomColor: theme.border }} className="flex-row items-center justify-between px-4 py-3 border-b">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </Pressable>
          <View className="flex-row">
            <Pressable onPress={() => setIsModifyModalVisible(true)} className="p-2 mr-2">
              <Ionicons name="create-outline" size={24} color={theme.text} />
            </Pressable>
            <Pressable onPress={handleShare} className="p-2 mr-2">
              <Ionicons name="share-outline" size={24} color={theme.text} />
            </Pressable>
            <Pressable onPress={toggleSave} className="p-2">
              <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={24} color={isSaved ? "#FF9800" : theme.text} />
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

          {/* Project Image */}
          {(projectImageUrl || isLoadingImage) && !imageLoadError && (
            <View style={{ backgroundColor: theme.backgroundSecondary }} className="px-6 py-6">
              <Text style={{ color: theme.text }} className="text-xl font-bold mb-4">{t.projectDetail.projectPreview || "Project Preview"}</Text>
              <View style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }} className="rounded-xl overflow-hidden border-2">
                {isLoadingImage ? (
                  <View className="w-full h-64 items-center justify-center">
                    <ActivityIndicator size="large" color="#7CB342" />
                    <Text style={{ color: theme.textSecondary }} className="mt-2 text-sm">{t.projectDetail.generatingImage || "Generating image..."}</Text>
                  </View>
                ) : projectImageUrl ? (
                  <Pressable onPress={() => setIsImageModalVisible(true)}>
                    <Image
                      source={{ uri: projectImageUrl }}
                      className="w-full h-64"
                      resizeMode="cover"
                      onError={(error) => {
                        console.error("Image load error:", error.nativeEvent.error);
                        setImageLoadError(true);
                        setProjectImageUrl(undefined);
                      }}
                    />
                  </Pressable>
                ) : null}
              </View>
              {!isLoadingImage && projectImageUrl && (
                <Text style={{ color: theme.textMuted }} className="text-xs mt-2 text-center">{t.projectDetail.aiGeneratedImage || "AI-generated preview of your finished build"}</Text>
              )}
            </View>
          )}

          {/* Materials Section */}
          <View style={{ backgroundColor: theme.backgroundSecondary, borderBottomColor: "#8B4513" }} className="px-6 py-6 border-b-4">
            <Text style={{ color: theme.text }} className="text-2xl font-bold mb-4">{t.projectDetail.materialsNeeded}</Text>
            <View style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }} className="rounded-xl p-4 border-2">
              {project.materials.map((material, index) => {
                const isChecked = buildProgress?.checkedMaterials.includes(material.id) || false;
                return (
                  <View
                    key={material.id}
                    style={{ borderBottomColor: theme.border }}
                    className={`flex-row items-center justify-between py-3 ${index < project.materials.length - 1 ? "border-b" : ""}`}
                  >
                    <View className="flex-row items-center flex-1">
                      <Pressable
                        onPress={() => toggleMaterial(project.id, material.id)}
                        className="w-6 h-6 rounded border-2 items-center justify-center mr-3"
                        style={{ backgroundColor: isChecked ? "#7CB342" : theme.card, borderColor: isChecked ? "#7CB342" : theme.border }}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        {isChecked && <Ionicons name="checkmark" size={16} color="white" />}
                      </Pressable>
                      <Image
                        source={{ uri: getMinecraftItemImageSmart(material.name) }}
                        className="w-8 h-8 mr-2"
                        resizeMode="contain"
                      />
                      <Text style={{ color: isChecked ? theme.textMuted : theme.text }} className={`text-base flex-1 ${isChecked ? "line-through" : ""}`}>
                        {material.name}
                      </Text>
                    </View>
                    <View className="flex-row items-center ml-2">
                      <Pressable
                        onPress={() => handleMaterialCalculator(material.name, material.quantity)}
                        className="w-8 h-8 items-center justify-center"
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="calculator" size={20} color="#2196F3" />
                      </Pressable>
                      <Pressable
                        onPress={() => handleMaterialPress(material.name)}
                        className="w-8 h-8 items-center justify-center ml-1"
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="search" size={20} color="#7CB342" />
                      </Pressable>
                      <View className="bg-[#7CB342] rounded-full px-3 py-1 ml-2" style={{ minWidth: 40 }}>
                        <Text className="text-white font-semibold text-center">{material.quantity}</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
            <Text style={{ color: theme.textMuted }} className="text-xs mt-2 text-center">{t.craftingTable.tapToViewRecipe}</Text>
          </View>

          {/* Build Steps */}
          <View className="px-6 py-6">
            <Text style={{ color: theme.text }} className="text-2xl font-bold mb-4">{t.projectDetail.buildSteps}</Text>
            {project.steps.map((step) => {
              const isExpanded = expandedSteps.has(step.id);
              const isCompleted = buildProgress?.completedSteps.includes(step.id) || false;
              return (
                <View key={step.id} className="mb-4">
                  <Pressable
                    onPress={() => toggleStepExpanded(step.id)}
                    style={{
                      backgroundColor: theme.card,
                      borderColor: theme.cardBorder,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: 2,
                    }}
                    className="rounded-xl border-2 overflow-hidden"
                  >
                    <View className="flex-row items-center justify-between p-4" style={{ backgroundColor: isCompleted ? "#9CA3AF" : "#8B4513" }}>
                      <Pressable
                        onPress={() => toggleStepProgress(project.id, step.id)}
                        className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3"
                        style={{ backgroundColor: isCompleted ? "white" : "#8B4513", borderColor: "white" }}
                      >
                        {isCompleted && <Ionicons name="checkmark" size={16} color="#7CB342" />}
                      </Pressable>
                      <View className="flex-row items-center flex-1">
                        <View className="w-8 h-8 rounded-full bg-white items-center justify-center mr-3">
                          <Text className="font-bold text-[#8B4513]">{step.stepNumber}</Text>
                        </View>
                        <Text className={`text-lg font-semibold flex-1 ${isCompleted ? "line-through" : ""}`} style={{ color: isCompleted ? "#E5E7EB" : "white" }}>
                          {step.title}
                        </Text>
                      </View>
                      <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={24} color="white" />
                    </View>
                    {isExpanded && (
                      <View className="p-4">
                        <Text style={{ color: theme.textSecondary }} className="text-base leading-6 mb-3">{step.description}</Text>
                        {step.tip && (
                          <View className="border-l-4 border-yellow-400 p-3 rounded" style={{ backgroundColor: isDarkMode ? "#713F12" : "#FEFCE8" }}>
                            <View className="flex-row items-start">
                              <Ionicons name="bulb-outline" size={18} color="#F59E0B" />
                              <Text className="text-sm ml-2 flex-1" style={{ color: isDarkMode ? "#FDE047" : "#713F12" }}>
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

          {/* Community Tips Section */}
          <View className="px-6 py-6" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#EFF6FF" }}>
            <View className="flex-row items-center justify-between mb-4">
              <Text style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }} className="text-2xl font-bold">{t.communityTips.title}</Text>
              <Pressable onPress={handleAddTipPress} className="bg-blue-600 rounded-lg px-4 py-2">
                <View className="flex-row items-center">
                  <Ionicons name="add" size={20} color="white" />
                  <Text className="text-white font-semibold ml-1">{t.communityTips.addTip}</Text>
                </View>
              </Pressable>
            </View>

            {tips.length === 0 ? (
              <View style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }} className="rounded-xl p-6 border-2">
                <Text style={{ color: theme.textSecondary }} className="text-center">{t.communityTips.noTips}</Text>
              </View>
            ) : (
              <View>
                {tips.map((tip) => (
                  <View
                    key={tip.id}
                    style={{
                      backgroundColor: theme.card,
                      borderColor: "#BFDBFE",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: 2,
                    }}
                    className="rounded-xl p-4 mb-3 border-2"
                  >
                    <View className="flex-row items-start justify-between mb-2">
                      <View className="flex-row items-center flex-1">
                        <View className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center">
                          <Ionicons name="person" size={16} color="#2563EB" />
                        </View>
                        <Text className="text-sm font-semibold text-blue-700 ml-2">{tip.username}</Text>
                      </View>
                      {tip.username === username && (
                        <Pressable onPress={() => handleDeleteTip(tip.id, tip.username)} className="p-1">
                          <Ionicons name="trash-outline" size={18} color="#DC2626" />
                        </Pressable>
                      )}
                    </View>
                    <Text style={{ color: theme.text }} className="text-base leading-6">{tip.tip}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Bottom Padding */}
          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>

      {/* Nested Recipe Modal */}
      {renderNestedRecipeModal()}

      {/* Username Setup Modal */}
      <Modal visible={isUsernameModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsUsernameModalVisible(false)}>
        <SafeAreaView style={{ backgroundColor: theme.background }} className="flex-1">
          <View className="flex-row items-center justify-between px-4 py-3 bg-blue-600 border-b-4 border-blue-800">
            <Text className="text-xl font-bold text-white flex-1">{t.communityTips.chooseUsername}</Text>
            <Pressable onPress={() => setIsUsernameModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <View className="px-6 pt-8">
            <Text style={{ color: theme.text }} className="text-lg mb-2 font-semibold">{t.communityTips.createUsername}</Text>
            <Text style={{ color: theme.textSecondary }} className="text-sm mb-6">{t.communityTips.usernameDescription}</Text>

            <TextInput
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              className="border-2 rounded-lg px-4 py-3 text-base mb-2"
              placeholder={t.communityTips.enterUsername}
              placeholderTextColor={theme.inputPlaceholder}
              value={usernameInput}
              onChangeText={(text) => {
                setUsernameInput(text);
                setUsernameError("");
              }}
              autoFocus
            />

            {usernameError ? (
              <Text className="text-red-600 text-sm mb-4">{usernameError}</Text>
            ) : null}

            <Pressable
              onPress={handleUsernameSubmit}
              className="bg-blue-600 rounded-lg p-4 items-center"
              disabled={!usernameInput.trim()}
            >
              <Text className="text-white font-bold text-lg">{t.communityTips.setUsername}</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Add Tip Modal */}
      <Modal visible={isTipModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsTipModalVisible(false)}>
        <SafeAreaView style={{ backgroundColor: theme.background }} className="flex-1">
          <View className="flex-row items-center justify-between px-4 py-3 bg-blue-600 border-b-4 border-blue-800">
            <Text className="text-xl font-bold text-white flex-1">{t.communityTips.shareYourTip}</Text>
            <Pressable onPress={() => setIsTipModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <View className="px-6 pt-6">
            <Text style={{ color: theme.textSecondary }} className="text-sm font-semibold mb-2">{t.communityTips.yourTip}</Text>
            <TextInput
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              className="border-2 rounded-lg px-4 py-3 text-base mb-6"
              placeholder={t.communityTips.tipPlaceholder}
              placeholderTextColor={theme.inputPlaceholder}
              value={newTipText}
              onChangeText={setNewTipText}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              autoFocus
            />

            <Pressable
              onPress={handleSubmitTip}
              className="bg-blue-600 rounded-lg p-4 items-center"
              disabled={!newTipText.trim()}
            >
              <Text className="text-white font-bold text-lg">{t.communityTips.postTip}</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Material Calculator Modal */}
      <Modal visible={isMaterialCalculatorVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsMaterialCalculatorVisible(false)}>
        <SafeAreaView style={{ backgroundColor: theme.background }} className="flex-1">
          <View className="flex-row items-center justify-between px-4 py-3 bg-[#2196F3] border-b-4 border-[#1976D2]">
            <View className="flex-1">
              <Text className="text-xl font-bold text-white">{t.projectDetail.materialCalculator || "Material Calculator"}</Text>
              <Text className="text-sm text-white/80">{calculatorQuantity}x {calculatorMaterialName}</Text>
            </View>
            <Pressable onPress={() => setIsMaterialCalculatorVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
            {isCalculating ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={{ color: theme.textSecondary }} className="mt-4">{t.common.loading || "Calculating..."}</Text>
              </View>
            ) : calculatedMaterials.length > 0 ? (
              <View>
                <View style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }} className="rounded-xl p-4 mb-4 border-2">
                  <View className="flex-row items-center mb-3">
                    <Ionicons name="information-circle" size={20} color="#2196F3" />
                    <Text style={{ color: theme.text }} className="text-sm font-semibold ml-2">
                      {t.projectDetail.totalMaterialsNeeded || "Total Base Materials Needed"}
                    </Text>
                  </View>
                  <Text style={{ color: theme.textSecondary }} className="text-xs leading-5">
                    {t.projectDetail.calculatorDescription || "These are all the base materials you need to collect to craft"} {calculatorQuantity}x {calculatorMaterialName}.
                  </Text>
                </View>

                <View style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }} className="rounded-xl p-4 border-2">
                  {calculatedMaterials.map((material, index) => (
                    <View
                      key={material.name}
                      style={{ borderBottomColor: theme.border }}
                      className={`flex-row items-center justify-between py-3 ${index < calculatedMaterials.length - 1 ? "border-b" : ""}`}
                    >
                      <View className="flex-row items-center flex-1">
                        <View className="w-8 h-8 bg-[#2196F3]/10 rounded-full items-center justify-center mr-3">
                          <Ionicons name="cube" size={16} color="#2196F3" />
                        </View>
                        <Text style={{ color: theme.text }} className="text-base flex-1">{material.name}</Text>
                      </View>
                      <View className="bg-[#2196F3] rounded-full px-4 py-2">
                        <Text className="text-white font-bold text-base">{material.quantity}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View className="rounded-xl p-4 mt-4 border-l-4" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#E3F2FD", borderColor: "#2196F3" }}>
                  <View className="flex-row items-start">
                    <Ionicons name="bulb" size={18} color="#2196F3" />
                    <Text className="text-xs ml-2 flex-1 leading-5" style={{ color: isDarkMode ? "#BFDBFE" : "#1E40AF" }}>
                      {t.projectDetail.calculatorTip || "Tip: This calculator breaks down complex recipes into their base materials, so you know exactly what to collect!"}
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View className="border-2 rounded-lg p-4" style={{ backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2", borderColor: isDarkMode ? "#991B1B" : "#FCA5A5" }}>
                <Text className="text-center" style={{ color: isDarkMode ? "#FCA5A5" : "#991B1B" }}>{t.common.error || "Unable to calculate materials"}</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Modify Project Modal */}
      <Modal visible={isModifyModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsModifyModalVisible(false)}>
        <SafeAreaView style={{ backgroundColor: theme.background }} className="flex-1">
          {/* Modal Header */}
          <View className="flex-row items-center justify-between px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
            <Text className="text-xl font-bold text-white flex-1">{t.projectDetail.modifyProject}</Text>
            <Pressable onPress={() => setIsModifyModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View className="mb-6">
              <Text style={{ color: theme.text }} className="text-lg font-bold mb-2">{t.projectDetail.currentProject}: {project.name}</Text>
              <Text style={{ color: theme.textSecondary }} className="text-sm mb-4">{project.description}</Text>

              <View className="border-2 rounded-xl p-4 mb-4" style={{ backgroundColor: isDarkMode ? "#713F12" : "#FEFCE8", borderColor: isDarkMode ? "#854D0E" : "#FEF08A" }}>
                <View className="flex-row items-start">
                  <Ionicons name="information-circle" size={20} color="#F59E0B" />
                  <Text className="text-sm ml-2 flex-1 leading-6" style={{ color: isDarkMode ? "#FDE047" : "#713F12" }}>
                    {t.projectDetail.modifyInfoMessage}
                  </Text>
                </View>
              </View>

              <Text style={{ color: theme.text }} className="text-base font-semibold mb-2">{t.projectDetail.whatChanges}</Text>
              <TextInput
                value={modifyPrompt}
                onChangeText={setModifyPrompt}
                placeholder={t.projectDetail.modifyPlaceholder}
                placeholderTextColor={theme.inputPlaceholder}
                multiline
                numberOfLines={4}
                className="border-2 rounded-lg p-4 text-base"
                style={{
                  backgroundColor: theme.input,
                  borderColor: theme.inputBorder,
                  color: theme.text,
                  minHeight: 120,
                  textAlignVertical: "top",
                }}
                editable={!isModifying}
              />

              <Pressable
                onPress={handleModifyProject}
                disabled={!modifyPrompt.trim() || isModifying}
                className="mt-6 rounded-xl py-4 items-center"
                style={{
                  backgroundColor: !modifyPrompt.trim() || isModifying ? theme.border : "#7CB342",
                  opacity: !modifyPrompt.trim() || isModifying ? 0.5 : 1,
                }}
              >
                {isModifying ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color="white" />
                    <Text className="text-white font-bold text-lg ml-2">{t.projectDetail.generating}</Text>
                  </View>
                ) : (
                  <Text className="text-white font-bold text-lg">{t.projectDetail.generateModified}</Text>
                )}
              </Pressable>

              <Text style={{ color: theme.textMuted }} className="text-xs text-center mt-4 leading-5">
                {t.projectDetail.modifyDisclaimer}
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Full-Screen Image Modal */}
      <Modal visible={isImageModalVisible} animationType="fade" transparent onRequestClose={() => setIsImageModalVisible(false)}>
        <View className="flex-1 bg-black">
          <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
            <View className="flex-row items-center justify-between px-4 py-3">
              <Text className="text-xl font-bold text-white flex-1">{project.name}</Text>
              <Pressable onPress={() => setIsImageModalVisible(false)} className="p-2">
                <Ionicons name="close" size={28} color="white" />
              </Pressable>
            </View>
            <View className="flex-1 items-center justify-center">
              {projectImageUrl && (
                <Image
                  source={{ uri: projectImageUrl }}
                  className="w-full h-full"
                  resizeMode="contain"
                />
              )}
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
