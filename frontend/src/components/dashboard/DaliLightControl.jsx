import React, { useEffect, useState } from "react";
import "./DaliLightControl.css";
import { getLights, setLight, applyScene } from "../../services/lightingService";

export default function DaliLightControl() {
  const [lights, setLights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scene, setScene] = useState(null);

  const fetchLights = async () => {
    setLoading(true);
    try {
      const data = await getLights();
      setLights(data);
    } catch (err) {
      console.error("[DALI] Erreur de chargement :", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleLight = async (id, newState) => {
    try {
      await setLight(id, { state: newState });
      fetchLights();
    } catch (err) {
      console.error("[DALI] Erreur de bascule :", err);
    }
  };

  const changeBrightness = async (id, brightness) => {
    try {
      await setLight(id, { brightness: parseInt(brightness, 10) });
      fetchLights();
    } catch (err) {
      console.error("[DALI] Erreur de luminosité :", err);
    }
  };

  const handleScene = async (sceneId) => {
    try {
      await applyScene(sceneId);
      setScene(sceneId);
      fetchLights();
    } catch (err) {
      console.error("[DALI] Erreur de scène :", err);
    }
  };

  useEffect(() => {
    fetchLights();
  }, []);

  if (loading) {
    return <div className="dali-loading">Chargement des lumières...</div>;
  }

  return (
    <div className="dali-panel">
      <header className="dali-header">
        <h2>Contrôle DALI</h2>
        <div className="scene-buttons">
          <button onClick={() => handleScene(1)}>💡 100%</button>
          <button onClick={() => handleScene(2)}>🌆 50%</button>
          <button onClick={() => handleScene(3)}>🌙 OFF</button>
          <button className="refresh" onClick={fetchLights}>
            🔄 Rafraîchir
          </button>
        </div>
      </header>

      <section className="dali-grid">
        {lights.map((light) => (
          <div
            key={light.id}
            className={`dali-card ${light.state === "ON" ? "on" : "off"}`}
          >
            <div className="card-header">
              <h3>{light.name}</h3>
              <span className={`status ${light.state.toLowerCase()}`}>
                {light.state}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={light.brightness}
              onChange={(e) => changeBrightness(light.id, e.target.value)}
            />

            <div className="actions">
              <button onClick={() => toggleLight(light.id, "ON")}>ON</button>
              <button onClick={() => toggleLight(light.id, "OFF")}>OFF</button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
