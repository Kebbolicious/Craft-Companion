import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface UserState {
  username: string | null;
  registeredUsernames: string[];
  favorites: string[]; // material/recipe IDs
  isDarkMode: boolean;
  setUsername: (username: string) => void;
  isUsernameTaken: (username: string) => boolean;
  registerUsername: (username: string) => boolean;
  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  toggleDarkMode: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      username: null,
      registeredUsernames: [],
      favorites: [],
      isDarkMode: false,
      setUsername: (username) => set({ username }),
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
        set({
          username,
          registeredUsernames: [...state.registeredUsernames, username],
        });
        return true;
      },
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
