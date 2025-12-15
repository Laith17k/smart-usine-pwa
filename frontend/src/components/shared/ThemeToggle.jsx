import React from "react";
import { useTheme } from "../../context/ThemeContext";
import { Factory, Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();

  const icon =
    theme === "dark" ? (
      <Moon size={20} />
    ) : theme === "red-industrial" ? (
      <Factory size={20} color="red" />
    ) : (
      <Sun size={20} />
    );

  return (
    <button
      onClick={toggle}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: "var(--color-text)",
      }}
      title={`Thème actuel : ${theme}`}
    >
      {icon}
    </button>
  );
}
