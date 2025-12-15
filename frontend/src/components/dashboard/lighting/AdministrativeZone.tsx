import { useState, useEffect } from 'react';
import { Lightbulb, Power, RefreshCw, Blinds, ChevronUp, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

import { useWebSocket } from '../../../hooks/useWebSocket';

import { initialZones, Zone } from '../../../data/zones';

type AdminCategory = 'bureaux' | 'reunion' | 'sanitaires' | 'exterieur' | 'securite' | 'commun' | 'technique' | 'production';
type ControlType = 'all' | 'dimmable' | 'switch' | 'with-blinds' | 'lighting-only';

interface AdminCategoryConfig {
    id: AdminCategory;
    name: string;
    zoneIds: string[];
}

const adminCategories: AdminCategoryConfig[] = [
    {
        id: 'bureaux',
        name: 'Bureaux & Administration',
        zoneIds: [
            'bureau-directeur',
            'bureau-medecin',
            'responsible-comptabilite',
            'open-space'
        ]
    },
    {
        id: 'reunion',
        name: 'Salles de réunion',
        zoneIds: [
            'salle-reunion',
            'salle-reunion-equipe1',
            'salle-reunion-equipe2',
            'salle-attente'
        ]
    },
    {
        id: 'sanitaires',
        name: 'Sanitaires & Vestiaires',
        zoneIds: ['sanitaire-f', 'sanitaire-h', 'vestiaire-h', 'cabines-douche', 'casiers-doubles',
            'wc-1', 'wc-2', 'wc-3', 'wc-4', 'wc-5', 'wc-6',
            'wcf-1', 'wcf-2', 'wcf-3', 'wcf-4',
            'wch-1', 'wch-2', 'wch-3', 'wch-4']
    },
    {
        id: 'exterieur',
        name: 'Extérieur & Parking',
        zoneIds: ['exterieur-arriere', 'exterieur-avant', 'exterieur-droit', 'exterieur-gauche', 'parking', 'jardin']
    },
    {
        id: 'securite',
        name: 'Sécurité & Gardiennage',
        zoneIds: ['loge-gardien-1', 'loge-gardien-2', 'loge-gardien-2-bis', 'loge-gardien-3', 'cabine-chauffeur1', 'cabine-chauffeur2']
    },
    {
        id: 'commun',
        name: 'Espaces communs',
        zoneIds: ['hall-central', 'couloir-h-central', 'espace-prive', 'salle-examen']
    },
    {
        id: 'technique',
        name: 'Technique & Stockage',
        zoneIds: ['local-compresseur', 'local-poste-liv-trans', 'poste-transformation', 'magasin-pieces-rechange']
    },
    {
        id: 'production',
        name: 'Production & Logistique',
        zoneIds: ['quaie-expedition', 'cuisine-finition', 'echantillonnage', 'douanier1', 'douanier2']
    }
];

export default function AdministrativeZone() {
    const [zones, setZones] = useState<Zone[]>(initialZones);
    const [activeCategory, setActiveCategory] = useState<AdminCategory>('bureaux');
    const [controlTypeFilter, setControlTypeFilter] = useState<ControlType>('all');
    const { isConnected, subscribe, unsubscribe, sendMessage } = useWebSocket();

    // Filter zones by active category and control type
    const filteredZones = zones.filter(zone => {
        const category = adminCategories.find(cat => cat.id === activeCategory);
        const inCategory = category?.zoneIds.includes(zone.id);

        if (!inCategory) return false;
        if (controlTypeFilter === 'all') return true;
        if (controlTypeFilter === 'with-blinds') return zone.hasBlinds;
        if (controlTypeFilter === 'lighting-only') return !zone.hasBlinds;
        return zone.type === controlTypeFilter;
    });

    // Subscribe to WebSocket events for real-time updates
    useEffect(() => {

        // Subscribe to lighting status updates
        subscribe('lighting:status', (data: any) => {
            setZones(prev => prev.map(z =>
                z.id === data.zone
                    ? { ...z, status: data.status, dimming: data.value || z.dimming }
                    : z
            ));
        });

        // Subscribe to blind status updates
        subscribe('blind:status', (data: any) => {
            setZones(prev => prev.map(z => {
                if (z.id === data.zone && z.blinds) {
                    const updatedBlinds = z.blinds.map(blind =>
                        blind.id === data.blind
                            ? { ...blind, position: data.position }
                            : blind
                    );
                    return { ...z, blinds: updatedBlinds };
                }
                return z;
            }));
        });

        return () => {
            unsubscribe('lighting:status');
            unsubscribe('blind:status');
        };
    }, [subscribe, unsubscribe]);

    const resetZones = () => {
        setZones(initialZones);
        toast.success('Zones reset to initial state');
    }

    const toggleAll = (state: 'on' | 'off') => {
        // Only toggle zones in the active category
        setZones(prev => prev.map(z => {
            const category = adminCategories.find(cat => cat.id === activeCategory);
            if (category?.zoneIds.includes(z.id)) {
                return { ...z, status: state };
            }
            return z;
        }));
        toast.success(`All zones in ${adminCategories.find(c => c.id === activeCategory)?.name} turned ${state.toUpperCase()}`);
    };

    const toggleZone = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === 'on' ? 'off' : 'on';

        // Update local state immediately for instant feedback
        setZones(zones.map(z => z.id === id ? { ...z, status: newStatus } : z));

        // Send command via WebSocket to Node-RED
        sendMessage({
            type: 'lighting:control',
            zone: id,
            action: newStatus,
            timestamp: new Date().toISOString()
        });
    };

    const handleDimming = async (id: string, value: number) => {
        // Update local state immediately for instant feedback
        setZones(zones.map(z => z.id === id ? { ...z, dimming: value } : z));

        // Send command via WebSocket to Node-RED
        sendMessage({
            type: 'lighting:control',
            zone: id,
            action: 'dim',
            value: value,
            timestamp: new Date().toISOString()
        });
    };

    const handleBlindControl = (zoneId: string, blindId: string, action: 'up' | 'down' | 'stop', position?: number) => {
        // Update local state immediately for instant feedback
        setZones(zones.map(z => {
            if (z.id === zoneId && z.blinds) {
                const updatedBlinds = z.blinds.map(blind => {
                    if (blind.id === blindId) {
                        let newPosition = blind.position;
                        if (action === 'up') newPosition = 100;
                        else if (action === 'down') newPosition = 0;
                        else if (position !== undefined) newPosition = position;
                        return { ...blind, position: newPosition };
                    }
                    return blind;
                });
                return { ...z, blinds: updatedBlinds };
            }
            return z;
        }));

        // Send command via WebSocket to Node-RED
        sendMessage({
            type: 'blind:control',
            zone: zoneId,
            blind: blindId,
            action: `blind_${action}`,
            position: position !== undefined ? position : (action === 'up' ? 100 : action === 'down' ? 0 : undefined),
            timestamp: new Date().toISOString()
        });
    };

    const handleAllBlinds = (zoneId: string, action: 'up' | 'down' | 'stop') => {
        const zone = zones.find(z => z.id === zoneId);

        // Update local state immediately for instant feedback
        setZones(zones.map(z => {
            if (z.id === zoneId && z.blinds) {
                const updatedBlinds = z.blinds.map(blind => ({
                    ...blind,
                    position: action === 'up' ? 100 : action === 'down' ? 0 : blind.position
                }));
                return { ...z, blinds: updatedBlinds };
            }
            return z;
        }));

        // Send command for each blind via WebSocket to Node-RED
        if (zone?.blinds) {
            zone.blinds.forEach(blind => {
                sendMessage({
                    type: 'blind:control',
                    zone: zoneId,
                    blind: blind.id,
                    action: `blind_${action}`,
                    position: action === 'up' ? 100 : action === 'down' ? 0 : undefined,
                    timestamp: new Date().toISOString()
                });
            });
        }

        toast.success(`All blinds ${action === 'up' ? 'opened' : action === 'down' ? 'closed' : 'stopped'}`);
    };

    return (
        <div className="space-y-6">
            {/* Category Navigation */}
            <div className="bg-white dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {adminCategories.map((category) => (
                        <button
                            key={category.id}
                            onClick={() => setActiveCategory(category.id)}
                            className={clsx(
                                "px-3 py-2.5 rounded-lg font-semibold text-xs transition-all text-center",
                                activeCategory === category.id
                                    ? "bg-blue-500 text-white shadow-md shadow-blue-500/20"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                            )}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Control Type Filter */}
            <div className="bg-white dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 mr-2">Filtre par type:</span>
                    <button
                        onClick={() => setControlTypeFilter('all')}
                        className={clsx(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            controlTypeFilter === 'all'
                                ? "bg-slate-700 dark:bg-slate-600 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                        )}
                    >
                        Tous
                    </button>
                    <button
                        onClick={() => setControlTypeFilter('dimmable')}
                        className={clsx(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            controlTypeFilter === 'dimmable'
                                ? "bg-purple-500 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                        )}
                    >
                        Dimmable
                    </button>
                    <button
                        onClick={() => setControlTypeFilter('switch')}
                        className={clsx(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            controlTypeFilter === 'switch'
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                        )}
                    >
                        KNX Switch
                    </button>
                    <button
                        onClick={() => setControlTypeFilter('with-blinds')}
                        className={clsx(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            controlTypeFilter === 'with-blinds'
                                ? "bg-amber-500 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                        )}
                    >
                        Avec Stores
                    </button>
                    <button
                        onClick={() => setControlTypeFilter('lighting-only')}
                        className={clsx(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            controlTypeFilter === 'lighting-only'
                                ? "bg-teal-500 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                        )}
                    >
                        Éclairage seul
                    </button>
                </div>
            </div>

            {/* Control Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900/50 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300 gap-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-semibold text-blue-600 dark:text-blue-400">
                        {adminCategories.find(c => c.id === activeCategory)?.name}
                    </h2>
                    {/* WebSocket Connection Indicator */}
                    <div className={clsx(
                        "flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-semibold uppercase",
                        isConnected
                            ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                            : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                    )}>
                        <span className={clsx(
                            "h-1.5 w-1.5 rounded-full",
                            isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"
                        )}></span>
                        {isConnected ? 'Connected' : 'Disconnected'}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => toggleAll('on')}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold rounded-lg shadow-sm transition-colors"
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
                    <button onClick={resetZones} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 transition-colors">
                        <RefreshCw className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Zones Grid */}
            <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                {filteredZones.map((zone) => (
                    <div
                        key={zone.id}
                        className={clsx(
                            "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors group shadow-sm",
                            zone.hasBlinds && zone.blinds && zone.blinds.length > 1 ? "md:col-span-2" : ""
                        )}
                        style={{
                            gridColumn: zone.hasBlinds && zone.blinds && zone.blinds.length > 2 ? 'span 2' : 'auto'
                        }}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex-1 min-w-0 pr-2">
                                <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-200 line-clamp-2 leading-tight mb-1">{zone.name}</h3>
                                <span className={clsx("text-[10px] uppercase font-bold px-2 py-0.5 rounded-full inline-block", zone.status === 'on' ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400" : "bg-slate-100 dark:bg-slate-800 text-slate-500")}>
                                    {zone.status === 'on' ? 'ACTIVE' : 'OFF'}
                                </span>
                            </div>
                            <div className="flex gap-2">
                                {zone.hasLighting && (
                                    <button
                                        onClick={() => toggleZone(zone.id, zone.status)}
                                        className={clsx("p-2 rounded-full transition-all duration-300 transform group-hover:scale-105",
                                            zone.status === 'on'
                                                ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
                                                : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                                        )}
                                    >
                                        <Power className="h-5 w-5" />
                                    </button>
                                )}
                                {zone.hasBlinds && (
                                    <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/30">
                                        <Blinds className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Lighting Controls */}
                        {zone.hasLighting && (
                            <>
                                {zone.type === 'dimmable' && (
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-xs text-slate-500">
                                            <span className="flex items-center gap-1"><Lightbulb className="h-3 w-3" /> Dimming</span>
                                            <span>{zone.dimming}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={zone.dimming}
                                            onChange={(e) => handleDimming(zone.id, parseInt(e.target.value))}
                                            className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                            disabled={zone.status === 'off'}
                                        />
                                    </div>
                                )}
                                {zone.type === 'switch' && !zone.hasBlinds && (
                                    <div className="pt-2">
                                        <p className="text-xs text-slate-400 dark:text-slate-600 italic">On/Off Only</p>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Separator if both lighting and blinds */}
                        {zone.hasLighting && zone.hasBlinds && (
                            <div className="my-4 border-t border-slate-200 dark:border-slate-700 pt-4">
                                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1">
                                    <Blinds className="h-3 w-3" /> Stores & Volets
                                </p>
                            </div>
                        )}

                        {/* Blinds Controls */}
                        {zone.hasBlinds && zone.blinds && (
                            <div className="space-y-4">
                                {/* All Blinds Controls */}
                                <div className="flex gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                                    <button
                                        onClick={() => handleAllBlinds(zone.id, 'up')}
                                        className="flex-1 py-2 px-3 bg-green-500 hover:bg-green-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
                                    >
                                        <ChevronUp className="h-4 w-4" /> Tous Ouvrir
                                    </button>
                                    <button
                                        onClick={() => handleAllBlinds(zone.id, 'down')}
                                        className="flex-1 py-2 px-3 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1"
                                    >
                                        <ChevronDown className="h-4 w-4" /> Tous Fermer
                                    </button>
                                </div>

                                {/* Individual Blinds */}
                                {zone.blinds.map((blind) => (
                                    <div key={blind.id} className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{blind.name}</span>
                                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{blind.position}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={blind.position}
                                            onChange={(e) => handleBlindControl(zone.id, blind.id, 'stop', parseInt(e.target.value))}
                                            className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleBlindControl(zone.id, blind.id, 'up')}
                                                className="flex-1 py-1.5 px-2 bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 text-green-700 dark:text-green-400 text-xs font-semibold rounded transition-colors flex items-center justify-center gap-1"
                                            >
                                                <ChevronUp className="h-3 w-3" /> Ouvrir
                                            </button>
                                            <button
                                                onClick={() => handleBlindControl(zone.id, blind.id, 'down')}
                                                className="flex-1 py-1.5 px-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 text-xs font-semibold rounded transition-colors flex items-center justify-center gap-1"
                                            >
                                                <ChevronDown className="h-3 w-3" /> Fermer
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

