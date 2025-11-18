import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { Material } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";
import { useUserStore } from "../state/userStore";
import { getThemeColors } from "../utils/theme";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface CalculatorItem {
  id: string;
  name: string;
  quantity: number;
}

export default function MaterialCalculatorScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const theme = getThemeColors(isDarkMode);

  const [items, setItems] = useState<CalculatorItem[]>([]);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQuantity, setNewItemQuantity] = useState("1");

  const addItem = () => {
    if (!newItemName.trim()) return;

    const newItem: CalculatorItem = {
      id: `calc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: newItemName.trim(),
      quantity: parseInt(newItemQuantity) || 1,
    };

    setItems([...items, newItem]);
    setNewItemName("");
    setNewItemQuantity("1");
    setIsAddModalVisible(false);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const clearAll = () => {
    setItems([]);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">{t.materialCalculator.title}</Text>
          {items.length > 0 && (
            <Pressable onPress={clearAll} className="p-2">
              <Ionicons name="trash-outline" size={24} color="white" />
            </Pressable>
          )}
        </View>

        {/* Instructions */}
        <View className="px-6 py-4 border-b-2" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7", borderColor: isDarkMode ? "#166534" : "#BBF7D0" }}>
          <Text className="text-sm leading-5" style={{ color: isDarkMode ? "#86EFAC" : "#166534" }}>
            Add materials and quantities to calculate totals for multiple builds. Perfect for planning large projects!
          </Text>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {items.length === 0 ? (
            <View className="px-6 py-12">
              <View className="items-center">
                <View className="w-24 h-24 bg-green-100 rounded-full items-center justify-center mb-4">
                  <Ionicons name="calculator" size={48} color="#7CB342" />
                </View>
                <Text className="text-xl font-semibold mb-2 text-center" style={{ color: theme.text }}>Start Calculating</Text>
                <Text className="text-center leading-6 mb-6" style={{ color: theme.textSecondary }}>
                  Add materials you need to build and track the total quantities required.
                </Text>
                <Pressable onPress={() => setIsAddModalVisible(true)} className="bg-[#7CB342] rounded-lg px-6 py-3">
                  <View className="flex-row items-center">
                    <Ionicons name="add" size={24} color="white" />
                    <Text className="text-white font-semibold text-lg ml-2">Add Material</Text>
                  </View>
                </Pressable>
              </View>
            </View>
          ) : (
            <View className="px-6 pt-6">
              {/* Add Button */}
              <Pressable
                onPress={() => setIsAddModalVisible(true)}
                className="bg-[#7CB342] rounded-lg p-4 mb-6 flex-row items-center justify-center"
              >
                <Ionicons name="add-circle" size={24} color="white" />
                <Text className="text-white font-semibold text-lg ml-2">Add Material</Text>
              </Pressable>

              {/* Items List */}
              <View className="mb-6">
                <Text className="text-2xl font-bold mb-4" style={{ color: theme.text }}>Materials List</Text>
                <View className="rounded-xl border-2" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                  {items.map((item, index) => (
                    <View
                      key={item.id}
                      className="flex-row items-center justify-between p-4"
                      style={index < items.length - 1 ? { borderBottomWidth: 1, borderBottomColor: theme.border } : undefined}
                    >
                      <View className="flex-1 mr-4">
                        <Text className="text-lg font-semibold" style={{ color: theme.text }}>{item.name}</Text>
                      </View>

                      <View className="flex-row items-center">
                        <Pressable
                          onPress={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 bg-gray-200 rounded-full items-center justify-center"
                        >
                          <Ionicons name="remove" size={18} color="#374151" />
                        </Pressable>

                        <View className="bg-[#7CB342] rounded-full px-4 py-2 mx-3 min-w-[60px] items-center">
                          <Text className="text-white font-bold text-base">{item.quantity}</Text>
                        </View>

                        <Pressable
                          onPress={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 bg-gray-200 rounded-full items-center justify-center"
                        >
                          <Ionicons name="add" size={18} color="#374151" />
                        </Pressable>

                        <Pressable onPress={() => removeItem(item.id)} className="ml-3 p-2">
                          <Ionicons name="trash-outline" size={20} color="#DC2626" />
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* Total Items */}
              <View className="bg-[#7CB342] rounded-xl p-6 mb-6">
                <Text className="text-white text-center text-lg font-semibold mb-2">Total Items</Text>
                <Text className="text-white text-center text-4xl font-bold">{items.length}</Text>
              </View>
            </View>
          )}

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>

      {/* Add Item Modal */}
      <Modal visible={isAddModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsAddModalVisible(false)}>
        <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
          <View className="flex-row items-center justify-between px-4 py-3 bg-[#7CB342] border-b-4 border-[#8B4513]">
            <Text className="text-xl font-bold text-white flex-1">{t.materialCalculator.addMaterial}</Text>
            <Pressable onPress={() => setIsAddModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <View className="px-6 pt-6">
            <Text className="text-sm font-semibold mb-2" style={{ color: theme.textSecondary }}>Material Name</Text>
            <TextInput
              className="border-2 rounded-lg px-4 py-3 text-base mb-4"
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              placeholder="e.g., Oak Planks, Iron Ingot..."
              placeholderTextColor={theme.inputPlaceholder}
              value={newItemName}
              onChangeText={setNewItemName}
              autoFocus
            />

            <Text className="text-sm font-semibold mb-2" style={{ color: theme.textSecondary }}>Quantity</Text>
            <TextInput
              className="border-2 rounded-lg px-4 py-3 text-base mb-6"
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              placeholder="1"
              placeholderTextColor={theme.inputPlaceholder}
              value={newItemQuantity}
              onChangeText={setNewItemQuantity}
              keyboardType="number-pad"
            />

            <Pressable
              onPress={addItem}
              className="bg-[#7CB342] rounded-lg p-4 items-center"
              disabled={!newItemName.trim()}
            >
              <Text className="text-white font-bold text-lg">Add to List</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
