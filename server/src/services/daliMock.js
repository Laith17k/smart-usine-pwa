// server/src/services/daliMock.js
// Simulateur complet pour le bus DALI (Digital Addressable Lighting Interface)

const baseLights = [
  { id: 1, name: "Ligne A - Poste 1", zone: "Assemblage", brightness: 85, powerRating: 48 },
  { id: 2, name: "Ligne A - Poste 2", zone: "Assemblage", brightness: 75, powerRating: 48 },
  { id: 3, name: "Ligne B - Conditionnement", zone: "Conditionnement", brightness: 60, powerRating: 42 },
  { id: 4, name: "Qualite - Inspection", zone: "Qualite", brightness: 45, powerRating: 38 },
  { id: 5, name: "Maintenance Atelier", zone: "Maintenance", brightness: 30, powerRating: 32 },
  { id: 6, name: "Maintenance Stock", zone: "Maintenance", brightness: 0, state: "off", powerRating: 32 },
  { id: 7, name: "Stockage Nord", zone: "Stockage", brightness: 55, powerRating: 34 },
  { id: 8, name: "Stockage Sud", zone: "Stockage", brightness: 65, powerRating: 34 }
];

const scenes = {
  production: {
    key: "production",
    name: "Production",
    description: "Tous les postes critiques a pleine intensite.",
    brightness: 90,
    state: "on",
    zones: {
      Assemblage: { brightness: 95 },
      Conditionnement: { brightness: 85 },
      Qualite: { brightness: 80 },
      Maintenance: { brightness: 60 },
      Stockage: { brightness: 70 }
    }
  },
  maintenance: {
    key: "maintenance",
    name: "Maintenance",
    description: "Focus sur les zones techniques.",
    brightness: 55,
    zones: {
      Assemblage: { brightness: 40 },
      Maintenance: { brightness: 75 },
      Stockage: { brightness: 40 }
    }
  },
  economie: {
    key: "economie",
    name: "Economie",
    description: "Mode reduit nocturne.",
    brightness: 35,
    zones: {
      Assemblage: { brightness: 30 },
      Conditionnement: { brightness: 25 },
      Qualite: { brightness: 20 },
      Stockage: { brightness: 25 }
    }
  },
  off: {
    key: "off",
    name: "Arret complet",
    description: "Extinction generale.",
    brightness: 0,
    state: "off"
  }
};

const clamp = (value, min = 0, max = 100) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return min;
  return Math.min(Math.max(numeric, min), max);
};

const toPower = (rating, brightness) => Number((rating * (brightness / 100)).toFixed(1));
const randRange = (min, max) => Number((Math.random() * (max - min) + min).toFixed(1));

const buildLight = (light) => {
  const brightness = clamp(light.brightness ?? 60);
  const state = light.state ?? (brightness > 0 ? "on" : "off");
  const normalized = {
    id: light.id,
    name: light.name,
    zone: light.zone,
    address: light.address ?? `0x${light.id.toString(16).padStart(2, "0")}`,
    driver: light.driver ?? "DALI-105",
    powerRating: light.powerRating ?? 40,
    defaultBrightness: light.defaultBrightness ?? Math.max(brightness, 40),
    brightness: state === "on" ? brightness : 0,
    state,
    temperature: light.temperature ?? randRange(24, 32),
    scene: null,
    lastCommand: "boot",
    updatedAt: Date.now()
  };

  normalized.powerConsumption = toPower(
    normalized.powerRating,
    normalized.state === "on" ? normalized.brightness : 0
  );
  return normalized;
};

const lights = baseLights.map(buildLight);

const cloneLight = (light) => ({ ...light });
const findLight = (id) => lights.find((light) => light.id === Number(id));

const touchLight = (light, command) => {
  light.updatedAt = Date.now();
  light.lastCommand = command;
};

const refreshPower = (light) => {
  light.powerConsumption = toPower(
    light.powerRating,
    light.state === "on" ? light.brightness : 0
  );
};

export function getAllLights() {
  return lights.map(cloneLight);
}

export function getLightById(id) {
  const light = findLight(id);
  return light ? cloneLight(light) : null;
}

