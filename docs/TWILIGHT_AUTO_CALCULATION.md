# Calcul Automatique des Heures de Lever/Coucher du Soleil

## 📋 Aperçu

Le composant **Éclairage Extérieur** calcule maintenant automatiquement les heures de lever et coucher du soleil en fonction de votre localisation géographique et de la date actuelle.

Les heures s'ajustent **automatiquement selon les saisons** :
- ☀️ En été : journées plus longues
- 🌙 En hiver : journées plus courtes

## ⏰ Décalage Intelligent de ±2 Heures

Pour assurer une meilleure visibilité et une sécurité maximale, l'éclairage extérieur utilise un **décalage de sécurité** :

- 🔆 **Allumage** : 2 heures **AVANT** le coucher du soleil
- 🔅 **Extinction** : 2 heures **APRÈS** le lever du soleil

**Exemple** :
- Coucher du soleil réel : 18:45
- **Allumage des lampes : 16:45** ✅
- Lever du soleil réel : 06:30
- **Extinction des lampes : 08:30** ✅

Cela garantit que l'usine est toujours bien éclairée, même pendant le crépuscule et l'aube.

## ✨ Nouvelles Fonctionnalités

### Avant ❌
- Boutons manuels "Définir lever" et "Définir coucher"
- Heures fixes toute l'année
- Nécessite une mise à jour manuelle régulière

### Maintenant ✅
- **Calcul automatique** basé sur la localisation
- **Mise à jour quotidienne** automatique à minuit
- **Adaptation saisonnière** (été vs hiver)
- Aucune intervention manuelle nécessaire

## 🛠️ Technologies Utilisées

- **SunCalc** : Bibliothèque JavaScript pour calculer les positions astronomiques du soleil
- Calculs basés sur :
  - Latitude et longitude de votre localisation
  - Date et heure actuelles
  - Algorithmes astronomiques précis

## ⚙️ Configuration de la Localisation

### Fichier de Configuration

Les coordonnées géographiques sont définies dans :
```
frontend/src/config/location.config.ts
```

### Configuration par Défaut

Par défaut, la configuration est réglée sur **Tunis, Tunisie** :

```typescript
export const LOCATION_CONFIG: LocationConfig = {
    latitude: 36.8065,
    longitude: 10.1815,
    name: 'Tunis, Tunisie'
};
```

### Personnaliser Votre Localisation

#### Étape 1 : Trouver Vos Coordonnées

1. Allez sur https://www.latlong.net/
2. Entrez le nom de votre ville
3. Copiez les coordonnées latitude et longitude

#### Étape 2 : Modifier le Fichier de Configuration

Ouvrez `frontend/src/config/location.config.ts` et modifiez les valeurs :

```typescript
export const LOCATION_CONFIG: LocationConfig = {
    latitude: 34.7406,    // Votre latitude
    longitude: 10.7603,   // Votre longitude
    name: 'Sfax, Tunisie' // Nom de votre ville
};
```

#### Exemples de Villes Tunisiennes

**Sfax :**
```typescript
latitude: 34.7406
longitude: 10.7603
name: 'Sfax, Tunisie'
```

**Sousse :**
```typescript
latitude: 35.8256
longitude: 10.6369
name: 'Sousse, Tunisie'
```

**Bizerte :**
```typescript
latitude: 37.2746
longitude: 9.8739
name: 'Bizerte, Tunisie'
```

## 🔄 Mise à Jour Automatique

### Quand les heures sont-elles mises à jour ?

1. **Au chargement** : Calcul immédiat au chargement de la page
2. **À minuit** : Mise à jour automatique chaque jour à 00:01
3. **Vérification** : Contrôle toutes les minutes pour détecter le passage à minuit

### Affichage

Le composant affiche :
- ⏰ **Heure actuelle**
- ☀️ **Heure de lever du soleil** (calculée)
- 🌅 **Heure de coucher du soleil** (calculée)
- 💡 **État de la lampe** (ON la nuit / OFF le jour)
- 📅 **Prochaine mise à jour** (date de la prochaine actualisation)
- 📍 **Localisation** (nom de la ville configurée)

## 📊 Exemple de Variation Saisonnière

### Pour Tunis (36.8065°N, 10.1815°E)

**Heures astronomiques réelles :**

| Saison | Lever Réel | Coucher Réel | Durée du Jour |
|--------|------------|--------------|---------------|
| 21 Juin (Été) | ~05:10 | ~19:55 | ~14h45 |
| 21 Décembre (Hiver) | ~07:15 | ~17:15 | ~10h00 |
| 21 Mars (Printemps) | ~06:15 | ~18:30 | ~12h15 |
| 21 Septembre (Automne) | ~06:25 | ~18:40 | ~12h15 |

**Heures d'éclairage avec décalage de ±2h :**

