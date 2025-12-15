import { logger } from '../utils/logger';
import { config } from '../config/env';

interface ArduinoCommand {
    type: 'light' | 'motor' | 'sensor';
    id: string | number;
    value?: number;
    action?: string;
}

interface SensorData {
    type: string;
    value: number;
    unit: string;
    timestamp: Date;
}

class ArduinoService {
    private port: any = null;
    private connected: boolean = false;
    private sensorCallbacks: Map<string, (data: SensorData) => void> = new Map();
    private reconnectInterval: NodeJS.Timeout | null = null;
    private isSimulationMode: boolean = true;

    async initialize(portPath?: string): Promise<void> {
        if (config.env === 'production' && portPath) {
            await this.connectToArduino(portPath);
        } else {
            logger.info('Arduino service running in simulation mode');
            this.isSimulationMode = true;
            this.startSimulation();
        }
    }

    private async connectToArduino(portPath: string): Promise<void> {
        try {
            // Dynamic import to make serialport optional
            const { SerialPort } = await import('serialport');
            const { ReadlineParser } = await import('@serialport/parser-readline');

            this.port = new SerialPort({
                path: portPath,
                baudRate: 115200
            });

            const parser = this.port.pipe(new ReadlineParser({ delimiter: '\n' }));

            this.port.on('open', () => {
                logger.info('Arduino connected', { port: portPath });
                this.connected = true;
                this.isSimulationMode = false;
                if (this.reconnectInterval) {
                    clearInterval(this.reconnectInterval);
                    this.reconnectInterval = null;
                }
            });

            this.port.on('error', (err: Error) => {
                logger.error('Arduino connection error', { error: err.message });
                this.handleDisconnect(portPath);
            });

            this.port.on('close', () => {
                logger.warn('Arduino disconnected');
                this.handleDisconnect(portPath);
            });

            parser.on('data', (data: string) => {
                this.handleIncomingData(data);
            });

        } catch (error) {
            logger.error('Failed to load SerialPort module', { error });
            logger.info('Falling back to simulation mode');
            this.isSimulationMode = true;
            this.startSimulation();
        }
    }

    private handleDisconnect(portPath: string): void {
        this.connected = false;
        if (!this.reconnectInterval) {
            logger.info('Attempting to reconnect to Arduino...');
            this.reconnectInterval = setInterval(() => {
                this.connectToArduino(portPath);
            }, 5000);
        }
    }

    private handleIncomingData(data: string): void {
        try {
            const parsed = JSON.parse(data);

            if (parsed.type === 'sensor') {
                const sensorData: SensorData = {
                    type: parsed.sensor,
                    value: parsed.value,
                    unit: parsed.unit,
                    timestamp: new Date()
                };

                const callback = this.sensorCallbacks.get(parsed.sensor);
                if (callback) {
                    callback(sensorData);
                }

                logger.debug('Sensor data received', sensorData);
            }
        } catch (error) {
            logger.error('Failed to parse Arduino data', { data, error });
        }
    }

    async sendCommand(command: ArduinoCommand): Promise<void> {
        if (this.isSimulationMode) {
            logger.debug('Simulating Arduino command', command);
            return;
        }

        if (!this.connected || !this.port) {
            logger.warn('Arduino not connected, command ignored', command);
            return;
        }

        try {
            const commandStr = JSON.stringify(command) + '\n';
            this.port.write(commandStr);
            logger.debug('Command sent to Arduino', command);
        } catch (error) {
            logger.error('Failed to send command to Arduino', { command, error });
        }
    }

    async setLight(id: string | number, value: number): Promise<void> {
        await this.sendCommand({
            type: 'light',
            id,
            value: Math.max(0, Math.min(255, value))
        });
    }

    async setMotor(id: string | number, speed: number): Promise<void> {
        await this.sendCommand({
            type: 'motor',
            id,
            value: Math.max(0, Math.min(255, speed))
        });
    }

    async stopMotor(id: string | number): Promise<void> {
        await this.setMotor(id, 0);
    }

    async requestSensorReading(sensorType: string): Promise<void> {
        await this.sendCommand({
            type: 'sensor',
            id: sensorType,
            action: 'read'
        });
    }

    onSensorData(sensorType: string, callback: (data: SensorData) => void): void {
        this.sensorCallbacks.set(sensorType, callback);
    }

    private startSimulation(): void {
        logger.info('Starting Arduino simulation');

        // Simulate sensor readings every 5 seconds
        setInterval(() => {
            this.simulateSensorData();
        }, 5000);
    }

    private simulateSensorData(): void {
        const sensors = [
            { type: 'temperature', value: 20 + Math.random() * 10, unit: '°C' },
            { type: 'humidity', value: 40 + Math.random() * 20, unit: '%' },
            { type: 'current', value: Math.random() * 5, unit: 'A' },
            { type: 'voltage', value: 220 + Math.random() * 10, unit: 'V' }
        ];

        sensors.forEach(sensor => {
            const callback = this.sensorCallbacks.get(sensor.type);
            if (callback) {
                callback({
                    ...sensor,
                    timestamp: new Date()
                });
            }
        });
    }

    isConnected(): boolean {
        return this.connected;
    }

    isSimulated(): boolean {
        return this.isSimulationMode;
    }

    async disconnect(): Promise<void> {
        if (this.reconnectInterval) {
            clearInterval(this.reconnectInterval);
            this.reconnectInterval = null;
        }

        if (this.port && this.connected) {
            await new Promise<void>((resolve) => {
                this.port.close(() => {
                    logger.info('Arduino connection closed');
                    this.connected = false;
                    resolve();
                });
            });
        }
    }
}

export const arduinoService = new ArduinoService();
