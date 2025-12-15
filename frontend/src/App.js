import React from "react";
import Header from "./components/shared/Header";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <div className="app">
      <Header />
      <Dashboard />
    </div>
  );
}
