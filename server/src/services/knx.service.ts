import { realtimeGateway } from './realtime.gateway';

interface KNXZone {
    id: string;
    name: string;
    status: 'on' | 'off';
    dimming: number; // 0-100
    type: 'dimmable' | 'switch';
}

class KNXService {
    private zones: KNXZone[] = [];

    constructor() {
        this.initializeZones();
        // Simulate initial state broadcast
        setTimeout(() => this.broadcastState(), 1000);
    }

    private initializeZones() {
        // Dimmable zones
        const dimmableZones = [
            "Open space",
            "Salle de réunion",
            "Salle de réunion equipe 1",
            "Salle de réunion equipe 2"
        ];

        // ON/OFF zones (restored list)
        const switchZones = [
            "cuisine de finition", "espace privé", "salle d'attente", "salle d'examen",
            "Bureau médecin", "Vestiaire H.", "sanitaire H.", "casiers doubles",
            "cabines de douche", "loge gardien", "loge gardien 2", "quaie d'expédition",
            "cabine chauffeur1", "W.C 1", "douanier1", "cabine chauffeur2", "douanier2",
            "W.C 2", "W.C.F 1", "W.C.H 1", "POSTE DE TRANSFORMATION", "local compresseur",
            "W.C 3", "loge gardien 3", "W.C 4", "magasin pièces de rechange",
            "exterieur avant", "exterieur arriere", "exterieur droit", "exterieur gauche",
            "couloir H central", "loge gardien 2b", "sanitaire F.", "parking",
            "local poste de liv et trans", "W.C 5", "W.C 6", "W.C.F 2", "W.C.H 2",
            "W.C.F 3", "W.C.H 3", "W.C.F 4", "W.C.H 4", "jardin"
        ];

        const createdDimmable = dimmableZones.map((name, index) => ({
            id: `zone-dim-${index + 1}`,
            name: name,
            status: 'off' as const,
            dimming: 0,
            type: 'dimmable' as const
        }));

        const createdSwitch = switchZones.map((name, index) => ({
            id: `zone-switch-${index + 1}`,
            name: name,
            status: Math.random() > 0.8 ? 'on' as const : 'off' as const,
            dimming: 0,
            type: 'switch' as const
        }));

        this.zones = [...createdDimmable, ...createdSwitch];
    }

    getZones() {
        return this.zones;
    }

    updateZone(id: string, updates: Partial<KNXZone>) {
        const zone = this.zones.find(z => z.id === id);
        if (zone) {
            Object.assign(zone, updates);
            // Sync dimming/status logic for realism
            if (updates.status === 'on' && zone.dimming === 0) zone.dimming = 100;
            if (updates.status === 'off') zone.dimming = 0;
            if (updates.dimming !== undefined && updates.dimming > 0) zone.status = 'on';

            this.broadcastState();
            return zone;
        }
        return null;
    }

    private broadcastState() {
        realtimeGateway.broadcast('knx:update', this.zones);
    }
}

export const knxService = new KNXService();
