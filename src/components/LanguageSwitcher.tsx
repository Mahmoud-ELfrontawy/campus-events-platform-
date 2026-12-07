import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LANGUAGE_STORAGE_KEY, tr } from "../i18n";

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const isArabic = i18n.resolvedLanguage?.startsWith("ar") ?? i18n.language.startsWith("ar");

  async function toggleLanguage() {
    const nextLanguage = isArabic ? "en" : "ar";
    await i18n.changeLanguage(nextLanguage);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // The selected language still applies for this session.
    }
  }

  return <button type="button" className="appearance-language-button" onClick={toggleLanguage} lang={isArabic ? "en" : "ar"} aria-label={isArabic ? tr("Switch language to English") : tr("Switch language to Arabic")}>
    <Languages size={16} />{isArabic ? "English" : "العربية"}
  </button>;
}
