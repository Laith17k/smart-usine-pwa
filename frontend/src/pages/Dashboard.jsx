import React, { useEffect, useState } from "react";
import DaliLightControl from "../components/dashboard/DaliLightControl.jsx";
import ChartsPanel from "../components/dashboard/ChartsPanel.jsx";
import FinancialCard from "../components/dashboard/FinancialCard.jsx";
import KPICard from "../components/dashboard/KPICard.jsx";
import ModulesChart from "../components/dashboard/ModulesChart.jsx";
import ZoneCard from "../components/dashboard/ZoneCard.jsx";
import LogbookCard from "../components/dashboard/LogbookCard.jsx";
import LoadingScreen from "../components/shared/LoadingScreen.jsx";
import { Activity, Thermometer, Droplet, Zap } from "lucide-react";
import { getStatistics } from "../services/lightingService";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalLights: 0, activeLights: 0, avgBrightness: 0, consumption: 0 });
  const [financial, setFinancial] = useState({ revenue: 140000, cost: 35000, oee: 92, spark: [] });
  const [zones, setZones] = useState([]);
  const [logs, setLogs] = useState([]);

  const load = async () => {
    try {
      const s = await getStatistics();
      setStats(s);
    } catch (e) {
      console.warn("Stats error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(() => {
      setFinancial((f) => ({
        ...f,
        revenue: f.revenue + Math.floor(Math.random() * 100 - 50),
        cost: f.cost + Math.floor(Math.random() * 20 - 10),
        spark: [...f.spark.slice(-20), { i: f.spark.length, value: Math.random() * 100 }],
      }));
      setZones([
        { name: "Zone A", status: "ok", temp: 23, hum: 40, prod: 92, energy: 350 },
        { name: "Zone B", status: "warn", temp: 27, hum: 48, prod: 86, energy: 420 },
        { name: "Zone C", status: "danger", temp: 30, hum: 55, prod: 75, energy: 510 },
      ]);
      setLogs((l) => [
        { id: Date.now(), level: "info", zone: "A", msg: "Mise à jour du cycle de production", ts: new Date().toLocaleTimeString() },
        ...l.slice(0, 4),
      ]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <LoadingScreen message="Chargement du tableau de bord Smart Usine..." />;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1 className="dashboard-title">⚙️ Dashboard Smart Usine</h1>
        <p className="subtitle">Bienvenue, Opérateur</p>
      </header>

      <section className="dashboard-kpis">
        <KPICard title="Production" value={Math.min(120, 80 + Math.round(Math.random()*40))} unit="%" delta={+2.1} Icon={Activity} />
        <KPICard title="Efficacité" value={Math.min(100, 80 + Math.round(Math.random()*20))} unit="%" delta={-0.7} Icon={Zap} />
        <KPICard title="Température" value={22 + Math.round(Math.random()*6)} unit="°C" delta={+0.3} Icon={Thermometer} />
        <KPICard title="Humidité" value={40 + Math.round(Math.random()*15)} unit="%" delta={-1.2} Icon={Droplet} />
      </section>

      <section className="dashboard-panels">
        <div className="dashboard-panel">
          <h2>💡 Contrôle DALI</h2>
          <DaliLightControl />
        </div>

        <div className="dashboard-panel">
          <h2>📊 Indicateurs de performance</h2>
          <div style={{ height: 320 }}><ChartsPanel /></div>
        </div>
      </section>

      <section className="dashboard-panels">
        <div className="dashboard-panel wide">
          <FinancialCard financial={financial} />
        </div>

        <div className="dashboard-panel">
          <h2>🧩 État des modules</h2>
          <div style={{ height: 260 }}>
            <ModulesChart
              modules={[
                { name: "A", ok: 12, stop: 2, maintenance: 1 },
                { name: "B", ok: 10, stop: 1, maintenance: 2 },
                { name: "C", ok: 14, stop: 0, maintenance: 3 },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="zones-grid">
        {zones.map((z) => <ZoneCard key={z.name} zone={z} />)}
      </section>

      <section className="dashboard-panel wide">
        <h2>🧾 Journal des événements récents</h2>
        <LogbookCard logs={logs} />
      </section>
    </div>
  );
}
