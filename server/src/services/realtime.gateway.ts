import { Server as SocketIOServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { config } from '../config/env';

class RealtimeGateway {
    private io: SocketIOServer | null = null;

    initialize(httpServer: HttpServer) {
        this.io = new SocketIOServer(httpServer, {
            cors: {
                origin: config.corsOrigin,
                methods: ['GET', 'POST'],
            },
            path: '/ws'
        });

        this.io.on('connection', (socket) => {
            console.log('Client connected:', socket.id);

            socket.on('disconnect', () => {
                console.log('Client disconnected:', socket.id);
            });
        });

        console.log('Realtime Gateway initialized');
    }

    broadcast(event: string, data: any) {
        if (this.io) {
            this.io.emit(event, data);
        }
    }
}

export const realtimeGateway = new RealtimeGateway();
