# Quick Start - Smart Usine PWA

Démarrez en 5 minutes! 🚀

## Installation Rapide

```bash
# 1. Installer les dépendances
npm run install:all

# 2. Copier les fichiers de configuration
cp server/.env.example server/.env
cp frontend/.env.example frontend/.env

# 3. Démarrer l'application
npm run dev
```

C'est tout! L'application est accessible à:
- **Frontend**: http://localhost:4001
- **Backend API**: http://localhost:3000

## Premier Compte

1. Ouvrez http://localhost:4001
2. Cliquez sur "S'inscrire"
3. Créez votre compte
4. Connectez-vous

## Fonctionnalités Disponibles

### 🏭 Supervision Industrielle
- Dashboard en temps réel
- Monitoring production
- Gestion alarmes
- Analyse énergétique

### 💡 Contrôle d'Éclairage
- Contrôle DALI individuel/groupé
- Support KNX avec export ETS
- Scénarios programmables
- Détection de présence

### 📊 Analytics
- Graphiques temps réel
- Rapports de production
- Analyse consommation
- Export de données

### 🔌 Arduino (Optionnel)
- Branchez votre Arduino Mega
- Trouvez le port COM (Gestionnaire de périphériques)
- Éditez `server/.env`:
  ```env
  ARDUINO_PORT=COM3
  ```
- Redémarrez le serveur

## Structure du Projet

```
smart-usine-pwa/
├── frontend/          # React + TypeScript
│   ├── src/
│   └── dist/
├── server/            # Node.js + Express
│   ├── src/
│   └── dist/
└── docs/              # Documentation
```

## Commandes Utiles

```bash
npm run dev              # Développement
npm run build            # Build production
npm run lint             # Vérifier le code
npm run clean            # Nettoyage
```

## Besoin d'Aide?

- 📖 [README complet](README.md)
- 🔧 [Guide d'installation](docs/INSTALLATION.md)
- 🌐 [Documentation API](docs/API.md)
- 🎨 [Guide maquette PFE](Guide_Maquette_PFE.md)
- ✨ [Améliorations v2.0](docs/ENHANCEMENTS.md)

## Support

Problème? Vérifiez:
1. Node.js >= 20.0.0 installé
2. Ports 3000 et 4001 disponibles
3. Fichiers `.env` configurés
4. Console du serveur pour les erreurs

Bon développement! 💪
