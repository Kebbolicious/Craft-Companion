import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Project } from "../types/minecraft";
import { useAppStore } from "../state/appStore";
import { CommunityPost, PostType } from "../state/communityStore";

// Import screens
import HomeScreen from "../screens/HomeScreen";
import OnboardingScreen from "../screens/OnboardingScreen";
import ProjectDetailScreen from "../screens/ProjectDetailScreen";
import CraftingTableScreen from "../screens/CraftingTableScreen";
import BrewingStandScreen from "../screens/BrewingStandScreen";
import SavedProjectsScreen from "../screens/SavedProjectsScreen";
import SettingsScreen from "../screens/SettingsScreen";
import EnchantmentTableScreen from "../screens/EnchantmentTableScreen";
import SmithingTableScreen from "../screens/SmithingTableScreen";
import MaterialCalculatorScreen from "../screens/MaterialCalculatorScreen";
import BiomeFinderScreen from "../screens/BiomeFinderScreen";
import QuickReferenceScreen from "../screens/QuickReferenceScreen";
import TimersScreen from "../screens/TimersScreen";
import CommunityScreen from "../screens/CommunityScreen";
import CreatePostScreen from "../screens/CreatePostScreen";
import PostDetailScreen from "../screens/PostDetailScreen";

export type RootStackParamList = {
  Home: undefined;
  Onboarding: undefined;
  ProjectDetail: { project: Project };
  CraftingTable: undefined;
  BrewingStand: undefined;
  EnchantmentTable: undefined;
  SmithingTable: undefined;
  MaterialCalculator: undefined;
  BiomeFinder: undefined;
  QuickReference: undefined;
  Timers: undefined;
  SavedProjects: undefined;
  Settings: undefined;
  Community: undefined;
  CreatePost: { type: PostType };
  PostDetail: { post: CommunityPost };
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
      <Stack.Screen name="EnchantmentTable" component={EnchantmentTableScreen} />
      <Stack.Screen name="SmithingTable" component={SmithingTableScreen} />
      <Stack.Screen name="MaterialCalculator" component={MaterialCalculatorScreen} />
      <Stack.Screen name="BiomeFinder" component={BiomeFinderScreen} />
      <Stack.Screen name="QuickReference" component={QuickReferenceScreen} />
      <Stack.Screen name="Timers" component={TimersScreen} />
      <Stack.Screen name="SavedProjects" component={SavedProjectsScreen} />
      <Stack.Screen name="Community" component={CommunityScreen} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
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
