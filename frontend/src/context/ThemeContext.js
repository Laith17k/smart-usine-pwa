import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const THEMES = ["industrial", "dark", "light", "red-industrial"];
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "industrial");

  const toggle = () => {
    const nextIndex = (THEMES.indexOf(theme) + 1) % THEMES.length;
    setTheme(THEMES[nextIndex]);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    console.warn("⚠️ useTheme() must be used within a ThemeProvider");
    return { theme: "industrial", setTheme: () => {}, toggle: () => {} };
  }
  return context;
}
