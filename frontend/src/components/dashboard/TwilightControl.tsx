import { useState, useEffect } from 'react';
import { Sunrise, Sunset, Clock, MapPin, Lightbulb, Calendar } from 'lucide-react';
import { useTranslation } from '../../context/TranslationContext';
import * as SunCalc from 'suncalc';
import { LOCATION_CONFIG } from '../../config/location.config';

export default function TwilightControl() {
    const { t } = useTranslation();
    const [sunriseTime, setSunriseTime] = useState('--:--');
    const [sunsetTime, setSunsetTime] = useState('--:--');
    const [nextUpdate, setNextUpdate] = useState<Date | null>(null);

    // Calculer automatiquement les heures de lever/coucher du soleil
    useEffect(() => {
        const updateSunTimes = () => {
            const now = new Date();
            const times = SunCalc.getTimes(now, LOCATION_CONFIG.latitude, LOCATION_CONFIG.longitude);

            // Décalage pour l'éclairage extérieur :
            // - Allumer 2h AVANT le coucher du soleil
            // - Éteindre 2h APRÈS le lever du soleil
            const OFFSET_HOURS = 2;

            const adjustedSunrise = new Date(times.sunrise);
            adjustedSunrise.setHours(adjustedSunrise.getHours() + OFFSET_HOURS);

            const adjustedSunset = new Date(times.sunset);
            adjustedSunset.setHours(adjustedSunset.getHours() - OFFSET_HOURS);

            // Formater les heures au format HH:MM
            const formatTime = (date: Date) => {
                return date.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false
                });
            };

            setSunriseTime(formatTime(adjustedSunrise));
            setSunsetTime(formatTime(adjustedSunset));

            // Calculer la prochaine mise à jour (minuit + 1 minute)
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 1, 0, 0);
            setNextUpdate(tomorrow);
        };

        // Calculer immédiatement au chargement
        updateSunTimes();

        // Mettre à jour toutes les heures pour vérifier si on a passé minuit
        const interval = setInterval(() => {
            const now = new Date();
            if (nextUpdate && now >= nextUpdate) {
                updateSunTimes();
            }
        }, 60000); // Vérifier toutes les minutes

        return () => clearInterval(interval);
    }, [nextUpdate]);

    const currentTime = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });

    const isDaytime = () => {
        const current = currentTime;
        return current >= sunriseTime && current < sunsetTime;
    };

    const isLampOn = !isDaytime(); // Lampe allumée la nuit

    return (
        <div className="bg-gradient-to-br from-white to-slate-50 dark:from-[#1e293b] dark:to-[#0f172a] rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-lg hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg transition-colors duration-500 ${
                        isDaytime()
                            ? 'bg-amber-100 dark:bg-amber-500/10'
                            : 'bg-indigo-100 dark:bg-indigo-500/10'
                    }`}>
                        {isDaytime() ? (
                            <Sunrise className="h-6 w-6 text-amber-500" />
                        ) : (
                            <Sunset className="h-6 w-6 text-indigo-500" />
                        )}
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-800 dark:text-white">
                            {t('dashboard.exteriorLighting')}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t('dashboard.twilightSwitch')}
                        </p>
                    </div>
                </div>

                {/* Lamp Indicator */}
                <div className="flex flex-col items-center gap-2">
                    <div className={`relative p-3 rounded-full transition-all duration-500 ${
                        isLampOn
                            ? 'bg-yellow-100 dark:bg-yellow-500/20 shadow-lg shadow-yellow-500/50'
                            : 'bg-slate-100 dark:bg-slate-800'
                    }`}>
                        <Lightbulb className={`h-8 w-8 transition-all duration-500 ${
                            isLampOn
                                ? 'text-yellow-500 fill-yellow-400 animate-pulse'
                                : 'text-slate-400 dark:text-slate-600'
                        }`} />
                        {isLampOn && (
                            <div className="absolute inset-0 rounded-full bg-yellow-400/20 animate-ping" />
                        )}
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full transition-colors duration-500 ${
                        isLampOn
                            ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-500/40'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700'
                    }`}>
                        {isLampOn ? t('dashboard.lampOn') : t('dashboard.lampOff')}
                    </span>
                </div>
            </div>

            {/* Status Display */}
            <div className="mb-6 p-4 rounded-lg bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                            {t('dashboard.currentTime')}
                        </span>
                    </div>
                    <span className="text-lg font-mono font-bold text-slate-800 dark:text-white">
                        {currentTime}
                    </span>
                </div>

                <div className="flex items-center gap-2 justify-center py-3">
                    <div className={`h-3 w-3 rounded-full animate-pulse ${
                        isDaytime() ? 'bg-amber-500' : 'bg-indigo-500'
                    }`} />
                    <span className={`font-semibold ${
                        isDaytime()
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-indigo-600 dark:text-indigo-400'
                    }`}>
                        {isDaytime() ? t('dashboard.daytime') : t('dashboard.nighttime')}
                    </span>
                </div>
            </div>

            {/* Sunrise/Sunset Display */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Sunrise className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        <span className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                            {t('dashboard.sunrise')}
                        </span>
                    </div>
                    <div className="text-2xl font-bold font-mono text-amber-800 dark:text-amber-200">
                        {sunriseTime}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-500/10 dark:to-purple-500/10 border border-indigo-200 dark:border-indigo-500/30 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Sunset className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                            {t('dashboard.sunset')}
                        </span>
                    </div>
                    <div className="text-2xl font-bold font-mono text-indigo-800 dark:text-indigo-200">
                        {sunsetTime}
                    </div>
                </div>
            </div>

            {/* Auto-calculation Info */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-500/10 dark:to-cyan-500/10 border border-blue-200 dark:border-blue-500/30 rounded-xl p-4">
                <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-blue-700 dark:text-blue-300 font-semibold">
                            Heures calculées automatiquement selon la saison
                        </span>
                    </div>
                    <div className="text-xs text-blue-600 dark:text-blue-400 text-center">
                        Allumage: 2h avant coucher • Extinction: 2h après lever
                    </div>
                    {nextUpdate && (
                        <div className="text-xs text-blue-600 dark:text-blue-400 text-center">
                            Prochaine mise à jour : {nextUpdate.toLocaleDateString('fr-FR')} à minuit
                        </div>
                    )}
                </div>
            </div>

            {/* Location Info */}
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="h-3 w-3" />
                <span>{LOCATION_CONFIG.name}</span>
            </div>
        </div>
    );
}
