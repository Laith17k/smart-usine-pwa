import React from "react";
import { useTheme } from "../../context/ThemeContext";

const THEMES = [
  { value: "industrial", label: "Industriel" },
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" }
];

export default function ThemeSwitcher({ className = "theme-selector" }) {
  const { theme, setTheme } = useTheme();

  return (
    <select
      className={className}
      value={theme}
      onChange={event => setTheme(event.target.value)}
      style={{
        background: "var(--color-surface)",
        color: "var(--color-text)",
        borderRadius: "10px",
        padding: "6px 12px",
        border: "1px solid var(--color-border)",
      }}
    >
      {THEMES.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
