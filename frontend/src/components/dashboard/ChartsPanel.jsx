import React, { useEffect, useState } from "react";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

export default function ChartsPanel() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newData = {
        time: new Date().toLocaleTimeString(),
        production: Math.floor(Math.random() * 40) + 60,
        efficacite: Math.floor(Math.random() * 40) + 60,
        temperature: Math.floor(Math.random() * 12) + 18,
      };
      setData((d) => [...d.slice(-10), newData]);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const latest = data[data.length - 1] || {};
  const colors = { production: "#ffb323", efficacite: "#10b981", temperature: "#21a1ff" };

  return (
    <div style={{ marginTop: "1rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr", gap: "1rem" }}>
        <div className="card" style={{ padding: "1rem" }}>
          <div className="card__title">Production (%)</div>
          <div className="card__body" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3a4a" />
                <XAxis dataKey="time" tick={{ fill: "var(--color-muted)" }} />
                <YAxis tick={{ fill: "var(--color-muted)" }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="production" stroke={colors.production} strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ padding: "1rem" }}>
          <div className="card__title">Efficacité (%)</div>
          <div className="card__body" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3a4a" />
                <XAxis dataKey="time" tick={{ fill: "var(--color-muted)" }} />
                <YAxis tick={{ fill: "var(--color-muted)" }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="efficacite" fill={colors.efficacite} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ padding: "1rem" }}>
          <div className="card__title">Température (°C)</div>
          <div className="card__body" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[{ name: "Temp", value: latest.temperature || 0 }, { name: "Rest", value: 40 }]}
                  cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                  startAngle={180} endAngle={0} dataKey="value"
                >
                  <Cell fill={colors.temperature} />
                  <Cell fill="#2a3a4a" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <h3 style={{ textAlign: "center", marginTop: "-1rem" }}>
              🌡️ {latest.temperature || 0}°C
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}
