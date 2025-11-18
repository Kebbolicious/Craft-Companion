import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommunityTip } from "../types/minecraft";

interface CommunityState {
  tips: CommunityTip[];
  addTip: (tip: CommunityTip) => void;
  getTipsForProject: (projectId: string) => CommunityTip[];
  deleteTip: (tipId: string) => void;
}

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set, get) => ({
      tips: [],
      addTip: (tip) =>
        set((state) => ({
          tips: [...state.tips, tip],
        })),
      getTipsForProject: (projectId) => {
        const state = get();
        return state.tips.filter((t) => t.projectId === projectId);
      },
      deleteTip: (tipId) =>
        set((state) => ({
          tips: state.tips.filter((t) => t.id !== tipId),
        })),
    }),
    {
      name: "craft-companion-community-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
