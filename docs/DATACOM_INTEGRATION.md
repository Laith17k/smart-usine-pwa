# Intégration Datacom Test avec Node-RED Flow Existant

## Configuration Test Lampe 1

**Adresse KNX configurée** : `0/1/18`

Cette lampe est maintenant connectée à votre flow Node-RED avec retour d'état en temps réel.

## Format des Messages

### Frontend → Node-RED (Commandes)

Lorsque vous cliquez sur ON/OFF dans la page Datacom Test, le frontend envoie :

```json
{
  "type": "light_command",
  "address": "0/1/18",
  "state": "ON"
}
```

ou

```json
{
  "type": "light_command",
  "address": "0/1/18",
  "state": "OFF"
}
```

### Node-RED → Frontend (Retours d'état)

Votre flow Node-RED doit renvoyer au frontend via WebSocket :

```json
{
  "type": "light_status",
  "address": "0/1/18",
  "state": "ON"
}
```

ou

```json
{
  "type": "light_status",
  "address": "0/1/18",
  "state": "OFF"
}
```

## Configuration du Flow Node-RED

### 1. WebSocket Server

Votre flow doit avoir un nœud **websocket in** et **websocket out** configurés sur :

```
Path: /ws/lamp
Port: 1880 (défaut Node-RED)
```

URL complète : `ws://127.0.0.1:1880/ws/lamp`

### 2. Traitement des Commandes (Frontend → KNX)

Votre nœud function "Parse Frontend Command" doit :

```javascript
try {
    const cmd = JSON.parse(msg.payload);

    if (cmd.type === 'light_command') {
        msg.topic = cmd.address; // "0/1/18"

        if (cmd.state === 'ON') {
            msg.payload = { value: true };
        } else if (cmd.state === 'OFF') {
            msg.payload = { value: false };
        }

        return msg;
    }
} catch (e) {
    node.error('Parse error: ' + e.message);
}
return null;
```

### 3. Traitement des Retours d'État (KNX → Frontend)

Votre nœud function "Format Status for Frontend" doit :

```javascript
try {
    const knxData = msg.payload;
    let status = {};

    // Pour une lampe ON/OFF
    if (typeof knxData.value === 'boolean') {
        status = {
            type: 'light_status',
            address: msg.topic, // "0/1/18"
            state: knxData.value ? 'ON' : 'OFF'
        };
    }

    msg.payload = JSON.stringify(status);
    return msg;
} catch (e) {
    node.error('Format error: ' + e.message);
}
return null;
```

## Structure du Flow Recommandée

```
[WebSocket In] → [Parse Command] → [KNX Out (0/1/18)]
                                          ↓
                                    KNX Gateway
                                          ↓
[WebSocket Out] ← [Format Status] ← [KNX In (0/1/18)]
```

## Retour d'État Visuel

La page Datacom Test affiche maintenant :

1. **Icône d'ampoule** :
   - Allumée (jaune avec glow) quand état = ON
   - Éteinte (gris) quand état = OFF

2. **Texte d'état** :
   - "ALLUMÉ" (jaune) quand ON
   - "ÉTEINT" (gris) quand OFF
   - "EN ATTENTE..." avant la première réponse

3. **Boutons** :
   - Le bouton actif a un ring lumineux
   - Mise à jour automatique selon l'état réel

## Test de la Connexion

### Étape 1 : Vérifier Node-RED

1. Node-RED doit être démarré : `node-red`
2. Ouvrir http://127.0.0.1:1880
3. Vérifier que votre flow est déployé (Deploy)
4. Ouvrir le Debug panel (icône bug)

### Étape 2 : Ouvrir la Page Datacom Test

1. Démarrer le frontend : `cd frontend && npm run dev`
2. Ouvrir http://localhost:5173 (ou votre port)
3. Aller sur la page "Datacom Test"
4. Vérifier le status de connexion : devrait être "CONNECTED" (vert)

### Étape 3 : Tester la Commande

1. Cliquer sur le bouton "ON" de Test Lampe 1
2. Observer dans Node-RED Debug panel :
   ```
   Debug: From Frontend
   {"type":"light_command","address":"0/1/18","state":"ON"}
   ```

3. Observer dans la console du navigateur (F12) :
   ```
   Sending to Node-RED: {type: 'light_command', address: '0/1/18', state: 'ON'}
   ```

### Étape 4 : Vérifier le Retour d'État

Si votre KNX est connecté et répond :

