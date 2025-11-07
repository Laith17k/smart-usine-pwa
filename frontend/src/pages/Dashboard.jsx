import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DaliLightControl from "../components/dashboard/DaliLightControl";

export default function Dashboard() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    production: 0,
    efficiency: 0,
    temperature: 0,
    alerts: 0
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        production: Math.floor(Math.random() * 100) + 50,
        efficiency: Math.floor(Math.random() * 20) + 80,
        temperature: Math.floor(Math.random() * 10) + 20,
        alerts: Math.floor(Math.random() * 5)
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Dashboard Smart Usine</h1>
          <p className="welcome-text">Bienvenue, {user?.name || 'Opérateur'}</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary">
            <span className="icon">📊</span>
            Rapports
          </button>
          <button className="btn-secondary">
            <span className="icon">⚙️</span>
            Paramètres
          </button>
        </div>
      </header>

      <section className="metrics-grid">
        <div className="metric-card production">
          <div className="metric-icon">🏭</div>
          <div className="metric-content">
            <h3>Production</h3>
            <p className="metric-value">{metrics.production}%</p>
            <span className="metric-label">Capacité actuelle</span>
          </div>
        </div>

        <div className="metric-card efficiency">
          <div className="metric-icon">⚡</div>
          <div className="metric-content">
            <h3>Efficacité</h3>
            <p className="metric-value">{metrics.efficiency}%</p>
            <span className="metric-label">Performance globale</span>
          </div>
        </div>

        <div className="metric-card temperature">
          <div className="metric-icon">🌡️</div>
          <div className="metric-content">
            <h3>Température</h3>
            <p className="metric-value">{metrics.temperature}°C</p>
            <span className="metric-label">Moyenne atelier</span>
          </div>
        </div>

        <div className="metric-card alerts">
          <div className="metric-icon">🔔</div>
          <div className="metric-content">
            <h3>Alertes</h3>
            <p className="metric-value">{metrics.alerts}</p>
            <span className="metric-label">Notifications actives</span>
          </div>
        </div>
      </section>

      <section className="dashboard-section dali-section">
        <DaliLightControl />
      </section>
    </div>
  );
}
