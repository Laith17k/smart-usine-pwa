import { realtimeGateway } from './realtime.gateway';

export interface DALILamp {
    id: string;
    name: string;
    address: number;
    value: number; // 0-255
    status: 'ok' | 'failure';
}

export interface DALIDevice {
    id: string;
    name: string;
    address: number;
    value: number; // 0-255 (DALI standard) - Represents Zone Average/Master
    failure: boolean;
    lampCount: number;
    lamps: DALILamp[];
}

class DALIService {
    private devices: DALIDevice[] = [];

    constructor() {
        this.initializeDevices();
    }

    private initializeDevices() {
        const definitions = [
            { name: "Réception", count: 10 },
            { name: "Atelier Maintenance", count: 2 },
            { name: "Zone Mélange", count: 4 },
            { name: "Couloire Atelier", count: 1 },
            { name: "Zone Production 2 - Section A", count: 18 },
            { name: "Zone Production 2 - Section B", count: 18 },
            { name: "Zone Production 2 - Section C", count: 18 },
            { name: "Zone Production 2 - Section D", count: 18 },
            { name: "Zone Production 2 - Section E", count: 18 },
            { name: "Zone Production 2 - Section F", count: 21 },
            { name: "Zone de Sérigraphie", count: 16 },
            { name: "Zone Extrusion", count: 20 }
        ];

        this.devices = definitions.map((def, index) => {
            const lamps: DALILamp[] = Array.from({ length: def.count }, (_, i) => ({
                id: `lamp-${index}-${i}`,
                name: `Lamp ${i + 1}`,
                address: i,
                value: 170,
                status: Math.random() > 0.98 ? 'failure' : 'ok'
            }));

            return {
                id: `dali-${index}`,
                name: def.name,
                address: index, // DALI Short Address
                value: 170, // ~66% brightness (standard default)
                failure: lamps.some(l => l.status === 'failure'), // Zone is failed if any lamp is failed
                lampCount: def.count,
                lamps: lamps
            };
        });
    }

    getDevices() {
        return this.devices;
    }

    setDimming(id: string, value: number) {
        const device = this.devices.find(d => d.id === id);
        if (device) {
            device.value = value;
            // Update all lamps in zone
            device.lamps.forEach(l => l.value = value);

            // Broadcast update via WebSocket
            realtimeGateway.broadcast('dali:update', this.devices);
            return device;
        }
        return null;
    }

    setLampValue(zoneId: string, lampId: string, value: number) {
        const device = this.devices.find(d => d.id === zoneId);
        if (device) {
            const lamp = device.lamps.find(l => l.id === lampId);
            if (lamp) {
                lamp.value = value;
                // Update Zone average or status if needed, for distinctness we just keep zone val as master slider pos
                // But let's verify if all on/off?
                // For now, simpler: just update lamp and broadcast
                realtimeGateway.broadcast('dali:update', this.devices);
                return lamp;
            }
        }
        return null;
    }

    setAll(value: number) {
        this.devices.forEach(d => {
            if (!d.failure) {
                d.value = value;
                d.lamps.forEach(l => l.value = value);
            }
        });
        realtimeGateway.broadcast('dali:update', this.devices);
        return this.devices;
    }
}

export const daliService = new DALIService();