| Saison | Extinction Lampes | Allumage Lampes | Durée Éclairage |
|--------|-------------------|-----------------|-----------------|
| 21 Juin (Été) | ~07:10 | ~17:55 | ~10h45 |
| 21 Décembre (Hiver) | ~09:15 | ~15:15 | ~6h00 |
| 21 Mars (Printemps) | ~08:15 | ~16:30 | ~8h15 |
| 21 Septembre (Automne) | ~08:25 | ~16:40 | ~8h15 |

*Ces heures sont approximatives et varient selon l'année*

> **Note** : Les lampes sont allumées pendant la nuit, donc la "Durée Éclairage" est plus courte que la "Durée du Jour" grâce au décalage intelligent de ±2h qui assure une sécurité maximale.

## 🎨 Interface Utilisateur

### Indicateurs Visuels

**Jour (entre lever et coucher) :**
- Icône soleil levant (jaune/amber)
- Badge "JOUR"
- Lampe éteinte (grise)

**Nuit (entre coucher et lever) :**
- Icône soleil couchant (indigo/violet)
- Badge "NUIT"
- Lampe allumée (jaune avec animation)

### Bannière d'Information

Une bannière bleue indique :
- 📅 "Heures calculées automatiquement selon la saison"
- Date de la prochaine mise à jour

## 🔧 Maintenance

### Vérifier que Tout Fonctionne

1. Ouvrez la page Dashboard
2. Allez dans la section "Éclairage Extérieur"
3. Vérifiez que :
   - Les heures sont affichées (pas "--:--")
   - Le nom de la ville est correct
   - L'état jour/nuit correspond à l'heure actuelle
   - La lampe s'allume/s'éteint au bon moment

### Résolution de Problèmes

**Problème** : Les heures affichent "--:--"
- **Cause** : Erreur de calcul ou coordonnées invalides
- **Solution** : Vérifier les coordonnées dans `location.config.ts`

**Problème** : Les heures semblent incorrectes
- **Cause** : Mauvaise localisation configurée
- **Solution** : Vérifier latitude/longitude et fuseau horaire du système

**Problème** : Pas de mise à jour quotidienne
- **Cause** : Page pas restée ouverte jusqu'à minuit
- **Solution** : Normal, la mise à jour se fera au prochain chargement

## 📚 Références

### Documentation SunCalc

- GitHub : https://github.com/mourner/suncalc
- Algorithmes basés sur les calculs astronomiques standard
- Précision : ±1 minute

### Heures Calculées

SunCalc calcule plusieurs événements solaires :
- **sunrise** : Lever du soleil (bord supérieur visible)
- **sunset** : Coucher du soleil (bord supérieur invisible)
- **sunriseEnd** : Fin du lever (soleil entièrement visible)
- **sunsetStart** : Début du coucher (soleil commence à disparaître)

Par défaut, nous utilisons `sunrise` et `sunset` pour les calculs.

## ⚙️ Personnalisation du Décalage Horaire

Si vous souhaitez modifier le décalage de ±2 heures :

1. Ouvrez le fichier : `frontend/src/components/dashboard/TwilightControl.tsx`
2. Trouvez la ligne : `const OFFSET_HOURS = 2;`
3. Modifiez la valeur selon vos besoins :

```typescript
// Exemples :
const OFFSET_HOURS = 0;   // Pas de décalage (heures exactes)
const OFFSET_HOURS = 0.5; // Décalage de 30 minutes
const OFFSET_HOURS = 1;   // Décalage de 1 heure
const OFFSET_HOURS = 2;   // Décalage de 2 heures (valeur actuelle) ✅
const OFFSET_HOURS = 3;   // Décalage de 3 heures (sécurité extrême)
```

**Recommandations selon le type d'installation :**
- **Usine industrielle avec sécurité maximale** : 2h (valeur actuelle) ✅
- **Usine industrielle standard** : 1h
- **Parking** : 0.5h (30 minutes)
- **Éclairage décoratif** : 0h (heures exactes)
- **Zone haute sécurité** : 3h

## 🚀 Améliorations Futures Possibles

- 🌍 Détection automatique de la localisation via l'API Geolocation
- 🌆 Ajout du crépuscule civil/nautique/astronomique
- 📱 Notifications push avant lever/coucher du soleil
- 📊 Graphique de variation des heures sur l'année
- ⚙️ Interface utilisateur pour modifier la localisation sans toucher au code
- 🎚️ Interface pour ajuster le décalage horaire dynamiquement

## 💡 Conseils

1. **Précision** : Plus votre localisation est précise, plus les heures seront exactes
2. **Fuseau horaire** : Assurez-vous que le fuseau horaire de votre système est correct
3. **Mise à jour** : Pas besoin de rafraîchir manuellement, tout est automatique
4. **Performance** : Le calcul est très léger et n'impacte pas les performances
5. **Décalage** : Le décalage de 2h assure une sécurité maximale pour un éclairage industriel extérieur

---

*Documentation mise à jour le 15 décembre 2025*
