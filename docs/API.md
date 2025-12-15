# API Documentation - Smart Usine

Documentation complète de l'API REST et WebSocket.

## Base URL

```
http://localhost:3000/api
```

## Authentication

La plupart des endpoints nécessitent une authentification JWT.

### Header Authorization

```
Authorization: Bearer <jwt_token>
```

---

## Endpoints

### Authentication

#### POST /api/auth/register

Créer un nouveau compte utilisateur.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "name": "John Doe"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully. Please verify your email.",
  "email": "user@example.com"
}
```

**Errors:**
- `400` - Email already exists
- `400` - Validation error

---

#### POST /api/auth/verify

Vérifier l'email avec le code reçu.

**Request:**
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

**Response:** `200 OK`
```json
{
  "message": "Email verified successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "operator"
  }
}
```

**Errors:**
- `400` - Invalid or expired code
- `404` - User not found

---

#### POST /api/auth/login

Se connecter avec email et mot de passe.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "operator"
  }
}
```

**Errors:**
- `401` - Invalid credentials
- `403` - Email not verified

---

#### GET /api/auth/me

Obtenir les informations de l'utilisateur connecté.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "id": "user-id",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "operator",
  "verified": true
}
```

---

### Lighting Control

#### GET /api/lighting/zones

Obtenir toutes les zones d'éclairage.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "zones": [
    {
      "id": "zone-1",
      "name": "Atelier Production",
      "type": "dali",
      "lamps": [
        {
          "id": "lamp-1",
          "name": "Lampe 1",
          "address": 1,
          "value": 75,
          "status": "on"
        }
      ]
    }
  ]
}
```

---

#### GET /api/lighting/zones/:zoneId

Obtenir une zone spécifique.

**Parameters:**
- `zoneId` - ID de la zone

**Response:** `200 OK`
```json
{
  "id": "zone-1",
  "name": "Atelier Production",
  "type": "dali",
  "lamps": [...],
  "totalLamps": 12,
  "lampsOn": 8,
  "averageBrightness": 65
}
```

---

#### POST /api/lighting/zones/:zoneId/lamps/:lampId

Contrôler une lampe individuelle.

**Parameters:**
- `zoneId` - ID de la zone
- `lampId` - ID de la lampe

**Request:**
```json
{
  "value": 75
}
```

**Response:** `200 OK`
```json
{
  "message": "Lamp value updated",
  "lamp": {
    "id": "lamp-1",
    "value": 75,
    "status": "on"
  }
}
```

---

#### POST /api/lighting/zones/:zoneId/all

Contrôler toutes les lampes d'une zone.

**Request:**
```json
{
  "value": 50
}
```

**Response:** `200 OK`
```json
{
  "message": "All lamps updated",
  "zone": "zone-1",
  "value": 50
}
```

---

#### GET /api/lighting/export/ets

Exporter la configuration KNX au format ETS.

**Query Parameters:**
- `projectName` (optional) - Nom du projet

**Response:** `200 OK`
- Content-Type: `application/zip`
- Fichier ZIP contenant le projet ETS

---

### Production Monitoring

#### GET /api/production/lines

Obtenir toutes les lignes de production.

**Response:** `200 OK`
```json
{
  "lines": [
    {
      "id": "line-1",
      "name": "Ligne d'Extrusion",
      "status": "running",
      "speed": 85,
      "production": 1250,
      "target": 1500,
      "efficiency": 83.3
    }
  ]
}
```

---

#### GET /api/production/lines/:lineId

Obtenir une ligne spécifique.

**Response:** `200 OK`
```json
{
  "id": "line-1",
  "name": "Ligne d'Extrusion",
  "status": "running",
  "speed": 85,
  "production": 1250,
  "target": 1500,
  "efficiency": 83.3,
  "machines": [...]
}
```

---

#### POST /api/production/lines/:lineId/start

Démarrer une ligne de production.

**Response:** `200 OK`
```json
{
  "message": "Production line started",
  "lineId": "line-1",
  "status": "running"
}
```

---

#### POST /api/production/lines/:lineId/stop

Arrêter une ligne de production.

**Response:** `200 OK`
```json
{
  "message": "Production line stopped",
  "lineId": "line-1",
  "status": "stopped"
}
```

---

### Energy Monitoring

#### GET /api/energy/consumption

Obtenir la consommation énergétique.

