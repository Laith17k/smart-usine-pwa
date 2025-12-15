import React from "react";
import { Factory, Thermometer, Droplet, Activity, Zap } from "lucide-react";

export default function ZoneCard({ zone }) {
  const dotClass = zone.status === "ok" ? "dot dot--ok" : zone.status === "warn" ? "dot dot--warn" : "dot dot--danger";
  return (
    <div className="zone">
      <div className="zone__header">
        <div className="zone__title">
          <Factory size={18} />
          <span>{zone.name}</span>
        </div>
        <div className="zone__status">
          <span className={dotClass}></span>
          {labelStatus(zone.status)}
        </div>
      </div>
      <div className="zone__grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
        <Metric icon={Thermometer} label="Température" value={zone.temp} unit="°C" />
        <Metric icon={Droplet} label="Humidité" value={zone.hum} unit="%" />
        <Metric icon={Activity} label="Productivité" value={zone.prod} unit="%" />
        <Metric icon={Zap} label="Énergie" value={zone.energy} unit="kWh" />
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, unit }) {
  return (
    <div className="zone__metric card" style={{ padding: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--color-muted)" }}>
        <Icon size={16} /> <span>{label}</span>
      </div>
      <strong style={{ fontSize: "1.1rem" }}>{formatValue(value)} {unit}</strong>
    </div>
  );
}

function labelStatus(s) {
  return s === "ok" ? "Nominal" : s === "warn" ? "Surveillance" : "Incident";
}

function formatValue(v) {
  return typeof v === "number" ? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(v) : v;
}
