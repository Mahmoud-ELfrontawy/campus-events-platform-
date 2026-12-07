import { Monitor, Moon, Palette, Sun } from "lucide-react";
import { useState } from "react";
import { tr } from "../i18n";
import { getThemePreference, setThemePreference, type ThemePreference } from "../utils/theme";
import LanguageSwitcher from "./LanguageSwitcher";

const themeOptions: { value: ThemePreference; label: string; description: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", description: "A bright, crisp interface for daytime use.", icon: Sun },
  { value: "dark", label: "Dark", description: "A calm, low-glare interface for dim environments.", icon: Moon },
  { value: "system", label: "System", description: "Follow the appearance setting on your device.", icon: Monitor },
];

export default function AppearanceSettings() {
  const [theme, setTheme] = useState<ThemePreference>(getThemePreference);

  function chooseTheme(preference: ThemePreference) {
    setTheme(preference);
    setThemePreference(preference);
  }

  return <section className="appearance-settings-panel" aria-labelledby="appearance-settings-title">
    <div className="appearance-settings-panel__heading">
      <span className="appearance-settings-panel__icon"><Palette size={19} /></span>
      <div>
        <p className="appearance-settings-panel__eyebrow">{tr("Personalize your workspace")}</p>
        <h2 id="appearance-settings-title">{tr("Appearance & language")}</h2>
        <p>{tr("Choose how CampusHub looks and which language it uses across the app.")}</p>
      </div>
    </div>

    <div className="appearance-settings-row">
      <div className="appearance-settings-row__copy">
        <h3>{tr("Language")}</h3>
        <p>{tr("The selected language is used throughout CampusHub.")}</p>
      </div>
      <LanguageSwitcher />
    </div>

    <div className="appearance-settings-theme">
      <div className="appearance-settings-row__copy">
        <h3>{tr("Color theme")}</h3>
        <p>{tr("Your theme choice is saved in this browser and applies to every page.")}</p>
      </div>
      <div className="appearance-theme-options" role="radiogroup" aria-label={tr("Color theme")}>
        {themeOptions.map(({ value, label, description, icon: Icon }) => <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          className={`appearance-theme-option${theme === value ? " is-selected" : ""}`}
          onClick={() => chooseTheme(value)}
        >
          <span className="appearance-theme-option__icon"><Icon size={18} /></span>
          <span className="appearance-theme-option__copy"><strong>{tr(label)}</strong><small>{tr(description)}</small></span>
          <span className="appearance-theme-option__radio" aria-hidden="true" />
        </button>)}
      </div>
    </div>
  </section>;
}
