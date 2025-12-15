import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext();
const THEMES = ["industrial", "dark", "light", "red-industrial"];
const STORAGE_KEY = "smart-usine-theme";
const DEFAULT_THEME = "industrial";

function applyThemeToDocument(theme) {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", theme);
  }
}

function detectInitialTheme() {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const valid = THEMES.includes(stored) ? stored : DEFAULT_THEME;
    applyThemeToDocument(valid);
    return valid;
  } catch {
    applyThemeToDocument(DEFAULT_THEME);
    return DEFAULT_THEME;
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(detectInitialTheme);

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore les erreurs de stockage (mode privé, etc.)
    }
  }, [theme]);

  const toggle = () => {
    setTheme(prev => THEMES[(THEMES.indexOf(prev) + 1) % THEMES.length]);
  };

  const value = useMemo(() => ({ theme, setTheme, toggle, THEMES }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    console.warn("⚠️ useTheme() doit être utilisé à l'intérieur d'un ThemeProvider.");
    return { theme: DEFAULT_THEME, setTheme: () => {}, toggle: () => {}, THEMES };
  }
  return context;
}
