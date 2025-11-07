# Smart Usine – PWA & API

Application complète **Smart Usine** avec :
- **Frontend** React 19 (Parcel) : PWA industrielle, routing protégé, thèmes clair/sombre, formulaires d’authentification et dashboard en temps réel (données simulées côté client).
- **Backend** Node.js / Express : endpoints REST `register`, `login`, `verify`, stockage en mémoire (démonstration), hachage `bcryptjs`, tokens `jsonwebtoken`, envoi d’email simulé dans la console.

---

## 1. Backend (`server/`)

### Installation
```bash
cd server
cp .env.example .env
npm install
```

Modifiez `JWT_SECRET` dans `.env` avant de démarrer. Optionnel : ajustez `APP_BASE_URL` pour que les liens de vérification pointent vers votre frontend.

### Lancement
```bash
npm run dev   # nodemon
# ou
npm start
```

API disponible sur `http://localhost:3001` (modifiable via `PORT`).

### Endpoints
- `POST /api/auth/register` – inscrit l’utilisateur, hash du mot de passe, token de vérification (email simulé en console)
- `POST /api/auth/login` – vérifie le mot de passe, renvoie un JWT (1 h par défaut)
- `GET /api/auth/verify/:token` – active le compte si le token est valide
- `GET /api/status` – health check
- `GET /api/metrics` – métriques instantanées simulées
- `GET /api/stream` – flux SSE (1 événement / 2 s)

---

## 2. Frontend (`frontend/`)

### Installation
```bash
cd frontend
npm install
```

### Développement
```bash
npm run dev
# http://localhost:5173 par défaut
```

### Build production
```bash
npm run build
npm run preview   # sert le build statique
```

### Fonctionnalités clés
- Contextes `AuthContext` (JWT + persistance `localStorage`) et `ThemeContext` (switch clair/sombre)
- Routes protégées : `/dashboard` nécessite une session, sinon redirection `/login`
- Pages dédiées : `LoginPage`, `SignupPage`, `VerifyEmailPage`
- Dashboard conservant les composants métiers (`useMqtt`, charts Recharts, etc.)
- Styles industrialisés via `src/style/industrial-dashboard.css` et variables de thème `src/style/theme.css`

---

## 3. Flux d’authentification
1. **Inscription** : envoi des données à `POST /api/auth/register`. Vérifiez la console du backend pour récupérer l’URL de validation.
2. **Vérification** : ouvrez l’URL reçue (ex. `http://localhost:5173/verify-email/<token>`). Le compte passe à l’état vérifié.
3. **Connexion** : `POST /api/auth/login`, stockage du JWT + informations utilisateur dans `localStorage` via `AuthContext`.
4. **Accès dashboard** : la route `/dashboard` est accessible uniquement si `isLoggedIn === true`.
5. **Déconnexion** : le bouton dans le header efface le token et redirige vers `/login`.

---

## 4. Notes d’architecture
- Le backend conserve les utilisateurs **en mémoire** pour la démonstration. Remplacez par une vraie base de données pour la production.
- Le thème applique l’attribut `data-theme` sur `<body>` (`ThemeContext`), ce qui bascule les variables CSS.
- Le dashboard temps réel repose sur le hook `src/hooks/useMqtt.js` (données synthétiques, aucune dépendance MQTT).
- Les icônes proviennent de `lucide-react`. Transmettez-les en props (`Icon={Thermometer}`) pour éviter les erreurs React.

Bon développement !
