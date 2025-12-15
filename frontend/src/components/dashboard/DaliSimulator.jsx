import React, { useEffect, useMemo, useState } from "react";

const API_BASE = (
  import.meta.env?.VITE_API_URL ||
  import.meta.env?.API_URL ||
  "http://localhost:3001"
).replace(/\/+$/, "");
const SIM_BASE = `${API_BASE}/api/dali`;

const scenePresets = [
  { id: 1, label: "Pleine puissance" },
  { id: 2, label: "Semi-intensité" },
  { id: 3, label: "Extinction" },
];

export default function DaliSimulator() {
  const [lights, setLights] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [isApplyingScene, setApplyingScene] = useState(false);

  const fetchState = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${SIM_BASE}/state`);
      const data = await response.json();
      setLights(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("[DaliSimulator] fetchState error", error);
    } finally {
      setLoading(false);
    }
  };

  const updateLight = async (id, changes) => {
    try {
      await fetch(`${SIM_BASE}/set`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...changes }),
      });
      fetchState();
    } catch (error) {
      console.error("[DaliSimulator] updateLight error", error);
    }
  };

  const applyScene = async (sceneId) => {
    setApplyingScene(true);
    try {
      await fetch(`${SIM_BASE}/scene/${sceneId}`, { method: "POST" });
      fetchState();
    } catch (error) {
      console.error("[DaliSimulator] applyScene error", error);
    } finally {
      setApplyingScene(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const hasLights = useMemo(() => lights.length > 0, [lights]);

  return (
    <section className="dali-sim-section">
      <header className="dali-sim-header">
        <div>
          <h2>DALI Simulator</h2>
          <p>Tester les commandes avant déploiement matériel.</p>
        </div>
        <div className="dali-sim-actions">
          {scenePresets.map((scene) => (
            <button
              key={scene.id}
              className="btn-secondary"
              disabled={isApplyingScene}
              onClick={() => applyScene(scene.id)}
            >
              {scene.label}
            </button>
          ))}
          <button
            className="btn-primary"
            disabled={isLoading}
            onClick={fetchState}
          >
            Rafraîchir
          </button>
        </div>
      </header>

      {isLoading && <p>Chargement de la simulation...</p>}

      {!isLoading && !hasLights && (
        <p>Aucun luminaire simulé. Vérifiez l'API backend.</p>
      )}

      <div className="dali-grid">
        {lights.map((light) => (
          <article
            key={light.id}
            className={`lamp lamp-${light.state.toLowerCase()}`}
          >
            <header>
              <h3>{light.name}</h3>
              <span>{light.state}</span>
            </header>
            <div className="lamp-body">
              <label htmlFor={`lamp-${light.id}`}>Luminosité</label>
              <input
                id={`lamp-${light.id}`}
                type="range"
                min="0"
                max="100"
                value={light.brightness}
                onChange={(event) =>
                  updateLight(light.id, {
                    brightness: parseInt(event.target.value, 10),
                  })
                }
              />
              <div className="lamp-actions">
                <button onClick={() => updateLight(light.id, { state: "ON" })}>
                  ON
                </button>
                <button
                  onClick={() => updateLight(light.id, { state: "OFF" })}
                >
                  OFF
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
