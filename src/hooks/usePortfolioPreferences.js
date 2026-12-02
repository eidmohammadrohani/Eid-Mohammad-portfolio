import {useEffect, useState} from "react";
import {LANGUAGE_KEY, THEME_KEY, initialPreference, readPreference, savePreference} from "../utils/preferences.js";

export function usePortfolioPreferences(settings) {
  const [languageChoice, setLanguageChoice] = useState(() => initialPreference(LANGUAGE_KEY));
  const [themeChoice, setThemeChoice] = useState(() => initialPreference(THEME_KEY));
  // Keep the visitor's choice separate from defaults loaded from the dashboard.
  const lang = languageChoice ?? settings.defaultLanguage;
  const theme = themeChoice ?? settings.defaultTheme;

  useEffect(() => {
    function syncPreferences(event) {
      if (!event.key || event.key === LANGUAGE_KEY) setLanguageChoice(readPreference(LANGUAGE_KEY));
      if (!event.key || event.key === THEME_KEY) setThemeChoice(readPreference(THEME_KEY));
    }
    syncPreferences({key: null});
    window.addEventListener("storage", syncPreferences);
    return () => window.removeEventListener("storage", syncPreferences);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ps" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content", theme === "dark" ? "#080808" : "#ffffff",
    );
  }, [theme]);

  function setLanguage(next) {
    if (next !== "en" && next !== "ps") return;
    setLanguageChoice(next);
    savePreference(LANGUAGE_KEY, next);
  }

  function setTheme(next) {
    if (next !== "light" && next !== "dark") return;
    setThemeChoice(next);
    savePreference(THEME_KEY, next);
  }

  return {lang, theme, setLanguage, setTheme};
}
