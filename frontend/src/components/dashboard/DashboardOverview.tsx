import { Activity, Zap, AlertTriangle, Lightbulb, Factory } from 'lucide-react';
import { useTranslation } from '../../context/TranslationContext';
import TemperatureControl from './TemperatureControl';
import TwilightControl from './TwilightControl';

export default function DashboardOverview() {
    const { t, language } = useTranslation();

    const stats = [
        { labelKey: 'dashboard.production', value: '87%', change: '+2.5%', icon: Factory, color: 'blue' },
        { labelKey: 'dashboard.energy', value: '2.3 MW', change: '-5%', icon: Zap, color: 'yellow' },
        { labelKey: 'dashboard.activeAlarms', value: '3', change: '+1', icon: AlertTriangle, color: 'red' },
        { labelKey: 'dashboard.lighting', value: '146', change: '0', suffix: 'dashboard.zones', icon: Lightbulb, color: 'green' },
    ];

    // Dynamic locale for date based on language
    const dateLocale = language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-FR';

    const monitoringZones = [
        { name: 'Extrusion A', area: 'Ligne principale', status: 'stable' as const, load: 82, temperature: 68, vibration: 0.12, signal: 97, alerts: 0 },
        { name: 'Conditionnement', area: 'Zone emballage', status: 'watch' as const, load: 64, temperature: 55, vibration: 0.21, signal: 88, alerts: 1 },
        { name: 'Salle électrique', area: 'Alimentation', status: 'critical' as const, load: 91, temperature: 73, vibration: 0.31, signal: 72, alerts: 2 },
    ];

    const statusStyles = {
        stable: 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 border border-green-200 dark:border-green-500/30',
        watch: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30',
        critical: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400 border border-red-200 dark:border-red-500/30',
    };

    const averageSignal = Math.round(monitoringZones.reduce((sum, zone) => sum + zone.signal, 0) / monitoringZones.length);
    const totalAlerts = monitoringZones.reduce((sum, zone) => sum + zone.alerts, 0);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    {t('dashboard.title')}
                </h1>
                <span className="text-sm text-slate-500 dark:text-slate-400 font-mono">
                    {new Date().toLocaleDateString(dateLocale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    const colorClasses = {
                        blue: 'bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400',
                        yellow: 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
                        red: 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400',
                        green: 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400',
                    };

                    return (
                        <div
                            key={stat.labelKey}
                            className="bg-white dark:bg-[#1e293b] rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm hover:shadow-md transition-all"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                                    <Icon className="h-6 w-6" />
                                </div>
                                <span className={`text-xs font-bold ${stat.change.startsWith('+') ? 'text-green-600' :
                                        stat.change.startsWith('-') ? 'text-red-600' : 'text-slate-400'
                                    }`}>
                                    {stat.change}
                                </span>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">
                                {stat.value} {stat.suffix && t(stat.suffix)}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {t(stat.labelKey)}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Monitoring Zone */}
            <div className="bg-white dark:bg-[#1e293b] rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-3">
                        <Activity className="h-5 w-5 text-blue-500 mt-1" />
                        <div>
                            <h2 className="font-bold text-slate-800 dark:text-white">{t('dashboard.monitoringZoneTitle')}</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.monitoringSubtitle')}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <div className="px-4 py-2 rounded-lg bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30">
                            <p className="text-[10px] uppercase font-semibold text-green-700 dark:text-green-300 tracking-wide">{t('dashboard.metric.uptime')}</p>
                            <p className="text-lg font-bold text-green-800 dark:text-green-200">99.2%</p>
                        </div>
                        <div className="px-4 py-2 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30">
                            <p className="text-[10px] uppercase font-semibold text-blue-700 dark:text-blue-300 tracking-wide">{t('dashboard.metric.signal')}</p>
                            <p className="text-lg font-bold text-blue-800 dark:text-blue-200">{averageSignal}%</p>
                        </div>
                        <div className="px-4 py-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
                            <p className="text-[10px] uppercase font-semibold text-amber-700 dark:text-amber-300 tracking-wide">{t('dashboard.metric.alerts')}</p>
                            <p className={`text-lg font-bold ${totalAlerts ? 'text-amber-800 dark:text-amber-200' : 'text-emerald-700 dark:text-emerald-200'}`}>{totalAlerts}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
                    {monitoringZones.map((zone) => (
                        <div
                            key={zone.name}
                            className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <p className="text-sm font-bold text-slate-800 dark:text-white">{zone.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{zone.area}</p>
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusStyles[zone.status]}`}>
                                    {t(`dashboard.status.${zone.status}`)}
                                </span>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                        <span>{t('dashboard.metric.load')}</span>
                                        <span className="font-semibold text-slate-800 dark:text-white">{zone.load}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden mt-1">
                                        <div
                                            className={`${zone.status === 'critical' ? 'bg-red-500' : zone.status === 'watch' ? 'bg-amber-500' : 'bg-green-500'} h-full`}
                                            style={{ width: `${zone.load}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
                                    <div className="flex items-center justify-between">
                                        <span>{t('dashboard.metric.temperature')}</span>
                                        <span className="font-semibold text-slate-800 dark:text-white">{zone.temperature}°C</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>{t('dashboard.metric.vibration')}</span>
                                        <span className="font-semibold text-slate-800 dark:text-white">{zone.vibration} g</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>{t('dashboard.metric.signal')}</span>
                                        <span className="font-semibold text-slate-800 dark:text-white">{zone.signal}%</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>{t('dashboard.metric.alerts')}</span>
                                        <span className={`font-semibold ${zone.alerts ? 'text-amber-600 dark:text-amber-400' : 'text-green-600 dark:text-green-400'}`}>
                                            {zone.alerts}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Climate & Lighting Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TemperatureControl />
                <TwilightControl />
            </div>
        </div>
    );
}
