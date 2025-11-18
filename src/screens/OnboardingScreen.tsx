import React from "react";
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../state/appStore";
import { useUserStore } from "../state/userStore";
import { MinecraftEdition } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function OnboardingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const t = useTranslation();
  const setMinecraftEdition = useAppStore((s) => s.setMinecraftEdition);
  const setHasCompletedOnboarding = useAppStore((s) => s.setHasCompletedOnboarding);
  const isDarkMode = useUserStore((s) => s.isDarkMode);

  const theme = getThemeColors(isDarkMode);

  const handleEditionSelect = (edition: MinecraftEdition) => {
    setMinecraftEdition(edition);
    setHasCompletedOnboarding(true);
    navigation.replace("Home");
  };

  return (
    <View className="flex-1 bg-[#7CB342]">
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <View className="flex-1 items-center justify-center px-6">
          {/* Title Section */}
          <View className="items-center mb-12">
            <Text className="text-5xl font-bold text-white mb-3" style={{ textShadowColor: "rgba(0, 0, 0, 0.5)", textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 }}>
              CRAFT
            </Text>
            <Text className="text-5xl font-bold text-white" style={{ textShadowColor: "rgba(0, 0, 0, 0.5)", textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 }}>
              COMPANION
            </Text>
            <View className="w-32 h-1 bg-white mt-4 rounded-full" />
          </View>

          {/* Description */}
          <Text className="text-lg text-white text-center mb-16 px-4 leading-6">
            {t.onboarding.subtitle}
          </Text>

          {/* Edition Selection */}
          <View className="w-full max-w-md">
            <Text className="text-xl font-semibold text-white text-center mb-6">
              {t.onboarding.whichEdition}
            </Text>

            <Pressable
              onPress={() => handleEditionSelect("java")}
              className="bg-[#8B4513] rounded-lg p-6 mb-4 border-4 border-[#654321] active:opacity-80"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 8,
              }}
            >
              <Text className="text-2xl font-bold text-white text-center mb-2">
                {t.onboarding.javaEdition}
              </Text>
              <Text className="text-sm text-gray-200 text-center">
                {t.onboarding.javaDescription}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleEditionSelect("bedrock")}
              className="bg-[#2196F3] rounded-lg p-6 border-4 border-[#1976D2] active:opacity-80"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 8,
              }}
            >
              <Text className="text-2xl font-bold text-white text-center mb-2">
                {t.onboarding.bedrockEdition}
              </Text>
              <Text className="text-sm text-gray-200 text-center">
                {t.onboarding.bedrockDescription}
              </Text>
            </Pressable>
          </View>

          {/* Footer Note */}
          <Text className="text-sm text-white/80 text-center mt-12 px-8">
            {t.onboarding.footerNote}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
