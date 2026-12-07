import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ar from "./locales/ar";

export const LANGUAGE_STORAGE_KEY = "campushub-language";
let storedLanguage: string | null = null;
try {
  storedLanguage = typeof window === "undefined" ? null : window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
} catch {
  // Keep English as the default when browser storage is unavailable.
}
const initialLanguage = storedLanguage === "ar" ? "ar" : "en";

i18n.use(initReactI18next).init({
  resources: { en: { translation: {} }, ar: { translation: ar } },
  lng: initialLanguage,
  fallbackLng: "en",
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  returnEmptyString: false,
});

function updateDocumentLanguage(language: string) {
  const isArabic = language.startsWith("ar");
  document.documentElement.lang = isArabic ? "ar" : "en";
  document.documentElement.dir = isArabic ? "rtl" : "ltr";
  document.documentElement.dataset.language = isArabic ? "ar" : "en";
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, isArabic ? "ar" : "en");
  } catch {
    // The selected language still applies for this session.
  }
}

if (typeof document !== "undefined") {
  updateDocumentLanguage(initialLanguage);
  i18n.on("languageChanged", updateDocumentLanguage);
}

export const tr = (key: string, options?: Record<string, string | number>) => options ? i18n.t(key, options) : i18n.t(key);
export default i18n;
