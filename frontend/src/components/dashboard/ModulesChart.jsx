import React from "react";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from "recharts";

export default function ModulesChart({ modules }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={modules} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="4 4" opacity={0.3} />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar dataKey="ok" stackId="a" fill="#10b981" name="En marche" />
        <Bar dataKey="stop" stackId="a" fill="#f59e0b" name="Arrêt" />
        <Bar dataKey="maintenance" stackId="a" fill="#ef4444" name="Maintenance" />
      </BarChart>
    </ResponsiveContainer>
  );
}
