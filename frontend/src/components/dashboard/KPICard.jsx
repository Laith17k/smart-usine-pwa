import React from "react";

export default function KPICard({ title, value, unit, delta, Icon }) {
  return (
    <div className="kpi">
      <div>
        <div className="kpi__title">{title}</div>
        <div className="kpi__value">
          {value}{unit ? <span className="kpi__unit">{unit}</span> : null}
        </div>
        {typeof delta === "number" && !Number.isNaN(delta) && (
          <div className={`kpi__delta ${delta >= 0 ? "is-up" : "is-down"}`}>
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}%
          </div>
        )}
      </div>
      <div className="kpi__icon" aria-hidden="true">{Icon ? <Icon size={22} /> : null}</div>
    </div>
  );
}
