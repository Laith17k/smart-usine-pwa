import React from "react";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header
      style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "14px 20px",
        position: "sticky", top: 0, zIndex: 20,
        background: "var(--color-surface)", borderBottom: "1px solid var(--color-border)",
        boxShadow: "var(--shadow)"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontWeight: 800, letterSpacing: .2, color: "var(--color-accent)" }}>⚙️ Smart Usine</span>
        <small style={{ color: "var(--color-muted)" }}>Mode industriel</small>
      </div>
      <ThemeToggle />
    </header>
  );
}
