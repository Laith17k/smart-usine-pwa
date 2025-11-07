import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./style/theme.css";
import "./style/industrial-dashboard.css";
import "./style/auth.css";

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const swUrl = new URL("./service-worker.js", import.meta.url);
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Échec silencieux : ne doit pas casser l'application
    });
  });
}
