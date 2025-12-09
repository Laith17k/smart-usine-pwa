# Smart Usine PWA - Supervision Industrielle Intelligente

Application web progressive (PWA) de supervision et contrôle pour usine intelligente avec support DALI, KNX, MQTT, et intégration Arduino pour maquette physique.

## Table des Matières

- [Caractéristiques](#caractéristiques)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Utilisation](#utilisation)
- [Intégration Arduino](#intégration-arduino)
- [API Documentation](#api-documentation)
- [Développement](#développement)
- [Déploiement](#déploiement)

## Caractéristiques

### Gestion de l'Éclairage
- Contrôle DALI (Digital Addressable Lighting Interface)
- Intégration KNX avec export ETS
- Contrôle individuel et groupé des luminaires
- Scénarios d'éclairage programmables
- Détection de présence et contrôle automatique

### Supervision de Production
- Monitoring en temps réel des lignes de production
- Suivi des performances (OEE, TRS)
- Gestion des arrêts et pannes
- Alertes et notifications
- Historique de production

### Gestion de l'Énergie
- Monitoring de consommation en temps réel
- Analyse des coûts énergétiques
- Graphiques et rapports
- Détection d'anomalies
- Optimisation énergétique

### Système d'Alarmes
- Gestion centralisée des alarmes
- Niveaux de criticité (Critical, High, Medium, Low)
- Acquittement et suivi
- Historique et reporting
- Notifications en temps réel via WebSocket

### Sécurité
- Authentification JWT
- Vérification par email
- Rate limiting
- Protection CSRF
- Validation des entrées avec Zod
- Headers de sécurité (Helmet)

### PWA Features
- Installation sur appareils mobiles/tablettes
- Mode hors ligne
- Mise en cache intelligente
- Notifications push
- Optimisé pour tablettes industrielles

## Architecture

```
smart-usine-pwa/
├── frontend/               # Application React + TypeScript
│   ├── src/
│   │   ├── components/    # Composants React
│   │   ├── pages/         # Pages de l'application
│   │   ├── store/         # State management (Zustand)
│   │   ├── hooks/         # Custom hooks
│   │   └── context/       # Contexts React
│   └── public/            # Assets statiques
│
├── server/                # Backend Node.js + TypeScript
│   ├── src/
│   │   ├── api/          # Routes API
│   │   ├── services/     # Services métier
│   │   ├── middleware/   # Middleware Express
│   │   ├── config/       # Configuration
│   │   └── utils/        # Utilitaires
│   └── exports/          # Fichiers d'export (ETS, CSV)
│
└── docs/                 # Documentation
```

### Stack Technique

**Frontend:**
- React 18 + TypeScript
- Vite (Build tool)
- TailwindCSS (Styling)
- Zustand (State management)
- Socket.io-client (WebSocket)
- Recharts (Graphiques)
- React Router (Navigation)
- Lucide React (Icons)

**Backend:**
- Node.js + TypeScript
- Express (Server)
- Socket.io (WebSocket)
- JWT (Authentification)
- Zod (Validation)
- Helmet (Sécurité)
- Morgan (Logging)
- Nodemailer (Email)

**Protocoles Industriels:**
- DALI (Simulation)
- KNX (Simulation + Export ETS)
- MQTT (Broker externe ou interne)
- SerialPort (Arduino)

## Installation

### Prérequis

- Node.js >= 20.0.0
- npm >= 9.0.0
- Git

### Installation Rapide

```bash
# Cloner le repository
git clone <repository-url>
cd smart-usine-pwa

# Installer toutes les dépendances (frontend + backend)
npm run install:all

# Copier les fichiers d'environnement
cp server/.env.example server/.env
cp frontend/.env.example frontend/.env

# Éditer les fichiers .env avec vos configurations
```

## Configuration

### Backend Configuration (server/.env)

```env
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:4001

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Email (pour vérification)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password

# Arduino (optionnel - laissez vide pour mode simulation)
ARDUINO_PORT=
# Windows: COM3, COM4
# Linux/Mac: /dev/ttyUSB0, /dev/ttyACM0
```

### Frontend Configuration (frontend/.env)

```env
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
VITE_APP_NAME=Smart Usine
```

## Utilisation

### Développement

```bash
# Lancer frontend + backend en parallèle
npm run dev

# Ou séparément:
npm --prefix server run dev
npm --prefix frontend run dev
```

L'application sera accessible à:
- Frontend: http://localhost:4001
- Backend API: http://localhost:3000

### Build Production

```bash
# Build frontend + backend
npm run build

# Démarrer en production
cd server && npm start
```

### Comptes par Défaut

Créez un compte via l'interface de signup. La vérification par email peut être configurée ou désactivée en développement.

## Intégration Arduino

### Matériel Requis

Pour connecter une maquette physique (voir `Guide_Maquette_PFE.md` pour les détails):

- Arduino Mega 2560
- LEDs pour simulation DALI
- Module PCA9685 (contrôle PWM)
- Capteurs (DHT22, ACS712)
- Moteurs + Drivers L298N

### Configuration Arduino

1. Installez l'Arduino IDE
2. Installez la bibliothèque ArduinoJson
3. Uploadez le sketch (voir `docs/arduino-sketch.ino`)
4. Trouvez le port COM (Windows) ou /dev/tty* (Linux/Mac)
5. Configurez `ARDUINO_PORT` dans `.env`

### Communication Série

Format des commandes (JSON):

```json
// Commande lumière
{"type": "light", "id": 5, "value": 255}

// Commande moteur
{"type": "motor", "id": 1, "value": 180}

// Demande lecture capteur
{"type": "sensor", "id": "temperature", "action": "read"}
```

Le service Arduino dans le backend gère automatiquement:
- Connexion/déconnexion
- Reconnexion automatique
- Mode simulation si pas de matériel
- Parsing des données capteurs

## API Documentation

### Authentification

```bash
# Register
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}

# Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

# Verify Email
POST /api/auth/verify
{
  "email": "user@example.com",
  "code": "123456"
}
```

### Éclairage

```bash
# Obtenir état des zones
GET /api/lighting/zones

# Contrôler une lampe
POST /api/lighting/zones/:zoneId/lamps/:lampId
{
  "value": 75
}

# Export ETS (KNX)
GET /api/lighting/export/ets
```

### Production

```bash
# Obtenir état des lignes
GET /api/production/lines

# Démarrer une ligne
POST /api/production/lines/:lineId/start

# Arrêter une ligne
POST /api/production/lines/:lineId/stop
```

### Alarmes

```bash
# Obtenir les alarmes
GET /api/alarms?acknowledged=false&severity=critical

# Acquitter une alarme
POST /api/alarms/:alarmId/acknowledge
```

### WebSocket Events

```javascript
// Client
socket.on('alarm:new', (alarm) => { /* ... */ });
socket.on('energy:update', (data) => { /* ... */ });
socket.on('production:update', (data) => { /* ... */ });
socket.on('lighting:update', (data) => { /* ... */ });
```

## Développement

### Structure des Services

Les services backend suivent une architecture modulaire:

- `dali.service.ts` - Gestion protocole DALI
- `knx.service.ts` - Gestion protocole KNX
- `mqtt.service.ts` - Client MQTT
- `arduino.service.ts` - Communication série
- `realtime.gateway.ts` - WebSocket
- `alarm.service.ts` - Gestion alarmes

### Ajout de Fonctionnalités

1. Créer un nouveau service dans `server/src/services/`
2. Créer les routes dans `server/src/api/`
3. Ajouter les composants React dans `frontend/src/components/`
4. Mettre à jour le store Zustand si nécessaire

### Linting

```bash
# Lint tout le projet
npm run lint

# Lint seulement frontend ou backend
npm --prefix frontend run lint
npm --prefix server run lint
```

## Déploiement

### Production Checklist

- [ ] Changer `JWT_SECRET` en production
- [ ] Configurer les CORS correctement
- [ ] Activer HTTPS
- [ ] Configurer le serveur email
- [ ] Optimiser les images PWA
- [ ] Tester mode offline
- [ ] Configurer les logs en production
- [ ] Setup monitoring (optionnel)

### Déploiement sur VPS

```bash
# Build
npm run build

# Copier sur serveur
scp -r dist/ user@server:/var/www/smart-usine

# Sur le serveur
cd /var/www/smart-usine
npm install --production
pm2 start server/dist/index.js --name smart-usine

# Nginx config
server {
    listen 80;
    server_name smartusine.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
    }
}
```

## Tests

```bash
# À venir
npm run test
```

## Contributeurs

- Votre Nom - Développeur Principal

## Licence

Propriétaire - Projet de Fin d'Études

## Support

Pour toute question, consultez la documentation dans le dossier `docs/` ou contactez l'équipe de développement.

---

Développé avec ❤️ pour l'industrie 4.0
