import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MinecraftEdition } from "../types/minecraft";

interface AppState {
  minecraftEdition: MinecraftEdition;
  hasCompletedOnboarding: boolean;
  setMinecraftEdition: (edition: MinecraftEdition) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      minecraftEdition: null,
      hasCompletedOnboarding: false,
      setMinecraftEdition: (edition) => set({ minecraftEdition: edition }),
      setHasCompletedOnboarding: (completed) => set({ hasCompletedOnboarding: completed }),
    }),
    {
      name: "craft-companion-app-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
