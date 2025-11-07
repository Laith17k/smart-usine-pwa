// frontend/src/services/lightingService.js

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "http://localhost:3001";
const DALI_URL = `${API_BASE_URL}/api/lighting/dali`;

/** Vérifie la santé du module DALI */
export async function getDaliHealth() {
  try {
    const res = await fetch(`${DALI_URL}/health`);
    if (!res.ok) throw new Error("Erreur lors de la récupération du statut DALI");
    const data = await res.json();
    console.log("[DALI] health:", data);
    return data;
  } catch (err) {
    console.error("[DALI] Erreur health:", err);
    return { ok: false, devices: 0, groups: 0, scenes: 0 };
  }
}

/** Active ou désactive un module */
export async function toggleDevice(deviceId) {
  try {
    const res = await fetch(`${DALI_URL}/device/${deviceId}/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    console.log(`[DALI] toggleDevice ${deviceId}:`, data);
    return data;
  } catch (err) {
    console.error("[DALI] Erreur toggleDevice:", err);
    return { ok: false };
  }
}

/** Réglage de la luminosité globale */
export async function setBrightness(level) {
  try {
    const res = await fetch(`${DALI_URL}/brightness`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ level }),
    });
    const data = await res.json();
    console.log(`[DALI] setBrightness ${level}%:`, data);
    return data;
  } catch (err) {
    console.error("[DALI] Erreur setBrightness:", err);
    return { ok: false };
  }
}
const API_URL = 'http://localhost:3001/api/dali';

export async function getAllLights() {
  const response = await fetch(`${API_URL}/lights`);
  const data = await response.json();
  return data.lights;
}

export async function updateLight(id, updates) {
  const response = await fetch(`${API_URL}/lights/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  const data = await response.json();
  return data.light;
}

export async function applyScene(sceneName) {
  const response = await fetch(`${API_URL}/scenes/${sceneName}`, {
    method: 'POST'
  });
  const data = await response.json();
  return data.lights;
}

export async function getStatistics() {
  const response = await fetch(`${API_URL}/statistics`);
  const data = await response.json();
  return data.statistics;
}
