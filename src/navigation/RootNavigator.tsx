import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Project } from "../types/minecraft";
import { useAppStore } from "../state/appStore";

// Import screens
import HomeScreen from "../screens/HomeScreen";
import OnboardingScreen from "../screens/OnboardingScreen";
import ProjectDetailScreen from "../screens/ProjectDetailScreen";
import CraftingTableScreen from "../screens/CraftingTableScreen";
import BrewingStandScreen from "../screens/BrewingStandScreen";
import SavedProjectsScreen from "../screens/SavedProjectsScreen";
import SettingsScreen from "../screens/SettingsScreen";

export type RootStackParamList = {
  Home: undefined;
  Onboarding: undefined;
  ProjectDetail: { project: Project };
  CraftingTable: undefined;
  BrewingStand: undefined;
  SavedProjects: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);

  return (
    <Stack.Navigator
      initialRouteName={hasCompletedOnboarding ? "Home" : "Onboarding"}
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} />
      <Stack.Screen name="CraftingTable" component={CraftingTableScreen} />
      <Stack.Screen name="BrewingStand" component={BrewingStandScreen} />
      <Stack.Screen name="SavedProjects" component={SavedProjectsScreen} />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
    </Stack.Navigator>
  );
}
