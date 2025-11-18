import React, { useState } from "react";
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../state/appStore";
import { useUserStore } from "../state/userStore";
import { MinecraftEdition } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { Ionicons } from "@expo/vector-icons";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type OnboardingStep = "edition" | "username";

export default function OnboardingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const t = useTranslation();
  const setMinecraftEdition = useAppStore((s) => s.setMinecraftEdition);
  const setHasCompletedOnboarding = useAppStore((s) => s.setHasCompletedOnboarding);
  const registerUsername = useUserStore((s) => s.registerUsername);
  const isUsernameTaken = useUserStore((s) => s.isUsernameTaken);
  const isDarkMode = useUserStore((s) => s.isDarkMode);

  const [step, setStep] = useState<OnboardingStep>("edition");
  const [selectedEdition, setSelectedEdition] = useState<MinecraftEdition | null>(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [usernameError, setUsernameError] = useState("");

  const theme = getThemeColors(isDarkMode);

  const handleEditionSelect = (edition: MinecraftEdition) => {
    setSelectedEdition(edition);
    setMinecraftEdition(edition);
    setStep("username");
  };

  const handleUsernameSubmit = () => {
    // Validate username
    const trimmedUsername = usernameInput.trim();

    if (!trimmedUsername) {
      setUsernameError(t.community.usernameRequired || "Username is required");
      return;
    }

    if (trimmedUsername.length < 3) {
      setUsernameError(t.community.usernameTooShort || "Username must be at least 3 characters");
      return;
    }

    if (trimmedUsername.length > 20) {
      setUsernameError(t.community.usernameTooLong || "Username must be less than 20 characters");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      setUsernameError(t.community.usernameInvalidChars || "Username can only contain letters, numbers, and underscores");
      return;
    }

    if (isUsernameTaken(trimmedUsername)) {
      setUsernameError(t.community.usernameTaken || "This username is already taken");
      return;
    }

    // Register username
    const success = registerUsername(trimmedUsername);
    if (success) {
      setHasCompletedOnboarding(true);
      navigation.replace("Home");
    } else {
      setUsernameError(t.community.usernameError || "Failed to register username");
    }
  };

  if (step === "username") {
    return (
      <View className="flex-1 bg-[#7CB342]">
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1"
          >
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
            >
              <View className="flex-1 items-center justify-center px-6">
                {/* Title Section */}
                <View className="items-center mb-12">
                  <Ionicons name="person-circle" size={80} color="white" />
                  <Text className="text-4xl font-bold text-white mt-4 mb-2" style={{ textShadowColor: "rgba(0, 0, 0, 0.5)", textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 }}>
                    {t.community.chooseUsername || "Choose Your Username"}
                  </Text>
                  <View className="w-32 h-1 bg-white mt-2 rounded-full" />
                </View>

                {/* Description */}
                <Text className="text-base text-white text-center mb-8 px-4 leading-6">
                  {t.community.usernameDescription || "Choose a username to share your builds and ideas with the community"}
                </Text>

                {/* Username Input */}
                <View className="w-full max-w-md">
                  <TextInput
                    className="bg-white rounded-lg px-6 py-4 text-lg font-semibold text-center border-4 border-white/20"
                    placeholder={t.community.usernamePlaceholder || "Enter username..."}
                    placeholderTextColor="#9CA3AF"
                    value={usernameInput}
                    onChangeText={(text) => {
                      setUsernameInput(text);
                      setUsernameError("");
                    }}
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={20}
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 4,
                      elevation: 8,
                    }}
                  />

                  {usernameError !== "" && (
                    <View className="mt-3 bg-red-500/20 border-2 border-red-500 rounded-lg p-3">
                      <Text className="text-white text-center font-semibold">{usernameError}</Text>
                    </View>
                  )}

                  <Pressable
                    onPress={handleUsernameSubmit}
                    disabled={!usernameInput.trim()}
                    className="bg-[#8B4513] rounded-lg p-5 mt-6 border-4 border-[#654321] active:opacity-80"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 4,
                      elevation: 8,
                      opacity: usernameInput.trim() ? 1 : 0.5,
                    }}
                  >
                    <Text className="text-2xl font-bold text-white text-center">
                      {t.community.continue || "Continue"}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setStep("edition")}
                    className="mt-6 p-3"
                  >
                    <Text className="text-white text-center font-semibold">
                      {t.common.back || "Back"}
                    </Text>
                  </Pressable>
                </View>

                {/* Footer Note */}
                <Text className="text-sm text-white/80 text-center mt-8 px-8">
                  {t.community.usernameChangeInfo || "You can change your username once for free in Settings"}
                </Text>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    );
  }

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
