import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BuildTimer } from "../types/minecraft";

interface TimerState {
  timers: BuildTimer[];
  addTimer: (timer: BuildTimer) => void;
  completeTimer: (timerId: string) => void;
  deleteTimer: (timerId: string) => void;
  getActiveTimers: () => BuildTimer[];
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      timers: [],
      addTimer: (timer) =>
        set((state) => ({
          timers: [...state.timers, timer],
        })),
      completeTimer: (timerId) =>
        set((state) => ({
          timers: state.timers.map((t) =>
            t.id === timerId ? { ...t, completed: true } : t
          ),
        })),
      deleteTimer: (timerId) =>
        set((state) => ({
          timers: state.timers.filter((t) => t.id !== timerId),
        })),
      getActiveTimers: () => {
        const state = get();
        return state.timers.filter((t) => !t.completed);
      },
    }),
    {
      name: "craft-companion-timer-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
