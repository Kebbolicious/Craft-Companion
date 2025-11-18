import en from "./en";
import de from "./de";

export type TranslationKeys = typeof en;

export const translations = {
  en,
  de,
};

export type SupportedLanguage = keyof typeof translations;

export const supportedLanguages: SupportedLanguage[] = ["en", "de"];

export const getDeviceLanguage = (): SupportedLanguage => {
  // Get device locale
  const locale =
    (typeof navigator !== "undefined" && navigator.language) ||
    "en";

  // Extract language code (e.g., "en-US" -> "en", "de-DE" -> "de")
  const languageCode = locale.split("-")[0].toLowerCase();

  // Check if language is supported, otherwise default to English
  if (supportedLanguages.includes(languageCode as SupportedLanguage)) {
    return languageCode as SupportedLanguage;
  }

  return "en";
};
