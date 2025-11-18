import { useLanguageStore } from "../state/languageStore";
import { translations, TranslationKeys } from "../i18n";

export const useTranslation = (): TranslationKeys => {
  const language = useLanguageStore((s) => s.language);
  return translations[language];
};
