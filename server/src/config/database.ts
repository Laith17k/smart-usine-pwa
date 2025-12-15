import { config } from './env';
import { logger } from '../utils/logger';

interface User {
    id: string;
    email: string;
    password: string;
    name: string;
    role: 'admin' | 'operator' | 'viewer';
    verified: boolean;
    createdAt: Date;
    updatedAt: Date;
}

interface VerificationCode {
    email: string;
    code: string;
    expiresAt: Date;
    createdAt: Date;
}

interface AlarmLog {
    id: string;
    type: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    zone?: string;
    device?: string;
    acknowledged: boolean;
    acknowledgedBy?: string;
    acknowledgedAt?: Date;
    createdAt: Date;
}

interface EnergyReading {
    id: string;
    timestamp: Date;
    zone: string;
    voltage: number;
    current: number;
    power: number;
    energy: number;
}

class InMemoryDatabase {
    private users: Map<string, User> = new Map();
    private verificationCodes: Map<string, VerificationCode> = new Map();
    private alarms: Map<string, AlarmLog> = new Map();
    private energyReadings: EnergyReading[] = [];

    constructor() {
        this.initializeDefaultData();
    }

    private initializeDefaultData(): void {
        logger.info('Initializing in-memory database');
    }

    // User Methods
    async createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
        const id = this.generateId();
        const newUser: User = {
            ...user,
            id,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this.users.set(id, newUser);
        logger.info('User created', { email: user.email });
        return newUser;
    }

    async findUserByEmail(email: string): Promise<User | null> {
        for (const user of this.users.values()) {
            if (user.email === email) {
                return user;
            }
        }
        return null;
    }

    async findUserById(id: string): Promise<User | null> {
        return this.users.get(id) || null;
    }

    async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
        const user = this.users.get(id);
        if (!user) return null;

        const updatedUser = {
            ...user,
            ...updates,
            updatedAt: new Date()
        };
        this.users.set(id, updatedUser);
        logger.info('User updated', { id });
        return updatedUser;
    }

    // Verification Code Methods
    async saveVerificationCode(email: string, code: string, expiresAt: Date): Promise<void> {
        this.verificationCodes.set(email, {
            email,
            code,
            expiresAt,
            createdAt: new Date()
        });
        logger.info('Verification code saved', { email });
    }

    async getVerificationCode(email: string): Promise<VerificationCode | null> {
        return this.verificationCodes.get(email) || null;
    }

    async deleteVerificationCode(email: string): Promise<void> {
        this.verificationCodes.delete(email);
        logger.info('Verification code deleted', { email });
    }

    // Alarm Methods
    async createAlarm(alarm: Omit<AlarmLog, 'id' | 'createdAt'>): Promise<AlarmLog> {
        const id = this.generateId();
        const newAlarm: AlarmLog = {
            ...alarm,
            id,
            createdAt: new Date()
        };
        this.alarms.set(id, newAlarm);
        logger.warn('Alarm created', { type: alarm.type, severity: alarm.severity });
        return newAlarm;
    }

    async getAlarms(filters?: {
        acknowledged?: boolean;
        severity?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<AlarmLog[]> {
        let alarms = Array.from(this.alarms.values());

        if (filters?.acknowledged !== undefined) {
            alarms = alarms.filter(a => a.acknowledged === filters.acknowledged);
        }
        if (filters?.severity) {
            alarms = alarms.filter(a => a.severity === filters.severity);
        }
        if (filters?.startDate) {
            alarms = alarms.filter(a => a.createdAt >= filters.startDate!);
        }
        if (filters?.endDate) {
            alarms = alarms.filter(a => a.createdAt <= filters.endDate!);
        }

        return alarms.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    async acknowledgeAlarm(id: string, acknowledgedBy: string): Promise<AlarmLog | null> {
        const alarm = this.alarms.get(id);
        if (!alarm) return null;

        const updated: AlarmLog = {
            ...alarm,
            acknowledged: true,
            acknowledgedBy,
            acknowledgedAt: new Date()
        };
        this.alarms.set(id, updated);
        logger.info('Alarm acknowledged', { id, acknowledgedBy });
        return updated;
    }

    // Energy Reading Methods
    async saveEnergyReading(reading: Omit<EnergyReading, 'id'>): Promise<EnergyReading> {
        const newReading: EnergyReading = {
            ...reading,
            id: this.generateId()
        };
        this.energyReadings.push(newReading);

        // Keep only last 10000 readings to prevent memory issues
        if (this.energyReadings.length > 10000) {
            this.energyReadings = this.energyReadings.slice(-10000);
        }

        return newReading;
    }

    async getEnergyReadings(zone?: string, startDate?: Date, endDate?: Date): Promise<EnergyReading[]> {
        let readings = [...this.energyReadings];

        if (zone) {
            readings = readings.filter(r => r.zone === zone);
        }
        if (startDate) {
            readings = readings.filter(r => r.timestamp >= startDate);
        }
        if (endDate) {
            readings = readings.filter(r => r.timestamp <= endDate);
        }

        return readings.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }

    private generateId(): string {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    // Cleanup old data
    async cleanup(): Promise<void> {
        const now = new Date();

        // Remove expired verification codes
        for (const [email, code] of this.verificationCodes.entries()) {
            if (code.expiresAt < now) {
                this.verificationCodes.delete(email);
            }
        }

        // Remove old energy readings (older than 30 days)
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        this.energyReadings = this.energyReadings.filter(r => r.timestamp > thirtyDaysAgo);

        logger.info('Database cleanup completed');
    }
}

export const database = new InMemoryDatabase();

// Cleanup task every hour
setInterval(() => {
    database.cleanup();
}, 60 * 60 * 1000);
