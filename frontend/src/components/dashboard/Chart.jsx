import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

/** series: [{ ts, temperature, humidity }] */
export default function Chart({ series }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={series} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="4 4" opacity={0.3} />
        <XAxis dataKey="ts" tick={{ fontSize: 12 }} />
        <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Line yAxisId="left" type="monotone" dataKey="temperature" stroke="#22d3ee" dot={false} strokeWidth={2} name="Temp (°C)" />
        <Line yAxisId="right" type="monotone" dataKey="humidity" stroke="#f97316" dot={false} strokeWidth={2} name="Humidité (%)" />
      </LineChart>
    </ResponsiveContainer>
  );
}