export function toggleLight(id, turnOn) {
  const light = findLight(id);
  if (!light) return null;

  const shouldTurnOn = typeof turnOn === "boolean" ? turnOn : light.state !== "on";
  light.state = shouldTurnOn ? "on" : "off";
  light.brightness = shouldTurnOn ? light.brightness || light.defaultBrightness : 0;
  touchLight(light, "toggle");
  refreshPower(light);
  return cloneLight(light);
}

export function setBrightness(id, brightness) {
  const light = findLight(id);
  if (!light) return null;

  const value = clamp(brightness);
  light.brightness = value;
  light.state = value === 0 ? "off" : "on";
  touchLight(light, "brightness");
  refreshPower(light);
  return cloneLight(light);
}

export function updateLight(id, updates = {}) {
  const light = findLight(id);
  if (!light) return null;

  let newBrightness =
    typeof updates.brightness === "number" ? clamp(updates.brightness) : light.brightness;
  let newState = light.state;

  if (typeof updates.state === "string") {
    newState = updates.state === "on" ? "on" : "off";
  }
  if (typeof updates.on === "boolean") {
    newState = updates.on ? "on" : "off";
  }
  if (newBrightness === 0 && newState === "on") {
    newBrightness = light.defaultBrightness;
  }
  if (newState === "off") {
    newBrightness = 0;
  }

  light.state = newState;
  light.brightness = newBrightness;
  touchLight(light, "update");
  refreshPower(light);
  return cloneLight(light);
}

export function setGlobalBrightness(level) {
  const value = clamp(level);
  lights.forEach((light) => {
    light.brightness = value;
    light.state = value === 0 ? "off" : "on";
    light.scene = null;
    touchLight(light, "global-brightness");
    refreshPower(light);
  });
  return getAllLights();
}

export function applyScene(sceneName) {
  const key = sceneName?.toLowerCase();
  const scene = scenes[key];
  if (!scene) return null;

  lights.forEach((light) => {
    const zonePreset = scene.zones?.[light.zone];
    const brightness = clamp(zonePreset?.brightness ?? scene.brightness ?? light.defaultBrightness);
    const state =
      zonePreset?.state ??
      scene.state ??
      (brightness === 0 ? "off" : "on");

    light.scene = key;
    light.state = state;
    light.brightness = state === "off" ? 0 : brightness;
    touchLight(light, `scene:${key}`);
    refreshPower(light);
  });

  return {
    scene: {
      key: scene.key,
      name: scene.name,
      description: scene.description
    },
    lights: getAllLights()
  };
}

export function getStatistics() {
  const totalDevices = lights.length;
  const activeDevices = lights.filter((light) => light.state === "on").length;
  const avgBrightness = totalDevices
    ? Math.round(lights.reduce((sum, light) => sum + light.brightness, 0) / totalDevices)
    : 0;
  const totalPower = Number(
    lights.reduce((sum, light) => sum + light.powerConsumption, 0).toFixed(1)
  );
  const zones = lights.reduce((acc, light) => {
    acc[light.zone] = (acc[light.zone] || 0) + 1;
    return acc;
  }, {});

  return {
    totalDevices,
    activeDevices,
    avgBrightness,
    totalPower,
    zones,
    updatedAt: Date.now()
  };
}

export function getHealth() {
  const stats = getStatistics();
  return {
    ok: true,
    devices: stats.totalDevices,
    activeDevices: stats.activeDevices,
    scenes: Object.keys(scenes).length,
    updatedAt: stats.updatedAt
  };
}

export function listScenes() {
  return Object.values(scenes).map(({ key, name, description }) => ({
    key,
    name,
    description
  }));
}

export function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default {
  getAllLights,
  getLightById,
  toggleLight,
  setBrightness,
  setGlobalBrightness,
  updateLight,
  applyScene,
  listScenes,
  getStatistics,
  getHealth,
  delay
};

if (typeof module !== "undefined") {
  module.exports = {
    getAllLights,
    getLightById,
    toggleLight,
    setBrightness,
    setGlobalBrightness,
    updateLight,
    applyScene,
    listScenes,
    getStatistics,
    getHealth,
    delay
  };
}
