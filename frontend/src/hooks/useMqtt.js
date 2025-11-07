import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Hook de "simulation MQTT" côté client :
 * - génère des points temps réel (toutes les 2s) pour température, humidité, énergie, productivité
 * - agrège des KPIs
 * - expose des zones, modules et un logbook
 */
export default function useMqtt() {
  const [series, setSeries] = useState(() => {
    const now = Date.now();
    return Array.from({ length: 30 }).map((_, i) => {
      const t = now - (30 - i) * 2000;
      return {
        ts: new Date(t).toLocaleTimeString(),
        temperature: 24 + Math.sin(i / 4) * 3 + (Math.random() - 0.5) * 1.2,
        humidity: 55 + Math.cos(i / 5) * 6 + (Math.random() - 0.5) * 2.5,
        energy: Math.max(0, i * 0.08 + Math.random() * 0.05),
        productivity: 82 + Math.sin(i / 3) * 5
      };
    });
  });

  const [logs, setLogs] = useState([
    { id: 1, level: "info", zone: "Zone A", msg: "Démarrage de la ligne", ts: new Date().toLocaleTimeString() },
    { id: 2, level: "warn", zone: "Zone B", msg: "Température proche du seuil", ts: new Date().toLocaleTimeString() }
  ]);

  const [modules, setModules] = useState([
    { name: "Presses", ok: 12, stop: 1, maintenance: 1 },
    { name: "Robots", ok: 9,  stop: 2, maintenance: 0 },
    { name: "AGV",    ok: 7,  stop: 1, maintenance: 1 }
  ]);

  const [zones, setZones] = useState([
    { name: "Zone A", status: "ok", temp: 24.5, hum: 55.1, prod: 83.2, energy: 12.2 },
    { name: "Zone B", status: "warn", temp: 28.4, hum: 65.3, prod: 78.1, energy: 10.8 }
  ]);

  const idRef = useRef(3);

  useEffect(() => {
    const iv = setInterval(() => {
      setSeries(prev => {
        const next = {
          ts: new Date().toLocaleTimeString(),
          temperature: round(prev.at(-1)?.temperature + (Math.random() - 0.5) * 1.2, 2),
          humidity:    round(prev.at(-1)?.humidity + (Math.random() - 0.5) * 2.2, 2),
          energy:      round((prev.at(-1)?.energy ?? 0) + 0.08 + Math.random() * 0.03, 3),
          productivity: clamp(round(80 + Math.sin(Date.now() / 5000) * 6 + (Math.random() - 0.5) * 2.5, 1), 60, 97)
        };
        const arr = [...prev.slice(-29), next];
        return arr;
      });

      setModules(prev => prev.map(m => ({
        ...m,
        ok: Math.max(0, m.ok + (Math.random() < 0.3 ? (Math.random() < 0.5 ? 1 : -1) : 0)),
        stop: Math.max(0, m.stop + (Math.random() < 0.2 ? (Math.random() < 0.5 ? 1 : -1) : 0)),
        maintenance: Math.max(0, m.maintenance + (Math.random() < 0.1 ? (Math.random() < 0.5 ? 1 : -1) : 0))
      })));

      setZones(prev => prev.map(z => {
        const t = round(z.temp + (Math.random() - 0.5) * 0.8, 1);
        const h = round(z.hum + (Math.random() - 0.5) * 1.5, 1);
        const p = clamp(round(z.prod + (Math.random() - 0.5) * 1.5, 1), 60, 98);
        const e = round(z.energy + 0.03 + Math.random() * 0.03, 2);
        const status = t > 80 || p < 65 ? "danger" : t > 30 || h > 80 ? "warn" : "ok";
        return { ...z, temp: t, hum: h, prod: p, energy: e, status };
      }));

      if (Math.random() < 0.07) {
        const levels = ["info", "warn", "danger"];
        const level = levels[Math.floor(Math.random() * levels.length)];
        const zone = Math.random() < 0.5 ? "Zone A" : "Zone B";
        const messages = { info: "Cycle terminé", warn: "Vibration hors plage", danger: "Incident sécurité" };
        setLogs(prev => [
          { id: idRef.current++, level, zone, msg: messages[level], ts: new Date().toLocaleTimeString() },
          ...prev.slice(0, 24)
        ]);
      }
    }, 2000);
    return () => clearInterval(iv);
  }, []);

  const kpis = useMemo(() => {
    const last = series.at(-1) ?? {};
    const delta = (key) => {
      if (series.length < 2) return 0;
      const a = series.at(-1)?.[key] ?? 0;
      const b = series.at(-2)?.[key] ?? 0;
      return round(((a - b) / Math.max(1e-6, b)) * 100, 2);
    };
    return {
      temperature: { value: round(last.temperature ?? 0, 1), delta: delta("temperature") },
      humidity: { value: round(last.humidity ?? 0, 1), delta: delta("humidity") },
      energy: { value: round(last.energy ?? 0, 2), delta: delta("energy") },
      productivity: { value: round(last.productivity ?? 0, 1), delta: delta("productivity") },
      incidents: { value: logs.filter(l => l.level !== "info").length, delta: 0 }
    };
  }, [series, logs]);

  const financial = useMemo(() => {
    const revenue = round(120000 + Math.sin(Date.now() / 9000) * 4000, 0);
    const cost = round(72000 + Math.cos(Date.now() / 8000) * 3000, 0);
    const oee = clamp(round(87 + Math.sin(Date.now() / 6000) * 5, 1), 50, 99);
    const spark = series.slice(-20).map((d, i) => ({ i, value: d.productivity }));
    return { revenue, cost, oee, spark };
  }, [series]);

  return { series, kpis, zones, modules, logs, financial };
}

function round(n, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }
function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
