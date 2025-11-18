import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SupportedLanguage, getDeviceLanguage } from "../i18n";

interface LanguageState {
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: getDeviceLanguage(),
      setLanguage: (language) => set({ language }),
    }),
    {
      name: "craft-companion-language-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
