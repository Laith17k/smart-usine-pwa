import React from "react";
import { Info, AlertTriangle, ShieldAlert } from "lucide-react";

/** logs: [{ id, level: 'info'|'warn'|'danger', zone, msg, ts }] */
export default function LogbookCard({ logs }) {
  return (
    <div className="logbook">
      {logs.map((l) => (
        <div key={l.id} className="logbook__item">
          <div aria-hidden="true">
            {l.level === "info" && <Info size={18} />}
            {l.level === "warn" && <AlertTriangle size={18} />}
            {l.level === "danger" && <ShieldAlert size={18} />}
          </div>
          <div className="logbook__msg">{l.msg}</div>
          <div className="logbook__meta">{l.zone} · {l.ts}</div>
        </div>
      ))}
      {logs.length === 0 && <div className="logbook__meta">Aucun événement récent</div>}
    </div>
  );
}