1. La lampe physique doit s'allumer
2. Node-RED reçoit le feedback KNX
3. Node-RED envoie le status au frontend :
   ```
   Debug: To Frontend
   {"type":"light_status","address":"0/1/18","state":"ON"}
   ```

4. La page Datacom Test se met à jour :
   - Icône d'ampoule devient jaune avec glow
   - Texte affiche "ALLUMÉ"
   - Badge status en haut affiche "ON" en vert
   - Bouton ON a un ring jaune

## Debugging

### Console Navigateur (F12)

```javascript
// Messages envoyés au Node-RED
Sending to Node-RED: {...}

// Messages reçus du Node-RED
Received from Node-RED: {...}

// Status WebSocket
Datacom WS Connected
```

### Node-RED Debug Panel

Activez les 4 nœuds debug :
- **Debug: From Frontend** - voir les commandes reçues
- **Debug: To KNX** - voir ce qui est envoyé au KNX
- **Debug: From KNX** - voir les feedbacks KNX
- **Debug: To Frontend** - voir ce qui est renvoyé au frontend

### Problèmes Courants

#### L'icône reste grise (état UNKNOWN)

**Cause** : Pas de retour d'état depuis Node-RED

Solutions :
1. Vérifier que le nœud KNX In écoute l'adresse `0/1/18`
2. Vérifier le format du message envoyé au frontend (doit être `light_status`)
3. Vérifier les logs Node-RED Debug panel

#### Le WebSocket ne se connecte pas (DISCONNECTED)

**Cause** : Node-RED pas démarré ou mauvaise URL

Solutions :
1. Vérifier que Node-RED est actif : http://127.0.0.1:1880
2. Vérifier le path WebSocket : `/ws/lamp`
3. Vérifier le firewall (port 1880)

#### La commande ne fait rien

**Cause** : KNX non connecté ou mauvaise adresse

Solutions :
1. Vérifier la connexion au KNX Gateway (192.168.1.101:3671)
2. Vérifier l'adresse de groupe dans ETS : `0/1/18`
3. Tester manuellement dans Node-RED avec un nœud inject

## Test Manuel dans Node-RED

Pour tester le retour d'état sans le KNX physique :

1. Ajouter un nœud **inject** avant "Format Status for Frontend"
2. Configurer le payload :
   ```json
   {
     "value": true
   }
   ```
3. Configurer le topic : `0/1/18`
4. Cliquer sur le bouton du nœud inject
5. L'icône dans le frontend devrait s'allumer

## Architecture Complète

```
┌─────────────────────────────────┐
│  Frontend (Datacom Test)        │
│  - Test Lampe 1                 │
│  - Adresse: 0/1/18              │
│  - État visuel avec icône       │
└────────────┬────────────────────┘
             │ WebSocket
             │ ws://127.0.0.1:1880/ws/lamp
             ↓
┌─────────────────────────────────┐
│  Node-RED Flow                  │
│  ┌───────────────────────────┐  │
│  │ WebSocket In              │  │
│  │        ↓                  │  │
│  │ Parse Command             │  │
│  │        ↓                  │  │
│  │ KNX Out (0/1/18)          │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌───────────────────────────┐  │
│  │ KNX In (0/1/18)           │  │
│  │        ↓                  │  │
│  │ Format Status             │  │
│  │        ↓                  │  │
│  │ WebSocket Out             │  │
│  └───────────────────────────┘  │
└────────────┬────────────────────┘
             │ KNX Tunnel
             │ 192.168.1.101:3671
             ↓
┌─────────────────────────────────┐
│  KNX Gateway                    │
│  - IP: 192.168.1.101            │
│  - Port: 3671                   │
└────────────┬────────────────────┘
             │ KNX Bus
             ↓
┌─────────────────────────────────┐
│  Lampe Physique (0/1/18)        │
└─────────────────────────────────┘
```

## Prochaines Étapes

Une fois Test Lampe 1 fonctionnelle :

1. Ajouter d'autres devices avec leurs adresses KNX réelles
2. Tester les dimmers et volets
3. Créer des scénarios dans Node-RED
4. Monitorer les performances

## Support

En cas de problème, vérifier dans l'ordre :
1. ✅ Node-RED démarré et flow déployé
2. ✅ WebSocket connecté (status CONNECTED)
3. ✅ KNX Gateway accessible (192.168.1.101)
4. ✅ Adresse de groupe correcte (0/1/18)
5. ✅ Format des messages JSON respecté
6. ✅ Logs dans Node-RED Debug panel
7. ✅ Logs dans Console navigateur
