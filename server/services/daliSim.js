// Simulation DALI robuste

let lights = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  name: `Luminaire ${i + 1}`,
  state: Math.random() > 0.5 ? "ON" : "OFF",
  brightness: Math.floor(Math.random() * 100),
}));

export function getDaliState() {
  const active = lights.filter(l => l.state === "ON");
  const total = lights.length || 1;

  // consommation simulée ~ kWh (valeur indicative)
  const consommation = active.reduce((a, l) => a + l.brightness * 0.12, 0); 
  const avgBrightness = Math.round(lights.reduce((a, l) => a + l.brightness, 0) / total);

  return {
    lights,
    consommation: Number(consommation.toFixed(2)),
    luminosite: avgBrightness,
  };
}

export function setDaliLight(id, { state, brightness }) {
  const light = lights.find(l => l.id === Number(id));
  if (!light) return null;
  if (state !== undefined) light.state = state === "ON" ? "ON" : "OFF";
  if (brightness !== undefined) {
    const b = Number(brightness);
    light.brightness = Math.max(0, Math.min(100, Number.isFinite(b) ? b : 0));
  }
  return light;
}

export function applyScene(scene) {
  const s = String(scene).toLowerCase();
  if (s === "1" || s === "production")      lights.forEach(l => { l.state = "ON";  l.brightness = 100; });
  else if (s === "2" || s === "maintenance") lights.forEach(l => { l.state = "ON";  l.brightness = 60;  });
  else if (s === "3" || s === "eco")         lights.forEach(l => { l.state = "ON";  l.brightness = 30;  });
  else if (s === "4" || s === "off")         lights.forEach(l => { l.state = "OFF"; l.brightness = 0;   });

  return getDaliState();
}

// Variation douce pour rendre la simulation vivante
setInterval(() => {
  lights.forEach(l => {
    if (l.state === "ON") {
      l.brightness = Math.max(0, Math.min(100, l.brightness + (Math.random() * 10 - 5)));
    }
  });
}, 5000);
