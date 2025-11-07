// server/services/daliMock.js
// Simulateur DALI (Digital Addressable Lighting Interface)
// Compatible avec ES Modules ("type": "module") ou CommonJS (require)

const lights = [
  { id: 1, name: 'Lampe 1', status: 'on', brightness: 90 },
  { id: 2, name: 'Lampe 2', status: 'off', brightness: 0 },
  { id: 3, name: 'Lampe 3', status: 'on', brightness: 60 },
  { id: 4, name: 'Lampe 4', status: 'off', brightness: 0 },
];

/**
 * Récupère l’état de toutes les lampes.
 */
export function getAllLights() {
  return lights;
}

/**
 * Récupère une lampe par ID.
 * @param {number} id - Identifiant de la lampe
 */
export function getLightById(id) {
  return lights.find(light => light.id === Number(id));
}

/**
 * Allume ou éteint une lampe.
 * @param {number} id - Identifiant de la lampe
 * @param {boolean} turnOn - true pour allumer, false pour éteindre
 */
export function toggleLight(id, turnOn) {
  const light = getLightById(id);
  if (!light) return null;

  light.status = turnOn ? 'on' : 'off';
  light.brightness = turnOn ? 100 : 0;
  return light;
}

/**
 * Ajuste la luminosité d’une lampe.
 * @param {number} id - Identifiant de la lampe
 * @param {number} brightness - Valeur entre 0 et 100
 */
export function setBrightness(id, brightness) {
  const light = getLightById(id);
  if (!light) return null;

  const value = Math.max(0, Math.min(100, brightness));
  light.brightness = value;
  light.status = value > 0 ? 'on' : 'off';
  return light;
}

/**
 * Simule un délai de réponse réseau (optionnel).
 */
export function delay(ms = 300) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ✅ Export pour compatibilité CommonJS et ESM
export default {
  getAllLights,
  getLightById,
  toggleLight,
  setBrightness,
  delay
};

// Si tu utilises require() au lieu de import
if (typeof module !== 'undefined') {
  module.exports = {
    getAllLights,
    getLightById,
    toggleLight,
    setBrightness,
    delay
  };
}
