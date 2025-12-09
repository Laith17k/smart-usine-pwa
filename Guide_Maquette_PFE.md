# Guide de Réalisation Maquette PFE (Smart Factory)

Ce guide détaille le matériel nécessaire et l'architecture technique pour réaliser une maquette physique connectée à votre application "Smart Usine PWA".

## 1. Architecture du Système

Le système repose sur une architecture hybride **Web + Embarqué** :

```mermaid
graph TD
    User[Utilisateur (Tablette/Autre PC)] -- WiFi/HTTP --> PC[Votre PC (Serveur Node.js)]
    PC -- USB/Série --> Arduino[Arduino Mega (Contrôleur IO)]
    
    subgraph "Maquette Physique"
        Arduino -->|PWM| LED_DALI[LEDs (Simulant DALI)]
        Arduino -->|Digital| Relais_Moteurs[Relais/Drivers Moteurs]
        Arduino -->|Analog/I2C| Capteurs[Capteurs T°/Hum/Energy]
    end
```

### Rôle des Composants
- **Application React (Tablette/Autre PC)** : Interface de contrôle (IHM/SCADA). Vous pouvez vous connecter depuis n'importe quel appareil sur le même réseau WiFi.
- **Serveur Node.js (Votre PC)** : Héberge l'application, gère la base de données, et communique avec le matériel via le port Série USB.
- **Arduino Mega** : Exécute les ordres bas niveau (allumer LED, lire capteur) et renvoie les états au serveur.

> **💡 Avantage de cette approche** : Pas besoin d'acheter de Raspberry Pi ! Vous utilisez votre PC de développement comme serveur. C'est parfait pour une soutenance PFE.

---

## 2. Liste du Matériel (Bill of Materials)

### Cœur du Système
| Composant | Quantité | Usage | Prix Approx. |
| :--- | :---: | :--- | :---: |
| **Votre PC/Laptop** | 1 | Serveur central (vous l'avez déjà !) | **0 DT** |
| **Arduino Mega 2560** | 1 | Gestion des nombreuses entrées/sorties (Production, Éclairage). | ~80 DT |
| **Câble USB A-B** | 1 | Connexion PC <-> Arduino. | ~10 DT |

**Total Cœur : ~90 DT** au lieu de ~500 DT avec Raspberry Pi !

### Éclairage (Zone DALI & KNX)
| Composant | Quantité | Usage |
| :--- | :---: | :--- |
| **LEDs 5mm (Blanches)** | ~50 | Représentent les lampes des ateliers. |
| **Résistances 220Ω** | ~50 | Protection des LEDs. |
| **Module PCA9685** | 2-3 | **Indispensable** pour contrôler ~50 LEDs en variation (PWM) via I2C. L'Arduino n'a pas assez de pins PWM. |

### Production & Moteurs
| Composant | Quantité | Usage |
| :--- | :---: | :--- |
| **Moteurs CC (Petits)** | 4-5 | Simulent les tapis roulants/machines (Broyage, Extrusion). |
| **Driver Moteur L298N** | 2-3 | Pour piloter les moteurs (L'Arduino ne peut pas les alimenter direct). |
| **LEDs RGB** | 5 | Indicateurs d'état machine (Vert=OK, Rouge=Panne, Orange=Attente). |

### Capteurs & Énergie
| Composant | Quantité | Usage |
| :--- | :---: | :--- |
| **DHT22** | 2 | Température et Humidité (Ateliers). |
| **Capteur de Courant ACS712** | 1 | Mesure de consommation (simulée ou réelle sur un moteur). |
| **Boutons Poussoirs** | 5 | Simulation pannes / Arrêt d'urgence physique. |

### Alimentation & Divers
- **Alimentation 5V 5-10A** : Pour alimenter les LEDs et les modules (l'Arduino est alimenté par USB depuis votre PC).
- **Breadboards / PCB** : Pour le montage.
- **Fils de connexion (Dupont)**.

> **💰 Budget Total Estimé** : ~300-400 DT (au lieu de 700-800 DT avec Raspberry Pi)

---

## 3. Implémentation Technique

### A. Code Arduino (Firmware)
L'Arduino doit écouter le port Série pour recevoir des commandes JSON simple.

```cpp
#include <ArduinoJson.h> // Installer via Library Manager

void setup() {
  Serial.begin(115200);
  // Initialiser Pins
}

void loop() {
  if (Serial.available()) {
    // Lire la commande: { "type": "light", "id": 5, "val": 255 }
    StaticJsonDocument<200> doc;
    deserializeJson(doc, Serial);
    
    const char* type = doc["type"];
    
    if (strcmp(type, "light") == 0) {
       int id = doc["id"];
       int val = doc["val"];
       // Commande vers PWM PCA9685 ou Pin
       setLight(id, val); 
    }
  }
}
```

### B. Adaptation du Serveur Node.js
Dans votre code actuel (`server/src/services/dali.service.ts`), remplacez la logique "simulée" par l'envoi Série.

**Installer SerialPort :**
```bash
npm install serialport
```

**Exemple d'intégration :**
```typescript
import { SerialPort } from 'serialport';

// Sur Windows, le port sera COM3, COM4, etc. (vérifier dans Gestionnaire de périphériques)
const port = new SerialPort({ path: 'COM3', baudRate: 115200 });

// Dans votre méthode setLampValue
setLampValue(zoneId: string, lampId: string, value: number) {
    // ... logique existante de mise à jour mémoire ...

    // Envoi à la maquette
    const command = JSON.stringify({ type: 'light', id: lampId, val: value });
    port.write(command + '\n');
}
```

> **💡 Astuce** : Pour trouver le bon port COM sur Windows, ouvrez le **Gestionnaire de périphériques** → **Ports (COM et LPT)** et cherchez "Arduino Mega".

---

## 4. Étapes de Construction

1.  **Structure** : Construisez la maquette physique (bois/carton plume) représentant l'usine.
2.  **Câblage** : Reliez les LEDs aux modules PCA9685, et les modules à l'Arduino (Pins SDA/SCL).
3.  **Test Unitaire** : Faites clignoter une LED via un simple sketch Arduino.
4.  **Connexion** : Branchez l'Arduino à votre PC via USB.
5.  **Intégration** : Ajoutez le code `serialport` dans votre projet Node.js (voir section 3.B).
6.  **Test** : Lancez `npm run dev` sur votre PC et testez le contrôle des LEDs depuis l'interface web.
7.  **Démonstration** : Le jour de la soutenance, connectez une tablette au WiFi de votre PC (créez un point d'accès WiFi si nécessaire) pour montrer le contrôle à distance.

> **📱 Astuce pour la démo** : Activez le partage de connexion WiFi sur votre PC pour que la tablette puisse accéder à `http://192.168.x.x:3000`

---

## 5. Astuces pour le PFE
-   **Alimentation séparée** : N'alimentez JAMAIS les moteurs via le 5V de l'Arduino. Utilisez une source externe (Alim 5V ou 12V).
-   **Propreté** : Cachez les fils sous la maquette pour un rendu professionnel.
-   **Mode Démo** : Prévoyez un bouton physique "Démo" sur la maquette qui lance une séquence automatique (lumières qui s'allument, moteurs qui tournent) pour le jour de la soutenance.