**Query Parameters:**
- `zone` (optional) - Filtrer par zone
- `startDate` (optional) - Date de début (ISO 8601)
- `endDate` (optional) - Date de fin (ISO 8601)
- `interval` (optional) - Intervalle (hour, day, week, month)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "timestamp": "2024-01-15T10:00:00Z",
      "zone": "production",
      "power": 45.5,
      "energy": 12.3,
      "voltage": 230,
      "current": 198
    }
  ],
  "summary": {
    "totalEnergy": 1234.5,
    "averagePower": 45.2,
    "cost": 185.18
  }
}
```

---

#### GET /api/energy/realtime

Obtenir les données en temps réel.

**Response:** `200 OK`
```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "zones": [
    {
      "zone": "production",
      "power": 45.5,
      "voltage": 230,
      "current": 198
    }
  ],
  "total": {
    "power": 78.2,
    "cost": 0.12
  }
}
```

---

### Alarms Management

#### GET /api/alarms

Obtenir les alarmes.

**Query Parameters:**
- `acknowledged` (optional) - true/false
- `severity` (optional) - critical, high, medium, low
- `startDate` (optional) - ISO 8601
- `endDate` (optional) - ISO 8601

**Response:** `200 OK`
```json
{
  "alarms": [
    {
      "id": "alarm-1",
      "type": "temperature_high",
      "severity": "critical",
      "message": "Température élevée détectée",
      "zone": "zone-1",
      "device": "sensor-1",
      "acknowledged": false,
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "stats": {
    "total": 15,
    "critical": 2,
    "unacknowledged": 5
  }
}
```

---

#### POST /api/alarms/:alarmId/acknowledge

Acquitter une alarme.

**Request:**
```json
{
  "acknowledgedBy": "user-id"
}
```

**Response:** `200 OK`
```json
{
  "message": "Alarm acknowledged",
  "alarm": {
    "id": "alarm-1",
    "acknowledged": true,
    "acknowledgedBy": "user-id",
    "acknowledgedAt": "2024-01-15T10:05:00Z"
  }
}
```

---

## WebSocket Events

### Connection

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Events to Listen

#### alarm:new

Nouvelle alarme créée.

```javascript
socket.on('alarm:new', (alarm) => {
  console.log('New alarm:', alarm);
  // {
  //   id: 'alarm-1',
  //   type: 'temperature_high',
  //   severity: 'critical',
  //   message: '...',
  //   ...
  // }
});
```

---

#### alarm:acknowledged

Alarme acquittée.

```javascript
socket.on('alarm:acknowledged', (data) => {
  console.log('Alarm acknowledged:', data);
  // { alarmId: 'alarm-1', acknowledgedBy: 'user-id' }
});
```

---

#### energy:update

Mise à jour énergétique.

```javascript
socket.on('energy:update', (data) => {
  console.log('Energy update:', data);
  // {
  //   zone: 'production',
  //   power: 45.5,
  //   voltage: 230,
  //   current: 198,
  //   timestamp: '...'
  // }
});
```

---

#### production:update

Mise à jour production.

```javascript
socket.on('production:update', (data) => {
  console.log('Production update:', data);
  // {
  //   lineId: 'line-1',
  //   status: 'running',
  //   speed: 85,
  //   production: 1250
  // }
});
```

---

#### lighting:update

Mise à jour éclairage.

```javascript
socket.on('lighting:update', (data) => {
  console.log('Lighting update:', data);
  // {
  //   zoneId: 'zone-1',
  //   lampId: 'lamp-1',
  //   value: 75
  // }
});
```

---

#### sensor:temperature
#### sensor:humidity
#### sensor:current
#### sensor:voltage

Données capteurs (Arduino).

```javascript
socket.on('sensor:temperature', (data) => {
  console.log('Temperature:', data);
  // {
  //   type: 'temperature',
  //   value: 23.5,
  //   unit: '°C',
  //   timestamp: '...'
  // }
});
```

---

## Error Responses

Tous les endpoints peuvent retourner ces erreurs:

### 400 Bad Request

```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized

```json
{
  "status": "error",
  "message": "Invalid token"
}
```

### 404 Not Found

```json
{
  "status": "error",
  "message": "Route /api/invalid not found"
}
```

### 429 Too Many Requests

```json
{
  "status": "error",
  "message": "Too many requests from this IP, please try again later."
}
```

### 500 Internal Server Error

```json
{
  "status": "error",
  "message": "Internal server error"
}
```

---

## Rate Limiting

- **Global**: 100 requêtes / 15 minutes
- **Auth endpoints**: 5 tentatives / 15 minutes

---

## Testing with cURL

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123","name":"Test User"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123"}'
```

### Get Zones (with token)

```bash
curl http://localhost:3000/api/lighting/zones \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Testing with Postman

1. Importez la collection: `docs/postman_collection.json` (à créer)
2. Configurez l'environnement:
   - `baseUrl`: http://localhost:3000
   - `token`: (sera rempli automatiquement après login)

---

## Changelog

### v2.0.0
- Nouvelle architecture TypeScript
- WebSocket en temps réel
- Arduino integration
- Meilleure gestion d'erreurs
- Rate limiting
- Documentation complète
