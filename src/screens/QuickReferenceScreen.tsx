import React from "react";
import { View, Text, ScrollView, Pressable, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useUserStore } from "../state/userStore";
import { getThemeColors } from "../utils/theme";
import { useTranslation } from "../hooks/useTranslation";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get("window");
const cardWidth = (width - 48) / 2;

const quickRefData = [
  {
    id: "1",
    type: "potion",
    title: "Speed Potion",
    effect: "Increases movement speed",
    color: "#60A5FA",
  },
  {
    id: "2",
    type: "potion",
    title: "Strength Potion",
    effect: "Increases melee damage",
    color: "#F87171",
  },
  {
    id: "3",
    type: "enchantment",
    title: "Sharpness",
    effect: "Increases sword damage",
    color: "#A78BFA",
  },
  {
    id: "4",
    type: "enchantment",
    title: "Protection",
    effect: "Reduces damage taken",
    color: "#34D399",
  },
  {
    id: "5",
    type: "block",
    title: "Redstone",
    effect: "Powers contraptions",
    color: "#EF4444",
  },
  {
    id: "6",
    type: "block",
    title: "Obsidian",
    effect: "Blast resistance: High",
    color: "#6B7280",
  },
];

export default function QuickReferenceScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const theme = getThemeColors(isDarkMode);

  const getIcon = (type: string) => {
    switch (type) {
      case "potion":
        return "flask";
      case "enchantment":
        return "star";
      case "block":
        return "cube";
      default:
        return "information-circle";
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <View className="flex-row items-center justify-between px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">{t.home.quickReference}</Text>
        </View>

        <View className="px-6 py-4 border-b-2" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7", borderColor: isDarkMode ? "#166534" : "#BBF7D0" }}>
          <Text className="text-sm leading-5" style={{ color: isDarkMode ? "#BBF7D0" : "#14532D" }}>
            Quick reference cards for potions, enchantments, and block properties.
          </Text>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-6 pt-6 flex-row flex-wrap justify-between">
            {quickRefData.map((card) => (
              <Pressable
                key={card.id}
                className="rounded-xl p-4 mb-4"
                style={{
                  width: cardWidth,
                  backgroundColor: card.color,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 3,
                  elevation: 3,
                }}
              >
                <View className="items-center mb-3">
                  <View className="w-12 h-12 bg-white/30 rounded-full items-center justify-center">
                    <Ionicons name={getIcon(card.type) as any} size={28} color="white" />
                  </View>
                </View>

                <Text className="text-lg font-bold text-white text-center mb-2">{card.title}</Text>
                <Text className="text-sm text-white/90 text-center">{card.effect}</Text>

                <View className="mt-3 py-1 bg-white/20 rounded">
                  <Text className="text-xs text-white font-semibold text-center uppercase">{card.type}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <View className="px-6 py-6">
            <View className="border-l-4 border-blue-400 p-4 rounded-lg" style={{ backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE" }}>
              <Text className="text-sm leading-6" style={{ color: isDarkMode ? "#BFDBFE" : "#1E3A8A" }}>
                <Text className="font-semibold">Tip:</Text> Use the Crafting Table, Brewing Stand, and Enchantment Table for detailed recipes and information!
              </Text>
            </View>
          </View>

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
