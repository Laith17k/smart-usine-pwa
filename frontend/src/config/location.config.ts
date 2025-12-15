/**
 * Configuration de la localisation pour le calcul automatique
 * des heures de lever et coucher du soleil
 *
 * Modifiez les coordonnées selon votre emplacement géographique
 */

export interface LocationConfig {
    latitude: number;
    longitude: number;
    name: string;
}

// Configuration par défaut - Tunis, Tunisie
export const LOCATION_CONFIG: LocationConfig = {
    latitude: 36.8065,
    longitude: 10.1815,
    name: 'Tunis, Tunisie'
};

/**
 * Exemples de coordonnées pour d'autres villes :
 *
 * Sfax, Tunisie:
 *   latitude: 34.7406
 *   longitude: 10.7603
 *
 * Sousse, Tunisie:
 *   latitude: 35.8256
 *   longitude: 10.6369
 *
 * Bizerte, Tunisie:
 *   latitude: 37.2746
 *   longitude: 9.8739
 *
 * Pour trouver vos coordonnées :
 * 1. Allez sur https://www.latlong.net/
 * 2. Entrez le nom de votre ville
 * 3. Copiez les coordonnées latitude/longitude
 */
