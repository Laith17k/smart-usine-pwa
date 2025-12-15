import { createServer } from 'http';
import { app } from './app';
import { config } from './config/env';
import { realtimeGateway } from './services/realtime.gateway';
import { mqttService } from './services/mqtt.service';
import { arduinoService } from './services/arduino.service';
import { logger } from './utils/logger';

const httpServer = createServer(app);

// Initialize services
async function initializeServices() {
  try {
    logger.info('Initializing services...');

    // Initialize WebSocket
    realtimeGateway.initialize(httpServer);
    logger.info('WebSocket gateway initialized');

    // Initialize Arduino Service
    const arduinoPort = process.env.ARDUINO_PORT;
    await arduinoService.initialize(arduinoPort);
    if (arduinoService.isSimulated()) {
      logger.info('Arduino service running in simulation mode');
    } else {
      logger.info('Arduino service connected to hardware', { port: arduinoPort });
    }

    // Start MQTT Simulation
    mqttService.startSimulation();
    logger.info('MQTT service started');

    // Setup Arduino sensor callbacks
    arduinoService.onSensorData('temperature', (data) => {
      realtimeGateway.broadcast('sensor:temperature', data);
    });

    arduinoService.onSensorData('humidity', (data) => {
      realtimeGateway.broadcast('sensor:humidity', data);
    });

    arduinoService.onSensorData('current', (data) => {
      realtimeGateway.broadcast('sensor:current', data);
    });

    arduinoService.onSensorData('voltage', (data) => {
      realtimeGateway.broadcast('sensor:voltage', data);
    });

    logger.info('All services initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize services', error);
    throw error;
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  await arduinoService.disconnect();
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully...');
  await arduinoService.disconnect();
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

// Start server
initializeServices().then(() => {
  httpServer.listen(config.port, () => {
    logger.info(`Smart Usine API v2.0 Running`, {
      port: config.port,
      environment: config.env,
      cors: config.corsOrigin
    });
    console.log(`\n🚀 Server running on http://localhost:${config.port}`);
    console.log(`📊 Environment: ${config.env}`);
    console.log(`🔌 WebSocket available`);
    console.log(`🤖 Arduino: ${arduinoService.isSimulated() ? 'Simulation' : 'Hardware Connected'}\n`);
  });
}).catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});
