import { useEffect, useRef, useState, useCallback } from 'react';

const RECONNECT_DELAY = 1000;

export const useWebSocket = () => {
    const wsRef = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const subscribersRef = useRef<Map<string, ((data: any) => void)[]>>(new Map());

    useEffect(() => {
        let reconnectTimer: NodeJS.Timeout;

        const connect = () => {
            // Dynamic WebSocket URL matching Node-RED port 1880
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const hostname = window.location.hostname;
            const wsUrl = `${protocol}//${hostname}:1880/ws/smart-factory`;

            console.log("Connecting to Smart Factory Node-RED at:", wsUrl);
            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log("Smart Factory WS Connected");
                setIsConnected(true);
            };

            ws.onclose = () => {
                console.log("Smart Factory WS Closed. Reconnecting...");
                setIsConnected(false);
                reconnectTimer = setTimeout(connect, RECONNECT_DELAY);
            };

            ws.onerror = (err) => {
                console.error("Smart Factory WS Error:", err);
                ws.close();
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    // Dispatch to subscribers based on message type
                    // Expecting data format: { type: "lighting:status", ... }
                    if (data.type) {
                        const subs = subscribersRef.current.get(data.type);
                        if (subs) {
                            subs.forEach(callback => callback(data));
                        }
                    }
                } catch (e) {
                    console.error("Failed to parse WS message:", e);
                }
            };
        };

        connect();

        return () => {
            clearTimeout(reconnectTimer);
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, []);

    const subscribe = useCallback((event: string, callback: (data: any) => void) => {
        if (!subscribersRef.current.has(event)) {
            subscribersRef.current.set(event, []);
        }
        subscribersRef.current.get(event)?.push(callback);
    }, []);

    const unsubscribe = useCallback((event: string) => {
        subscribersRef.current.delete(event);
    }, []);

    const sendMessage = useCallback((data: any) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(data));
        } else {
            console.warn("WebSocket not connected, cannot send:", data);
        }
    }, []);

    return { isConnected, subscribe, unsubscribe, sendMessage };
};
