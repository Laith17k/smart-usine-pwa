Write-Host "🧹 Nettoyage du cache Parcel..."
Remove-Item -Recurse -Force .parcel-cache, dist, build -ErrorAction SilentlyContinue

Write-Host "📦 Installation des dépendances..."
npm install --legacy-peer-deps

Write-Host "🚀 Lancement du serveur Parcel..."
npx parcel serve public/index.html --port 1234 --no-cache --open
