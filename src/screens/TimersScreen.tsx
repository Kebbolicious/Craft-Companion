import React, { useState, useEffect, useRef } from "react";
import { View, Text, ScrollView, Pressable, Dimensions, Modal, TextInput, Alert, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useTimerStore } from "../state/timerStore";
import { useUserStore } from "../state/userStore";
import { useLanguageStore } from "../state/languageStore";
import { BuildTimer } from "../types/minecraft";
import { useTranslation } from "../hooks/useTranslation";
import { getThemeColors } from "../utils/theme";
import { scheduleTimerNotification } from "../utils/notifications";
import * as Notifications from "expo-notifications";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get("window");

export default function TimersScreen() {
  const t = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const timers = useTimerStore((s) => s.timers);
  const addTimer = useTimerStore((s) => s.addTimer);
  const completeTimer = useTimerStore((s) => s.completeTimer);
  const deleteTimer = useTimerStore((s) => s.deleteTimer);
  const isDarkMode = useUserStore((s) => s.isDarkMode);
  const language = useLanguageStore((s) => s.language);
  const theme = getThemeColors(isDarkMode);

  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newTimerTitle, setNewTimerTitle] = useState("");
  const [newTimerDesc, setNewTimerDesc] = useState("");
  const [newTimerMinutes, setNewTimerMinutes] = useState("30");

  // In-app notification state
  const [showInAppNotification, setShowInAppNotification] = useState(false);
  const [notificationTitle, setNotificationTitle] = useState("");
  const notificationAnim = useRef(new Animated.Value(-100)).current;

  // Listen for foreground notifications
  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      const timerTitle = notification.request.content.body?.replace(" is done!", "") || "Timer";
      setNotificationTitle(timerTitle);
      setShowInAppNotification(true);

      // Animate in
      Animated.spring(notificationAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }).start();

      // Auto-hide after 5 seconds
      setTimeout(() => {
        hideInAppNotification();
      }, 5000);
    });

    return () => subscription.remove();
  }, []);

  const hideInAppNotification = () => {
    Animated.timing(notificationAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowInAppNotification(false);
    });
  };

  const handleAddTimer = async () => {
    if (!newTimerTitle.trim()) return;

    const duration = parseInt(newTimerMinutes) * 60 || 1800;

    // Schedule notification with language
    const notificationId = await scheduleTimerNotification(
      `timer-${Date.now()}`,
      newTimerTitle.trim(),
      duration,
      language
    );

    const newTimer: BuildTimer = {
      id: `timer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: newTimerTitle.trim(),
      description: newTimerDesc.trim(),
      duration,
      startTime: Date.now(),
      completed: false,
      notificationId: notificationId || undefined,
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
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <View className="flex-row items-center justify-between px-4 py-3 bg-blue-600 border-b-4 border-blue-800">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Text className="text-xl font-bold text-white flex-1 ml-2">{t.timers.title}</Text>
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
                <Text className="text-xl font-semibold mb-2 text-center" style={{ color: theme.text }}>{t.timers.noTimers}</Text>
                <Text className="text-center leading-6 mb-6" style={{ color: theme.textSecondary }}>
                  {t.timers.noTimersDescription}
                </Text>
                <Pressable onPress={() => setIsAddModalVisible(true)} className="bg-blue-600 rounded-lg px-6 py-3">
                  <View className="flex-row items-center">
                    <Ionicons name="add" size={24} color="white" />
                    <Text className="text-white font-semibold text-lg ml-2">{t.timers.addTimer}</Text>
                  </View>
                </Pressable>
              </View>
            </View>
          ) : (
            <View className="px-6 pt-6">
              {activeTimers.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold mb-4" style={{ color: theme.text }}>{t.timers.activeTimers}</Text>
                  {activeTimers.map((timer) => {
                    const { minutes, seconds, isExpired } = getTimeRemaining(timer);
                    return (
                      <View
                        key={timer.id}
                        className="rounded-xl border-2 border-blue-200 p-4 mb-3"
                        style={{
                          backgroundColor: theme.card,
                          shadowColor: "#000",
                          shadowOffset: { width: 0, height: 1 },
                          shadowOpacity: 0.1,
                          shadowRadius: 2,
                          elevation: 2,
                        }}
                      >
                        <Text className="text-xl font-bold mb-1" style={{ color: theme.text }}>{timer.title}</Text>
                        {timer.description ? (
                          <Text className="text-sm mb-3" style={{ color: theme.textSecondary }}>{timer.description}</Text>
                        ) : null}

                        <View
                          className={`rounded-lg p-4 mb-3 ${isExpired ? "bg-red-100" : "bg-blue-100"}`}
                        >
                          <Text className={`text-center text-3xl font-bold ${isExpired ? "text-red-700" : "text-blue-700"}`}>
                            {isExpired ? t.timers.expired : `${minutes}:${seconds.toString().padStart(2, "0")}`}
                          </Text>
                        </View>

                        <View className="flex-row">
                          <Pressable
                            onPress={() => completeTimer(timer.id)}
                            className="flex-1 bg-green-500 rounded-lg py-2 mr-2"
                          >
                            <Text className="text-white font-semibold text-center">{t.timers.complete}</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => deleteTimer(timer.id)}
                            className="flex-1 bg-red-500 rounded-lg py-2 ml-2"
                          >
                            <Text className="text-white font-semibold text-center">{t.timers.delete}</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {completedTimers.length > 0 && (
                <View className="mb-6">
                  <Text className="text-2xl font-bold mb-4" style={{ color: theme.text }}>{t.timers.completedTimers}</Text>
                  {completedTimers.map((timer) => (
                    <View
                      key={timer.id}
                      className="rounded-xl border-2 p-4 mb-3"
                      style={{ backgroundColor: theme.backgroundSecondary, borderColor: theme.border }}
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <Text className="text-lg font-bold line-through" style={{ color: theme.textSecondary }}>{timer.title}</Text>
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
        <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
          <View className="flex-row items-center justify-between px-4 py-3 bg-blue-600 border-b-4 border-blue-800">
            <Text className="text-xl font-bold text-white flex-1">{t.timers.newTimer}</Text>
            <Pressable onPress={() => setIsAddModalVisible(false)} className="p-2">
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          <View className="px-6 pt-6">
            <Text className="text-sm font-semibold mb-2" style={{ color: theme.textSecondary }}>{t.timers.timerTitle}</Text>
            <TextInput
              className="border-2 rounded-lg px-4 py-3 text-base mb-4"
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              placeholder={t.timers.timerTitlePlaceholder}
              placeholderTextColor={theme.inputPlaceholder}
              value={newTimerTitle}
              onChangeText={setNewTimerTitle}
              autoFocus
            />

            <Text className="text-sm font-semibold mb-2" style={{ color: theme.textSecondary }}>{t.timers.timerDescription}</Text>
            <TextInput
              className="border-2 rounded-lg px-4 py-3 text-base mb-4"
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              placeholder={t.timers.timerDescriptionPlaceholder}
              placeholderTextColor={theme.inputPlaceholder}
              value={newTimerDesc}
              onChangeText={setNewTimerDesc}
              multiline
            />

            <Text className="text-sm font-semibold mb-2" style={{ color: theme.textSecondary }}>{t.timers.duration}</Text>
            <TextInput
              className="border-2 rounded-lg px-4 py-3 text-base mb-6"
              style={{ backgroundColor: theme.input, borderColor: theme.inputBorder, color: theme.text }}
              placeholder={t.timers.durationPlaceholder}
              placeholderTextColor={theme.inputPlaceholder}
              value={newTimerMinutes}
              onChangeText={setNewTimerMinutes}
              keyboardType="number-pad"
            />

            <Pressable
              onPress={handleAddTimer}
              className="bg-blue-600 rounded-lg p-4 items-center"
              disabled={!newTimerTitle.trim()}
            >
              <Text className="text-white font-bold text-lg">{t.timers.startTimer}</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>

      {/* In-App Notification Banner */}
      {showInAppNotification && (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            transform: [{ translateY: notificationAnim }],
            zIndex: 9999,
          }}
        >
          <SafeAreaView edges={["top"]}>
            <Pressable onPress={hideInAppNotification}>
              <View className="mx-4 mt-2 rounded-xl p-4 border-2 border-green-400" style={{ backgroundColor: isDarkMode ? "#14532D" : "#DCFCE7" }}>
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-green-500 rounded-full items-center justify-center mr-3">
                    <Ionicons name="checkmark-circle" size={24} color="white" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold mb-1" style={{ color: isDarkMode ? "#BBF7D0" : "#14532D" }}>
                      {t.timers.expired}
                    </Text>
                    <Text className="text-sm" style={{ color: isDarkMode ? "#86EFAC" : "#166534" }}>
                      {notificationTitle}
                    </Text>
                  </View>
                  <Pressable onPress={hideInAppNotification} className="p-2">
                    <Ionicons name="close" size={20} color={isDarkMode ? "#BBF7D0" : "#14532D"} />
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </SafeAreaView>
        </Animated.View>
      )}
    </View>
  );
}
