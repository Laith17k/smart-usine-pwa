import { realtimeGateway } from './realtime.gateway';

export interface Alarm {
    id: string;
    type: 'critical' | 'warning' | 'info';
    message: string;
    timestamp: string;
    acknowledged: boolean;
}

class AlarmService {
    private alarms: Alarm[] = [
        {
            id: 'alarm-1',
            type: 'warning',
            message: 'High temperature in Zone 2',
            timestamp: new Date().toISOString(),
            acknowledged: false
        }
    ];

    getAlarms() {
        return this.alarms;
    }

    acknowledge(id: string) {
        const alarm = this.alarms.find(a => a.id === id);
        if (alarm) {
            alarm.acknowledged = true;
            realtimeGateway.broadcast('alarm:update', this.alarms);
            return true;
        }
        return false;
    }

    triggerAlarm(alarm: Omit<Alarm, 'id' | 'timestamp' | 'acknowledged'>) {
        const newAlarm: Alarm = {
            ...alarm,
            id: `alarm-${Date.now()}`,
            timestamp: new Date().toISOString(),
            acknowledged: false
        };
        this.alarms.push(newAlarm);
        realtimeGateway.broadcast('alarm:new', newAlarm);
    }
}

export const alarmService = new AlarmService();
