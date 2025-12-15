const API = process.env.API_URL || "http://localhost:3001";

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`[lightingService] ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function getLights() {
  try { return await request("/api/dali/lights"); }
  catch (_) { const s = await request("/api/dali/state"); return s?.lights ?? []; }
}
export async function getState() { return request("/api/dali/state"); }
export async function getStatistics() {
  try { return await request("/api/dali/statistics"); }
  catch (_) {
    const s = await getState();
    const lights = s?.lights ?? [];
    const totalLights = lights.length;
    const activeLights = lights.filter(l => l.state === "ON").length;
    const avgBrightness = totalLights ? Math.round(lights.reduce((a, l) => a + l.brightness, 0) / totalLights) : 0;
    const consumption = Number((s?.consommation ?? activeLights * 12.5).toFixed?.(2) ?? 0);
    return { totalLights, activeLights, avgBrightness, consumption };
  }
}
export function setLight(id, changes) { return request("/api/dali/set", { method: "POST", body: { id, ...changes } }); }
export function applyScene(scene) { return request(`/api/dali/scene/${scene}`, { method: "POST" }); }

export default { getLights, getState, getStatistics, setLight, applyScene };
