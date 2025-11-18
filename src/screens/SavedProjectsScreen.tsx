import React from "react";
import { View, Text, ScrollView, Pressable, Share } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useProjectsStore } from "../state/projectsStore";
import { useUserStore } from "../state/userStore";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SavedProjectsScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const savedProjects = useProjectsStore((s) => s.savedProjects);
  const removeSavedProject = useProjectsStore((s) => s.removeSavedProject);
  const isDarkMode = useUserStore((s) => s.isDarkMode);

  const theme = getThemeColors(isDarkMode);

  const handleProjectPress = (projectId: string) => {
    const project = savedProjects.find((p) => p.id === projectId);
    if (project) {
      navigation.navigate("ProjectDetail", { project });
    }
  };

  const handleRemove = (projectId: string) => {
    removeSavedProject(projectId);
  };

  const handleShare = async (projectId: string) => {
    const project = savedProjects.find((p) => p.id === projectId);
    if (!project) return;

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

  const difficultyColors: Record<string, string> = {
    easy: "#4CAF50",
    medium: "#FF9800",
    hard: "#F44336",
  };

  return (
    <View style={{ backgroundColor: theme.background }} className="flex-1">
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
          <Pressable onPress={() => navigation.goBack()} className="p-2 mr-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Ionicons name="bookmark" size={28} color="white" />
          <Text className="text-2xl font-bold text-white ml-3">{t.savedProjects.title}</Text>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {savedProjects.length === 0 ? (
            <View className="flex-1 items-center justify-center px-6 py-20">
              <Ionicons name="bookmark-outline" size={80} color={theme.border} />
              <Text style={{ color: theme.textSecondary }} className="text-xl font-semibold mt-6 mb-2">{t.savedProjects.noProjects}</Text>
              <Text style={{ color: theme.textSecondary }} className="text-base text-center">
                {t.savedProjects.noProjectsDescription}
              </Text>
              <Pressable
                onPress={() => navigation.navigate("Home")}
                className="bg-[#7CB342] rounded-xl px-6 py-3 mt-8"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 3,
                  elevation: 4,
                }}
              >
                <Text className="text-white font-semibold text-lg">{t.savedProjects.startBuilding}</Text>
              </Pressable>
            </View>
          ) : (
            <View className="px-4 py-6">
              <Text style={{ color: theme.textSecondary }} className="text-sm mb-4">
                {savedProjects.length} {savedProjects.length === 1 ? t.savedProjects.projectSaved : t.savedProjects.projectsSaved}
              </Text>

              {savedProjects.map((project) => (
                <Pressable
                  key={project.id}
                  onPress={() => handleProjectPress(project.id)}
                  style={{
                    backgroundColor: theme.card,
                    borderColor: theme.cardBorder,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    elevation: 3,
                  }}
                  className="rounded-xl border-2 mb-4 overflow-hidden"
                >
                  <View className="p-4">
                    <View className="flex-row items-start justify-between mb-2">
                      <Text style={{ color: theme.text }} className="text-xl font-bold flex-1 mr-2">{project.name}</Text>
                      <View className="flex-row">
                        <Pressable
                          onPress={() => handleShare(project.id)}
                          className="p-2"
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                          <Ionicons name="share-outline" size={20} color={theme.textSecondary} />
                        </Pressable>
                        <Pressable
                          onPress={() => handleRemove(project.id)}
                          className="p-2"
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                          <Ionicons name="trash-outline" size={20} color="#EF4444" />
                        </Pressable>
                      </View>
                    </View>

                    <View className="flex-row items-center mb-3">
                      <View className="px-3 py-1 rounded-full mr-2" style={{ backgroundColor: difficultyColors[project.difficulty] }}>
                        <Text className="text-xs font-semibold text-white uppercase">{project.difficulty}</Text>
                      </View>
                      <View style={{ backgroundColor: theme.backgroundSecondary }} className="px-3 py-1 rounded-full mr-2">
                        <Text style={{ color: theme.textSecondary }} className="text-xs capitalize">{project.category}</Text>
                      </View>
                      {project.estimatedTime && (
                        <View style={{ backgroundColor: theme.backgroundTertiary }} className="flex-row items-center px-2 py-1 rounded-full">
                          <Ionicons name="time-outline" size={12} color={theme.textSecondary} />
                          <Text style={{ color: theme.textSecondary }} className="text-xs ml-1">{project.estimatedTime}</Text>
                        </View>
                      )}
                    </View>

                    <Text style={{ color: theme.textSecondary }} className="text-sm mb-3" numberOfLines={2}>
                      {project.description}
                    </Text>

                    <View style={{ borderTopColor: theme.border }} className="flex-row items-center justify-between pt-3 border-t">
                      <View className="flex-row items-center">
                        <Ionicons name="cube-outline" size={16} color="#7CB342" />
                        <Text style={{ color: theme.textSecondary }} className="text-sm ml-1">
                          {project.materials.length} {t.savedProjects.materials}
                        </Text>
                      </View>
                      <View className="flex-row items-center">
                        <Ionicons name="list-outline" size={16} color="#7CB342" />
                        <Text style={{ color: theme.textSecondary }} className="text-sm ml-1">
                          {project.steps.length} {t.savedProjects.steps}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
