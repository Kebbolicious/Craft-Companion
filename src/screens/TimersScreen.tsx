import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Dimensions, Modal, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useTimerStore } from "../state/timerStore";
import { BuildTimer } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get("window");

export default function TimersScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const timers = useTimerStore((s) => s.timers);
  const addTimer = useTimerStore((s) => s.addTimer);
  const completeTimer = useTimerStore((s) => s.completeTimer);
  const deleteTimer = useTimerStore((s) => s.deleteTimer);

  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newTimerTitle, setNewTimerTitle] = useState("");
  const [newTimerDesc, setNewTimerDesc] = useState("");
  const [newTimerMinutes, setNewTimerMinutes] = useState("30");

  const handleAddTimer = () => {
    if (!newTimerTitle.trim()) return;

    const duration = parseInt(newTimerMinutes) * 60 || 1800;
    const newTimer: BuildTimer = {
      id: `timer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: newTimerTitle.trim(),
      description: newTimerDesc.trim(),
      duration,
      startTime: Date.now(),
      completed: false,
    };

    addTimer(newTimer);
    setNewTimerTitle("");
    setNewTimerDesc("");
    setNewTimerMinutes("30");
    setIsAddModalVisible(false);
  };

  const getTimeRemaining = (timer: BuildTimer) => {
    const elapsed = Date.now() - timer.startTime;
    const remaining = Math.max(0, timer.duration * 1000 - elapsed);
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return { minutes, seconds, isExpired: remaining === 0 };
  };

  const activeTimers = timers.filter((t) => !t.completed);
  const completedTimers = timers.filter((t) => t.completed);

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView className="flex-1" edges={["top"]}>
        <View className="flex-row items-center justify-between px-4 py-3 bg-blue-600 border-b-4 border-blue-800">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">Build Timers</Text>
          <Pressable onPress={() => setIsAddModalVisible(true)} className="p-2">
            <Ionicons name="add-circle" size={28} color="white" />
          </Pressable>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {activeTimers.length === 0 && completedTimers.length === 0 ? (
            <View className="px-6 py-12">
              <View className="items-center">
                <View className="w-24 h-24 bg-blue-100 rounded-full items-center justify-center mb-4">
                  <Ionicons name="timer" size={48} color="#2563EB" />
                </View>
                <Text className="text-xl font-semibold text-gray-800 mb-2 text-center">No Timers Yet</Text>
                <Text className="text-gray-600 text-center leading-6 mb-6">
                  Set timers for farms, crops, or any time-based Minecraft activities.
                </Text>
                <Pressable onPress={() => setIsAddModalVisible(true)} className="bg-blue-600 rounded-lg px-6 py-3">
                  <View className="flex-row items-center">
                    <Ionicons name="add" size={24} color="white" />
                    <Text className="text-white font-semibold text-lg ml-2">Add Timer</Text>
                  </View>
                </Pressable>
              </View>
            </View>
          ) : (
            <View className="px-6 pt-6">
              {activeTimers.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold text-gray-800 mb-4">Active Timers</Text>
                  {activeTimers.map((timer) => {
                    const { minutes, seconds, isExpired } = getTimeRemaining(timer);
                    return (
                      <View
                        key={timer.id}
                        className="bg-white rounded-xl border-2 border-blue-200 p-4 mb-3"
                        style={{
                          shadowColor: "#000",
                          shadowOffset: { width: 0, height: 1 },
                          shadowOpacity: 0.1,
                          shadowRadius: 2,
                          elevation: 2,
                        }}
                      >
                        <Text className="text-xl font-bold text-gray-800 mb-1">{timer.title}</Text>
                        {timer.description ? (
                          <Text className="text-sm text-gray-600 mb-3">{timer.description}</Text>
                        ) : null}

                        <View
                          className={`rounded-lg p-4 mb-3 ${isExpired ? "bg-red-100" : "bg-blue-100"}`}
                        >
                          <Text className={`text-center text-3xl font-bold ${isExpired ? "text-red-700" : "text-blue-700"}`}>
                            {isExpired ? "DONE!" : `${minutes}:${seconds.toString().padStart(2, "0")}`}
                          </Text>
                        </View>

                        <View className="flex-row">
                          <Pressable
                            onPress={() => completeTimer(timer.id)}
                            className="flex-1 bg-green-500 rounded-lg py-2 mr-2"
                          >
                            <Text className="text-white font-semibold text-center">Complete</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => deleteTimer(timer.id)}
                            className="flex-1 bg-red-500 rounded-lg py-2 ml-2"
                          >
                            <Text className="text-white font-semibold text-center">Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {completedTimers.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold text-gray-800 mb-4">Completed</Text>
                  {completedTimers.map((timer) => (
                    <View
                      key={timer.id}
                      className="bg-gray-100 rounded-xl border-2 border-gray-200 p-4 mb-3"
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <Text className="text-lg font-bold text-gray-600 line-through">{timer.title}</Text>
                        </View>
                        <Pressable onPress={() => deleteTimer(timer.id)} className="p-2">
                          <Ionicons name="trash-outline" size={20} color="#DC2626" />
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>

      <Modal visible={isAddModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsAddModalVisible(false)}>
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row items-center justify-between px-4 py-3 bg-blue-600 border-b-4 border-blue-800">
            <Text className="text-xl font-bold text-white flex-1">New Timer</Text>
            <Pressable onPress={() => setIsAddModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <View className="px-6 pt-6">
            <Text className="text-sm font-semibold text-gray-700 mb-2">Timer Name</Text>
            <TextInput
              className="bg-white border-2 border-gray-300 rounded-lg px-4 py-3 text-base text-gray-800 mb-4"
              placeholder="e.g., Iron Farm, Wheat Growth..."
              placeholderTextColor="#9CA3AF"
              value={newTimerTitle}
              onChangeText={setNewTimerTitle}
              autoFocus
            />

            <Text className="text-sm font-semibold text-gray-700 mb-2">Description (Optional)</Text>
            <TextInput
              className="bg-white border-2 border-gray-300 rounded-lg px-4 py-3 text-base text-gray-800 mb-4"
              placeholder="Add details..."
              placeholderTextColor="#9CA3AF"
              value={newTimerDesc}
              onChangeText={setNewTimerDesc}
              multiline
            />

            <Text className="text-sm font-semibold text-gray-700 mb-2">Duration (Minutes)</Text>
            <TextInput
              className="bg-white border-2 border-gray-300 rounded-lg px-4 py-3 text-base text-gray-800 mb-6"
              placeholder="30"
              placeholderTextColor="#9CA3AF"
              value={newTimerMinutes}
              onChangeText={setNewTimerMinutes}
              keyboardType="number-pad"
            />

            <Pressable
              onPress={handleAddTimer}
              className="bg-blue-600 rounded-lg p-4 items-center"
              disabled={!newTimerTitle.trim()}
            >
              <Text className="text-white font-bold text-lg">Start Timer</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
