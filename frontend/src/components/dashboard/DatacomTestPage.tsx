import { useEffect, useRef, useState } from "react";
import { Lightbulb, Wifi, WifiOff, ChevronUp, ChevronDown, Minus, Settings } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

type DeviceType = 'light' | 'dimmer' | 'blind';

interface TestDevice {
    type: DeviceType;
    name: string;
    knxAddress: string;
    state: 'ON' | 'OFF' | 'UNKNOWN';
    value?: number; // For dimmer (0-100) or blind position (0-100)
}

export default function DatacomTestPage() {
    const [wsStatus, setWsStatus] = useState<"CONNECTED" | "DISCONNECTED" | "ERROR">("DISCONNECTED");
    const [showConfig, setShowConfig] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);

    // Test devices
    const [devices, setDevices] = useState<TestDevice[]>([
        { type: 'light', name: 'Test Lampe 1', knxAddress: '0/0/18', state: 'UNKNOWN' },
        { type: 'dimmer', name: 'Test Dimmer 1', knxAddress: '1/3/2', state: 'UNKNOWN', value: 50 },
        { type: 'blind', name: 'Test Volet 1', knxAddress: '2/1/1', state: 'UNKNOWN', value: 50 }
    ]);

    useEffect(() => {
        // WebSocket connection to Node-RED
        // Dynamic WebSocket URL
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const hostname = window.location.hostname;
        const wsUrl = `${protocol}//${hostname}:1880/ws/lamp`;

        let ws: WebSocket;

        try {
            console.log("Connecting to Node-RED at:", wsUrl);
            ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log("Datacom WS Connected");
                setWsStatus("CONNECTED");
                toast.success("Connected to Node-RED Controller");
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    console.log("Received from Node-RED:", data);

                    // Expected formats:
                    // { type: "light_status", address: "0/0/18", state: "ON" }
                    // { type: "dimmer_status", address: "1/3/2", value: 75 }
                    // { type: "blind_status", address: "2/1/1", position: 50 }

                    if (data.type === "light_status") {
                        setDevices(prev => prev.map(d =>
                            d.knxAddress === data.address && d.type === 'light'
                                ? { ...d, state: data.state }
                                : d
                        ));
                    } else if (data.type === "dimmer_status") {
                        setDevices(prev => prev.map(d =>
                            d.knxAddress === data.address && d.type === 'dimmer'
                                ? { ...d, value: data.value, state: data.value > 0 ? 'ON' : 'OFF' }
                                : d
                        ));
                    } else if (data.type === "blind_status") {
                        setDevices(prev => prev.map(d =>
                            d.knxAddress === data.address && d.type === 'blind'
                                ? { ...d, value: data.position }
                                : d
                        ));
                    }
                } catch (e) {
                    console.error("Invalid WS message:", e);
                }
            };

            ws.onclose = () => {
                console.log("Datacom WS Closed");
                setWsStatus("DISCONNECTED");
            };

            ws.onerror = (err) => {
                console.error("Datacom WS Error:", err);
                setWsStatus("ERROR");
                // Don't spam toast on error, user sees the red status icon
            };
        } catch (error) {
            console.error("WebSocket Init Failed:", error);
            setWsStatus("ERROR");
        }

        // Cleanup
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, []);

    const sendLightCommand = (device: TestDevice, state: 'ON' | 'OFF') => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) {
            toast.error("WebSocket not connected");
            return;
        }

        const command = {
            type: 'light_command',
            address: device.knxAddress,
            state: state
        };

        console.log("Sending to Node-RED:", command);
        ws.send(JSON.stringify(command));
        toast.success(`Command sent: ${device.name} ${state}`);
    };

    const sendDimmerCommand = (device: TestDevice, value: number) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) {
            toast.error("WebSocket not connected");
            return;
        }

        const command = {
            type: 'dimmer_command',
            address: device.knxAddress,
            value: value
        };

        console.log("Sending to Node-RED:", command);
        ws.send(JSON.stringify(command));

        // Update local state immediately
        setDevices(prev => prev.map(d =>
            d.knxAddress === device.knxAddress ? { ...d, value: value, state: value > 0 ? 'ON' : 'OFF' } : d
        ));
    };

    const sendBlindCommand = (device: TestDevice, action: 'UP' | 'DOWN' | 'STOP' | 'POSITION', position?: number) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) {
            toast.error("WebSocket not connected");
            return;
        }

        const command = {
            type: 'blind_command',
            address: device.knxAddress,
            action: action,
            position: position
        };

        console.log("Sending to Node-RED:", command);
        ws.send(JSON.stringify(command));
        toast.success(`Command sent: ${device.name} ${action}`);

        // Update local state immediately
        if (action === 'UP') {
            setDevices(prev => prev.map(d =>
                d.knxAddress === device.knxAddress ? { ...d, value: 100 } : d
            ));
        } else if (action === 'DOWN') {
            setDevices(prev => prev.map(d =>
                d.knxAddress === device.knxAddress ? { ...d, value: 0 } : d
            ));
        } else if (position !== undefined) {
            setDevices(prev => prev.map(d =>
                d.knxAddress === device.knxAddress ? { ...d, value: position } : d
            ));
        }
    };

    const updateDeviceAddress = (index: number, address: string) => {
        setDevices(prev => prev.map((d, i) => i === index ? { ...d, knxAddress: address } : d));
    };

    const addDevice = () => {
        const newDevice: TestDevice = {
            type: 'light',
            name: `Test Device ${devices.length + 1}`,
            knxAddress: '0/0/0',
            state: 'UNKNOWN'
        };
        setDevices(prev => [...prev, newDevice]);
        toast.success('Device added');
    };

    const removeDevice = (index: number) => {
        setDevices(prev => prev.filter((_, i) => i !== index));
        toast.success('Device removed');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Datacom Test (Node-RED)</h1>
                <div className="flex items-center gap-3">
                    <div className={clsx("flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium",
                        wsStatus === "CONNECTED" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                            wsStatus === "ERROR" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                                "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
                    )}>
                        {wsStatus === "CONNECTED" ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                        {wsStatus}
                    </div>
                    <button
                        onClick={() => setShowConfig(!showConfig)}
                        className={clsx(
                            "px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-semibold text-sm",
                            showConfig
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        )}
                    >
                        <Settings className="h-4 w-4" />
                        {showConfig ? 'Hide Config' : 'Show Config'}
                    </button>
                </div>
            </div>

            {/* Configuration Panel */}
            {showConfig && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Device Configuration</h3>
                    <div className="space-y-3">
                        {devices.map((device, index) => (
                            <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                <input
                                    type="text"
                                    value={device.name}
                                    onChange={(e) => setDevices(prev => prev.map((d, i) => i === index ? { ...d, name: e.target.value } : d))}
                                    className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-sm"
                                    placeholder="Device name"
                                />
                                <select
                                    value={device.type}
                                    onChange={(e) => setDevices(prev => prev.map((d, i) => i === index ? { ...d, type: e.target.value as DeviceType } : d))}
                                    className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-sm"
                                >
                                    <option value="light">Light</option>
                                    <option value="dimmer">Dimmer</option>
                                    <option value="blind">Blind</option>
                                </select>
                                <input
                                    type="text"
                                    value={device.knxAddress}
                                    onChange={(e) => updateDeviceAddress(index, e.target.value)}
                                    className="w-32 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-sm font-mono"
                                    placeholder="0/0/0"
                                />
                                <button
                                    onClick={() => removeDevice(index)}
                                    className="px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded hover:bg-red-200 dark:hover:bg-red-900/50 text-sm font-semibold"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                    <button
                        onClick={addDevice}
                        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold text-sm"
                    >
                        + Add Device
                    </button>
                </div>
            )}

            {/* Test Devices Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {devices.map((device, index) => (
                    <div key={index} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">

                        {/* UPDATED HEADER with Lightbulb Icon and Localized Status */}
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                {device.type === 'light' || device.type === 'dimmer' ? (
                                    <div className={clsx("p-2 rounded-full transition-colors duration-300",
                                        device.state === 'ON' ? "bg-yellow-100 text-yellow-500" : "bg-slate-100 text-slate-400"
                                    )}>
                                        <Lightbulb className={clsx("h-6 w-6", device.state === 'ON' && "fill-current")} />
                                    </div>
                                ) : (
                                    <div className="p-2 rounded-full bg-slate-100 text-slate-400">
                                        <Settings className="h-6 w-6" />
                                    </div>
                                )}
                                <div>
                                    <h3 className="font-semibold text-slate-800 dark:text-white">{device.name}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        KNX: <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 rounded">{device.knxAddress}</span>
                                    </p>
                                </div>
                            </div>
                            <span className={clsx(
                                "px-2 py-1 rounded-full text-[10px] font-bold uppercase transition-colors duration-300",
                                device.state === 'ON' ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                            )}>
                                {device.state === 'ON' ? 'ALLUMÉ' : (device.state === 'OFF' ? 'ÉTEINT' : 'UNKNOWN')}
                            </span>
                        </div>
                        {/* END UPDATED HEADER */}

                        {/* Light Controls */}
                        {device.type === 'light' && (
                            <div className="space-y-3">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => sendLightCommand(device, 'ON')}
                                        className="flex-1 py-2 px-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg transition-colors text-sm"
                                    >
                                        ON
                                    </button>
                                    <button
                                        onClick={() => sendLightCommand(device, 'OFF')}
                                        className="flex-1 py-2 px-3 bg-slate-400 dark:bg-slate-600 hover:bg-slate-500 dark:hover:bg-slate-500 text-white font-semibold rounded-lg transition-colors text-sm"
                                    >
                                        OFF
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Dimmer Controls */}
                        {device.type === 'dimmer' && (
                            <div className="space-y-3">
                                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                                    <span>Dimming</span>
                                    <span>{device.value}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={device.value || 0}
                                    onChange={(e) => sendDimmerCommand(device, parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => sendDimmerCommand(device, 100)}
                                        className="flex-1 py-2 px-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg transition-colors text-sm"
                                    >
                                        100%
                                    </button>
                                    <button
                                        onClick={() => sendDimmerCommand(device, 50)}
                                        className="flex-1 py-2 px-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors text-sm"
                                    >
                                        50%
                                    </button>
                                    <button
                                        onClick={() => sendDimmerCommand(device, 0)}
                                        className="flex-1 py-2 px-3 bg-slate-400 dark:bg-slate-600 hover:bg-slate-500 dark:hover:bg-slate-500 text-white font-semibold rounded-lg transition-colors text-sm"
                                    >
                                        OFF
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Blind Controls */}
                        {device.type === 'blind' && (
                            <div className="space-y-3">
                                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                                    <span>Position</span>
                                    <span>{device.value}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={device.value || 0}
                                    onChange={(e) => sendBlindCommand(device, 'POSITION', parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                />
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        onClick={() => sendBlindCommand(device, 'UP')}
                                        className="py-2 px-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors text-sm flex items-center justify-center gap-1"
                                    >
                                        <ChevronUp className="h-4 w-4" /> UP
                                    </button>
                                    <button
                                        onClick={() => sendBlindCommand(device, 'STOP')}
                                        className="py-2 px-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm flex items-center justify-center gap-1"
                                    >
                                        <Minus className="h-4 w-4" /> STOP
                                    </button>
                                    <button
                                        onClick={() => sendBlindCommand(device, 'DOWN')}
                                        className="py-2 px-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors text-sm flex items-center justify-center gap-1"
                                    >
                                        <ChevronDown className="h-4 w-4" /> DOWN
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Info Panel */}
            <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-lg p-4 text-sm text-blue-700 dark:text-blue-300">
                    <h4 className="font-semibold mb-2">Architecture du Système</h4>
                    <div className="space-y-1 font-mono text-xs">
                        <div>Frontend (Datacom Test Page)</div>
                        <div className="ml-4">↓ WebSocket: <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">ws://127.0.0.1:1880/ws/lamp</code></div>
                        <div>Node-RED Flow</div>
                        <div className="ml-4">↓ KNX Tunnel</div>
                        <div>KNX Gateway: <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">192.168.1.101:3671</code></div>
                        <div className="ml-4">↓ KNX Bus</div>
                        <div>Physical Devices (Lights, Dimmers, Blinds)</div>
                    </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-lg p-4 text-sm text-amber-700 dark:text-amber-300">
                    <h4 className="font-semibold mb-2">Configuration Requise</h4>
                    <ul className="space-y-1 list-disc list-inside">
                        <li>Node-RED doit être démarré sur <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">http://127.0.0.1:1880</code></li>
                        <li>Flow ID: <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">aa324ef8a5d68d34</code></li>
                        <li>KNX Gateway accessible sur <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">192.168.1.101:3671</code></li>
                        <li>Palette Node-RED: <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">node-red-contrib-knx</code></li>
                    </ul>
                </div>

                <div className="bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/30 rounded-lg p-4 text-sm text-green-700 dark:text-green-300">
                    <h4 className="font-semibold mb-2">Aide au Démarrage</h4>
                    <div className="space-y-2">
                        <div>
                            <strong>1. Démarrer Node-RED:</strong>
                            <code className="block bg-green-100 dark:bg-green-900/50 px-2 py-1 rounded mt-1">node-red</code>
                        </div>
                        <div>
                            <strong>2. Importer le flow:</strong> Voir <code className="bg-green-100 dark:bg-green-900/50 px-1 rounded">docs/NODE_RED_SETUP.md</code>
                        </div>
                        <div>
                            <strong>3. Vérifier les debug logs:</strong> Node-RED → Debug panel (icône bug)
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
