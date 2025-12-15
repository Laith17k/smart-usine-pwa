import { realtimeGateway } from './realtime.gateway';

class MQTTService {
    private intervalId: NodeJS.Timeout | null = null;
    private energyStats = {
        voltage: 230,
        current: 10,
        power: 2300,
        dailyConsumption: 145.5 // kWh
    };

    startSimulation() {
        if (this.intervalId) return;

        this.intervalId = setInterval(() => {
            // Simulate fluctuation
            this.energyStats.voltage = 230 + (Math.random() * 4 - 2);
            this.energyStats.current = 10 + (Math.random() * 2 - 1);
            this.energyStats.power = this.energyStats.voltage * this.energyStats.current;
            this.energyStats.dailyConsumption += (this.energyStats.power / 1000 / 3600); // Add per second consumption

            realtimeGateway.broadcast('energy:update', this.energyStats);

            // Randomly emit sensor data
            if (Math.random() > 0.8) {
                realtimeGateway.broadcast('sensor:temp', { zone: 'zone-1', value: 22 + Math.random() });
            }
        }, 2000);

        console.log('MQTT Simulation started');
    }

    getEnergyStats() {
        return this.energyStats;
    }
}

export const mqttService = new MQTTService();
