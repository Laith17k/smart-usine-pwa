import React from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";

export default function FinancialCard({ financial }) {
  return (
    <div className="financial">
      <div className="financial__row" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
        <Box label="Revenus (€/mois)" value={format(financial.revenue)} />
        <Box label="Coûts (€/mois)" value={format(financial.cost)} />
        <Box label="OEE global" value={`${format(financial.oee)} %`} />
      </div>
      <div className="card" style={{ border: "1px solid var(--color-border)", marginTop: "10px", padding: "1rem" }}>
        <div className="card__title">Tendance productivité</div>
        <div className="card__body" style={{ height: 160 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={financial.spark}>
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#21a1ff" stopOpacity="0.8"/>
                  <stop offset="100%" stopColor="#21a1ff" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <XAxis dataKey="i" hide />
              <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#21a1ff" fill="url(#g)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Box({ label, value }) {
  return (
    <div className="financial__box card" style={{ padding: "10px" }}>
      <div className="financial__label" style={{ color: "var(--color-muted)", marginBottom: 6 }}>{label}</div>
      <div className="financial__value" style={{ fontWeight: 800, fontSize: "1.2rem" }}>{value}</div>
    </div>
  );
}

function format(n) {
  return typeof n === "number" ? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n) : n;
}
