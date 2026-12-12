"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type AppLocale = "en" | "es" | "fr" | "ro";
export type AppTheme = "light" | "dark";

interface PreferencesContextValue {
  locale: AppLocale;
  theme: AppTheme;
  setLocale: (locale: AppLocale) => void;
  setTheme: (theme: AppTheme) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>("en");
  const [theme, setThemeState] = useState<AppTheme>("light");

  useEffect(() => {
    const storedLocale = window.localStorage.getItem("booknook.locale");
    const storedTheme = window.localStorage.getItem("booknook.theme");
    if (storedLocale === "en" || storedLocale === "es" || storedLocale === "fr" || storedLocale === "ro")
      setLocaleState(storedLocale);
    if (storedTheme === "light" || storedTheme === "dark")
      setThemeState(storedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("booknook.locale", locale);
    window.localStorage.setItem("booknook.theme", theme);
  }, [locale, theme]);

  const setLocale = (nextLocale: AppLocale) => setLocaleState(nextLocale);
  const setTheme = (nextTheme: AppTheme) => setThemeState(nextTheme);

  return (
    <PreferencesContext.Provider value={{ locale, theme, setLocale, setTheme }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context)
    throw new Error("usePreferences must be used within PreferencesProvider");
  return context;
}
