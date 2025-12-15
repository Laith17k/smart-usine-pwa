import { useState } from 'react';
import { Video, Camera, Radio, Maximize2, Minimize2, RefreshCw } from 'lucide-react';
import { useTranslation } from '../../context/TranslationContext';

interface Workshop {
    id: string;
    name: string;
    cameraId: string;
    status: 'online' | 'offline' | 'recording';
    location: string;
}

export default function VisionPage() {
    const { t } = useTranslation();
    const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
    const [, setRefreshKey] = useState(0);

    const workshops: Workshop[] = [
        { id: '1', name: 'Atelier Broyage', cameraId: 'CAM-001', status: 'online', location: 'Zone A - Niveau 1' },
        { id: '2', name: 'Atelier Mélange', cameraId: 'CAM-002', status: 'online', location: 'Zone A - Niveau 1' },
        { id: '3', name: 'Zone Extrusion', cameraId: 'CAM-003', status: 'recording', location: 'Zone B - Niveau 2' },
        { id: '4', name: 'Zone Sérigraphie', cameraId: 'CAM-004', status: 'online', location: 'Zone B - Niveau 2' },
        { id: '5', name: 'Zone Conditionnement', cameraId: 'CAM-005', status: 'online', location: 'Zone C - Niveau 1' },
        { id: '6', name: 'Atelier Maintenance', cameraId: 'CAM-006', status: 'offline', location: 'Zone D - Sous-sol' },
    ];

    const getStatusColor = (status: Workshop['status']) => {
        switch (status) {
            case 'online':
                return 'bg-green-500';
            case 'recording':
                return 'bg-red-500 animate-pulse';
            case 'offline':
                return 'bg-slate-400';
        }
    };

    const getStatusText = (status: Workshop['status']) => {
        switch (status) {
            case 'online':
                return t('vision.statusOnline');
            case 'recording':
                return t('vision.statusRecording');
            case 'offline':
                return t('vision.statusOffline');
        }
    };

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                        <Video className="h-7 w-7 text-blue-500" />
                        {t('vision.title')}
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {t('vision.subtitle')}
                    </p>
                </div>
                <button
                    onClick={handleRefresh}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all transform hover:scale-105 active:scale-95"
                >
                    <RefreshCw className="h-4 w-4" />
                    {t('vision.refresh')}
                </button>
            </div>

            {/* Main Camera View */}
            {selectedCamera && (
                <div className="bg-white dark:bg-[#1e293b] rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-lg">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                                {workshops.find(w => w.cameraId === selectedCamera)?.name}
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {workshops.find(w => w.cameraId === selectedCamera)?.cameraId}
                            </p>
                        </div>
                        <button
                            onClick={() => setSelectedCamera(null)}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <Minimize2 className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                        </button>
                    </div>
                    <div className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <Camera className="h-16 w-16 text-slate-600 mx-auto mb-4 animate-pulse" />
                                <p className="text-slate-400 text-sm">{t('vision.liveStream')}</p>
                                <p className="text-slate-500 text-xs mt-2">{selectedCamera}</p>
                            </div>
                        </div>
                        {/* Live Indicator */}
                        <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-500 px-3 py-1 rounded-full">
                            <Radio className="h-4 w-4 text-white animate-pulse" />
                            <span className="text-white text-xs font-bold uppercase">{t('vision.live')}</span>
                        </div>
                        {/* Timestamp */}
                        <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg">
                            <span className="text-white text-xs font-mono">
                                {new Date().toLocaleTimeString()}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Camera Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {workshops.map((workshop) => (
                    <div
                        key={workshop.id}
                        className="bg-white dark:bg-[#1e293b] rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                        onClick={() => setSelectedCamera(workshop.cameraId)}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {workshop.name}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                    {workshop.location}
                                </p>
                            </div>
                            <div className={`h-3 w-3 rounded-full ${getStatusColor(workshop.status)}`} />
                        </div>

                        {/* Camera Preview */}
                        <div className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden mb-3 group-hover:ring-2 group-hover:ring-blue-500 transition-all">
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Camera className="h-10 w-10 text-slate-600" />
                            </div>
                            {workshop.status !== 'offline' && (
                                <div className="absolute top-2 left-2 flex items-center gap-1 bg-red-500/90 px-2 py-0.5 rounded">
                                    <Radio className="h-3 w-3 text-white animate-pulse" />
                                    <span className="text-white text-[10px] font-bold uppercase">
                                        {workshop.status === 'recording' ? 'REC' : 'LIVE'}
                                    </span>
                                </div>
                            )}
                            {/* Expand Button */}
                            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="bg-black/60 backdrop-blur-sm p-2 rounded-lg">
                                    <Maximize2 className="h-4 w-4 text-white" />
                                </div>
                            </div>
                        </div>

                        {/* Camera Info */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Camera className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                                <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                                    {workshop.cameraId}
                                </span>
                            </div>
                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                workshop.status === 'online' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' :
                                workshop.status === 'recording' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' :
                                'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}>
                                {getStatusText(workshop.status)}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-green-700 dark:text-green-300">
                                {t('vision.camerasOnline')}
                            </p>
                            <p className="text-3xl font-bold text-green-800 dark:text-green-200 mt-1">
                                {workshops.filter(w => w.status === 'online' || w.status === 'recording').length}
                            </p>
                        </div>
                        <div className="p-3 bg-green-100 dark:bg-green-500/20 rounded-lg">
                            <Video className="h-6 w-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                </div>

                <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                                {t('vision.recording')}
                            </p>
                            <p className="text-3xl font-bold text-red-800 dark:text-red-200 mt-1">
                                {workshops.filter(w => w.status === 'recording').length}
                            </p>
                        </div>
                        <div className="p-3 bg-red-100 dark:bg-red-500/20 rounded-lg">
                            <Radio className="h-6 w-6 text-red-600 dark:text-red-400 animate-pulse" />
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                {t('vision.totalCameras')}
                            </p>
                            <p className="text-3xl font-bold text-slate-800 dark:text-slate-200 mt-1">
                                {workshops.length}
                            </p>
                        </div>
                        <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                            <Camera className="h-6 w-6 text-slate-600 dark:text-slate-400" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
