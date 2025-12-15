# Smart Usine PWA — Diagnostic Report

_Date:_ 2025-11-07

## 1. Summary
- Frontend dev server was configured on port 5174; aligned it to `http://localhost:1234` to match backend CORS and documentation.
- Service worker already gated to production-only; recommended manual SW unregister after cache cleaning.
- Backend now uses `helmet` + `compression` for safer, faster responses; `cors` already limited to `http://localhost:1234`.
- Added `server/services/daliSim.js` plus `/api/dali/state|set|scene/:id` endpoints and the new `DaliSimulator` React widget for hardware-free validation.
- Created a unified `request()` flow in `authService.js` earlier; `AuthContext` successfully bootstraps with `apiRefreshToken()`.
- Redis/BullMQ dependencies are optional; no worker bootstrapping occurs unless `worker:email` is invoked, so dev can run without Redis.

## 2. Detected Issues & Fixes

| Issue | Impacted Files | Action/Recommendation |
| --- | --- | --- |
| Dev server port mismatch (5174 vs 1234) causing CORS confusion | `frontend/package.json`, `.env`, `server/server.js` | `npm run dev` now binds to `1234`; backend CORS already restricted to that origin. |
| Missing response compression | `server/server.js`, `server/package.json` | Added `compression` middleware (install via `npm install compression`). |
| Need PWA-friendly DALI simulator | `server/services/daliSim.js`, `server/api/dali.js`, `frontend/src/components/dashboard/DaliSimulator.jsx`, `frontend/src/style/industrial-dashboard.css`, `frontend/src/pages/Dashboard.jsx` | Added backend simulator and frontend UI with sliders/scenes. |
| Auth/API mismatch risk | `frontend/src/context/AuthContext.js`, `frontend/src/services/authService.js`, `server/api/auth.js` | Verified endpoints & flow (refresh, login, logout, signup, verify); no change needed. |
| Parcel cache builds stale | `.parcel-cache/`, `frontend/dist/` | Provide cleanup commands below; SW already PROD-only but still advise unregister. |
| Optional Redis/BullMQ not required locally | `server/package.json`, `server/src/**/*.js` | Documented as optional; disable workers unless `REDIS_*` configured. |

## 3. Cleanup & Reinstall Commands (PowerShell)
> ⚠️ Run from repo root; destructive for caches/node_modules.
```powershell
rd /s /q .parcel-cache 2>$null
rd /s /q node_modules 2>$null
rd /s /q dist 2>$null
rd /s /q frontend\.parcel-cache 2>$null
rd /s /q frontend\node_modules 2>$null
rd /s /q frontend\dist 2>$null
rd /s /q server\node_modules 2>$null
npm cache clean --force

cd frontend
npm install
cd ..\server
npm install
cd ..
```

## 4. Restart Commands
```powershell
cd server
node server.js
# new terminal
cd frontend
npx parcel serve public/index.html --port 1234 --no-cache --open
```

## 5. Configuration Checklist
- `frontend/.env`: `VITE_API_URL=http://localhost:3001` (already present).
- `server/.env`: ensure `PORT=3001`, `MAIL_USER/PASS`, optional Redis settings.
- `server/server.js`: `cors({ origin: "http://localhost:1234", credentials: true })`, `helmet`, `compression`.
- `frontend/src/index.js`: service worker registers only when `import.meta.env.PROD` (pre-existing).
- Manifest/service worker built via Parcel target `serviceworker`.

## 6. DALI Simulator Notes
- Backend export: `server/services/daliSim.js` (light array + scene application).
- Routes: `/api/dali/state`, `/api/dali/set`, `/api/dali/scene/:id`.
- Frontend: `DaliSimulator` component with scene presets and slider controls.
- Styling in `frontend/src/style/industrial-dashboard.css`.

## 7. Auth & CORS Validation
- `AuthContext` bootstraps with `apiRefreshToken()` -> `/api/auth/refresh-token`.
- `authService` ensures `credentials: "include"` for cookie-based auth.
- Backend CORS = single origin `http://localhost:1234`; adjust `process.env.FRONTEND_URL` if needed.

## 8. Next Steps
1. Run the cleanup + reinstall commands to ensure fresh node_modules and Parcel cache.
2. Populate `server/.env` with Gmail SMTP credentials for signup verification emails.
3. Optionally wrap server/frontend in Docker for consistent dev onboarding.
4. When hardware arrives, replace `daliSim` with real DALI gateway adapters behind a feature flag.
