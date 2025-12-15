import "./style/theme.css";
import "./style/industrial-dashboard.css";
import "./style/auth.css";
import "./components/dashboard/DaliLightControl.css"; // ✅ chemin corrigé

import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ThemeProvider } from "./context/ThemeContext";

const root = createRoot(document.getElementById("root"));

root.render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
);
