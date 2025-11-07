import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";

/** financial: { revenue, cost, oee, spark: [{i, value}] } */
export default function FinancialCard({ financial }) {
  return (
    <div className="financial">
      <div className="financial__row">
        <Box label="Revenus (€/mois)" value={format(financial.revenue)} />
        <Box label="Coûts (€/mois)" value={format(financial.cost)} />
        <Box label="OEE global" value={`${format(financial.oee)} %`} />
      </div>
      <div className="card" style={{ border: "1px solid var(--industrial-border)" }}>
        <div className="card__title">Tendance productivité (sparkline)</div>
        <div className="card__body" style={{ height: 160 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={financial.spark}>
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8"/>
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <XAxis dataKey="i" hide />
              <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#22d3ee" fill="url(#g)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Box({ label, value }) {
  return (
    <div className="financial__box">
      <div className="financial__label">{label}</div>
      <div className="financial__value">{value}</div>
    </div>
  );
}

function format(n) {
  return typeof n === "number" ? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n) : n;
}
