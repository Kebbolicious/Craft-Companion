import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface UserState {
  username: string | null;
  userId: string | null; // Unique user ID
  usernameChanges: number; // Track how many times username was changed
  registeredUsernames: string[];
  favorites: string[]; // material/recipe IDs
  isDarkMode: boolean;
  hasCompletedOnboarding: boolean; // Track if user has set username
  setUsername: (username: string) => void;
  changeUsername: (newUsername: string) => boolean; // Returns success/failure
  canChangeUsername: () => boolean; // Check if user can change username for free
  isUsernameTaken: (username: string) => boolean;
  registerUsername: (username: string) => boolean;
  completeOnboarding: () => void;
  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  toggleDarkMode: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      username: null,
      userId: null,
      usernameChanges: 0,
      registeredUsernames: [],
      favorites: [],
      isDarkMode: false,
      hasCompletedOnboarding: false,

      setUsername: (username) => {
        const state = get();
        // Generate userId if not exists
        const userId = state.userId || `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        set({ username, userId });
      },

      changeUsername: (newUsername) => {
        const state = get();

        // Check if username is taken
        if (state.isUsernameTaken(newUsername)) {
          return false;
        }

        // Update username and increment counter
        const oldUsername = state.username;
        set({
          username: newUsername,
          usernameChanges: state.usernameChanges + 1,
          registeredUsernames: [
            ...state.registeredUsernames.filter(u => u !== oldUsername),
            newUsername
          ],
        });
        return true;
      },

      canChangeUsername: () => {
        const state = get();
        return state.usernameChanges < 1; // First change is free
      },

      isUsernameTaken: (username) => {
        const state = get();
        return state.registeredUsernames.some(
          (u) => u.toLowerCase() === username.toLowerCase()
        );
      },

      registerUsername: (username) => {
        const state = get();
        if (state.isUsernameTaken(username)) {
          return false;
        }
        const userId = state.userId || `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        set({
          username,
          userId,
          registeredUsernames: [...state.registeredUsernames, username],
          hasCompletedOnboarding: true,
        });
        return true;
      },

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      addFavorite: (id) =>
        set((state) => ({
          favorites: [...new Set([...state.favorites, id])],
        })),
      removeFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.filter((f) => f !== id),
        })),
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
    }),
    {
      name: "craft-companion-user-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
