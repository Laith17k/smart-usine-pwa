import { useState } from 'react';
import { Lightbulb, AlertCircle, RefreshCw, Zap, Settings2, X } from 'lucide-react';
import { useWebSocket } from '../../../hooks/useWebSocket';
import toast from 'react-hot-toast';
import clsx from 'clsx';

import { initialDevices, DaliDevice } from '../../../data/zones';

type ZoneCategory = 'main' | 'production2' | 'specialized';

interface CategoryConfig {
    id: ZoneCategory;
    name: string;
    deviceIds: string[];
}

const categories: CategoryConfig[] = [
    {
        id: 'main',
        name: 'Ateliers principaux',
        deviceIds: ['atelier-1', 'atelier-2']
    },
    {
        id: 'production2',
        name: 'Atelier de production 2',
        deviceIds: ['atelier-prod2-1', 'atelier-prod2-2', 'atelier-prod2-3', 'atelier-prod2-4', 'atelier-prod2-5', 'atelier-prod2-6']
    },
    {
        id: 'specialized',
        name: 'Zones spécialisées',
        deviceIds: ['melange', 'broyage', 'extrusion', 'serigraphie', 'maintenance']
    }
];

export default function DaliZone() {
    const { sendMessage } = useWebSocket();
    const [devices, setDevices] = useState<DaliDevice[]>(initialDevices);
    const [selectedZone, setSelectedZone] = useState<DaliDevice | null>(null); // For Modal
    const [activeCategory, setActiveCategory] = useState<ZoneCategory>('main');

    // Filter devices by active category
    const filteredDevices = devices.filter(device => {
        const category = categories.find(cat => cat.id === activeCategory);
        return category?.deviceIds.includes(device.id);
    });

    const resetDevices = () => {
        setDevices(initialDevices);
        toast.success('DALI Zones reset to initial state');
    };

    const toggleAll = (state: 'on' | 'off') => {
        const value = state === 'on' ? 255 : 0;
        // Only toggle devices in the active category
        setDevices(prev => prev.map(d => {
            const category = categories.find(cat => cat.id === activeCategory);
            if (category?.deviceIds.includes(d.id)) {
                return {
                    ...d,
                    value: value,
                    lamps: d.lamps.map(lamp => ({ ...lamp, value: value }))
                };
            }
            return d;
        }));

        // Send global command
        const category = categories.find(c => c.id === activeCategory);
        if (category) {
            category.deviceIds.forEach(deviceId => {
                sendMessage({
                    type: 'dali:control',
                    device: deviceId,
                    value: value,
                    broadcast: true
                });
            });
        }

        toast.success(`All devices in ${categories.find(c => c.id === activeCategory)?.name} turned ${state.toUpperCase()}`);
    };

    const toggleDevice = (id: string, currentValue: number) => {
        const newValue = currentValue > 0 ? 0 : 255;
        setDevices(prev => prev.map(d =>
            d.id === id ? {
                ...d,
                value: newValue,
                lamps: d.lamps.map(lamp => ({ ...lamp, value: newValue }))
            } : d
        ));
    };

    const handleDimming = (id: string, value: number) => {
        setDevices(prev => prev.map(d =>
            d.id === id ? {
                ...d,
                value: value,
                lamps: d.lamps.map(lamp => ({ ...lamp, value: value }))
            } : d
        ));
    };

    const handleLampControl = (zoneId: string, lampId: string, value: number) => {
        setDevices(prevDevices => prevDevices.map(device => {
            if (device.id === zoneId) {
                const updatedLamps = device.lamps.map(lamp =>
                    lamp.id === lampId ? { ...lamp, value } : lamp
                );
                // Update the main device value to the average value of all lamps in the zone
                const averageValue = updatedLamps.reduce((sum, lamp) => sum + lamp.value, 0) / updatedLamps.length;


                return { ...device, lamps: updatedLamps, value: Math.round(averageValue) };
            }
            return device;
        }));

        if (selectedZone) {
            setSelectedZone(prevSelectedZone => {
                if (!prevSelectedZone) return null;
                const updatedLamps = prevSelectedZone.lamps.map(l => l.id === lampId ? { ...l, value } : l);
                // Recalculate average value for the selected zone
                const averageValue = updatedLamps.reduce((sum, lamp) => sum + lamp.value, 0) / updatedLamps.length;
                return { ...prevSelectedZone, lamps: updatedLamps, value: Math.round(averageValue) };
            });
        }
    };

    return (
        <div className="space-y-6">
        {/* Category Navigation */}
        <div className="bg-white dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                    <button
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        className={clsx(
                            "flex-1 min-w-[140px] px-4 py-2.5 rounded-lg font-semibold text-sm transition-all",
                            activeCategory === category.id
                                ? "bg-yellow-500 text-white shadow-md shadow-yellow-500/20"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                        )}
                    >
                        {category.name}
                    </button>
                ))}
            </div>
        </div>

        {/* Control Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900/50 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300 gap-4">
            <h2 className="text-xl font-semibold text-yellow-600 dark:text-yellow-400 flex items-center gap-2">
                <Zap className="h-5 w-5" />
                {categories.find(c => c.id === activeCategory)?.name}
            </h2>

            <div className="flex items-center gap-3">
                <button
                    onClick={() => toggleAll('on')}
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-bold rounded-lg shadow-sm transition-colors"
                >
                    ALL ON
                </button>
                <button
                    onClick={() => toggleAll('off')}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-lg shadow-sm transition-colors"
                >
                    ALL OFF
                </button>
                <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2"></div>
                <button onClick={resetDevices} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 transition-colors">
                    <RefreshCw className="h-5 w-5" />
                </button>
            </div>
        </div>

        {/* Devices Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDevices.map((device) => (
                <div key={device.id} className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 group hover:border-yellow-400 dark:hover:border-yellow-500/30 transition-all shadow-sm">
                    {device.failure && (
                        <div className="absolute top-2 right-2 text-red-500 animate-pulse" title="Ballast Failure Detected">
                            <AlertCircle className="h-5 w-5" />
                        </div>
                    )}

                    <div className="flex items-center gap-4 mb-6">
                        <button
                            onClick={() => toggleDevice(device.id, device.value)}
                            className={clsx("p-3 rounded-full transition-all hover:scale-105 active:scale-95",
                                device.value > 0
                                    ? "bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                            )}
                        >
                            <Lightbulb className="h-6 w-6" />
                        </button>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800 dark:text-white truncate" title={device.name}>{device.name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-mono text-slate-500 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">ADDR: {device.address.toString().padStart(2, '0')}</span>
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded flex items-center gap-1">
                                    {device.lampCount} <span className="text-[10px] font-normal uppercase opacity-70">Lamps</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <input
                            type="range"
                            min="0"
                            max="255"
                            value={device.value}
                            onChange={(e) => handleDimming(device.id, parseInt(e.target.value))}
                            className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                        />

                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleDimming(device.id, 255)}
                                    className={clsx("py-2 px-4 rounded-lg text-xs font-bold transition-colors",
                                        device.value > 0 ? "bg-yellow-500 text-white shadow-md shadow-yellow-500/20" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                                    )}
                                >
                                    ON
                                </button>
                                <button
                                    onClick={() => handleDimming(device.id, 0)}
                                    className={clsx("py-2 px-4 rounded-lg text-xs font-bold transition-colors",
                                        device.value === 0 ? "bg-slate-800 dark:bg-slate-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                                    )}
                                >
                                    OFF
                                </button>
                            </div>
                            <button
                                onClick={() => setSelectedZone(device)}
                                className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                                title="Manage Individual Lamps"
                            >
                                <Settings2 className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {/* Lamp Management Modal */}
        {selectedZone && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white dark:bg-[#0f172a] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col border border-slate-200 dark:border-slate-800 overflow-hidden">
                    {/* Header */}
                    <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                        <div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Zap className="h-5 w-5 text-yellow-500" />
                                {selectedZone.name}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Managing {selectedZone.lampCount} individual ballasts</p>
                        </div>
                        <button
                            onClick={() => setSelectedZone(null)}
                            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors"
                        >
                            <X className="h-6 w-6 text-slate-500" />
                        </button>
                    </div>

                    {/* Lamp Grid */}
                    <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-[#0f172a]">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {selectedZone.lamps?.map((lamp) => (
                                <div key={lamp.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-yellow-400/50 transition-colors">
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-500">
                                            ADDR {lamp.address}
                                        </span>
                                        {lamp.status === 'failure' && (
                                            <AlertCircle className="h-4 w-4 text-red-500" />
                                        )}
                                    </div>
                                    <div className="text-center mb-4">
                                        <Lightbulb className={clsx("h-8 w-8 mx-auto transition-colors duration-300",
                                            lamp.value > 0 ? "text-yellow-500 fill-yellow-500" : "text-slate-300 dark:text-slate-700"
                                        )} />
                                        <div className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{lamp.name}</div>
                                    </div>

                                    <input
                                        type="range"
                                        min="0"
                                        max="255"
                                        value={lamp.value}
                                        onChange={(e) => handleLampControl(selectedZone.id, lamp.id, parseInt(e.target.value))}
                                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-500 mb-3"
                                    />

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleLampControl(selectedZone.id, lamp.id, 255)}
                                            className={clsx("flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                                                lamp.value > 0 ? "bg-yellow-500 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                                            )}
                                        >
                                            On
                                        </button>
                                        <button
                                            onClick={() => handleLampControl(selectedZone.id, lamp.id, 0)}
                                            className={clsx("flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                                                lamp.value === 0 ? "bg-slate-800 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                                            )}
                                        >
                                            Off
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
);
}
