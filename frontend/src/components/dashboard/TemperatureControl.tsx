import { useState, useEffect } from 'react';
import { Thermometer, Flame, Snowflake, Wind, Zap, TrendingDown } from 'lucide-react';
import { useTranslation } from '../../context/TranslationContext';
import { cn } from '../../utils/cn';

type HvacMode = 'heat' | 'cool' | 'fan' | 'off';
type FanLevel = 1 | 2 | 3;

export default function TemperatureControl() {
    const { t } = useTranslation();
    const [hvacMode, setHvacMode] = useState<HvacMode>('off');
    const [fanLevel, setFanLevel] = useState<FanLevel>(1);
    const [targetTemperature, setTargetTemperature] = useState(22);
    const [currentTemperature, setCurrentTemperature] = useState(23.5); // Example current temp
    const recommendedTemp = 21;

    // Simulate temperature changes based on HVAC mode
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTemperature(prev => {
                let newTemp = prev;
                const heatEffect = 0.05 + 0.05 * fanLevel;
                const coolEffect = 0.05 + 0.05 * fanLevel;

                switch (hvacMode) {
                    case 'heat':
                        if (prev < targetTemperature) newTemp += heatEffect;
                        else if (prev > targetTemperature) newTemp -= 0.05; // Natural cooling
                        break;
                    case 'cool':
                        if (prev > targetTemperature) newTemp -= coolEffect;
                        else if (prev < targetTemperature) newTemp += 0.05; // Natural heating
                        break;
                    case 'fan':
                        // Fan only slightly cools
                        if (prev > recommendedTemp) newTemp -= (0.02 * fanLevel);
                        break;
                    case 'off':
                         // Drifts towards a neutral 22 degrees
                        if (Math.abs(prev - 22) < 0.1) return 22;
                        if (prev > 22) newTemp -= 0.05;
                        else newTemp += 0.05;
                        break;
                }
                // Clamp temperature within a reasonable range
                return Math.max(15, Math.min(35, newTemp));
            });
        }, 2000);

        return () => clearInterval(interval);
    }, [hvacMode, targetTemperature, fanLevel, recommendedTemp]);


    const getTempColor = (temp: number) => {
        if (temp < 18) return 'text-blue-500';
        if (temp > 25) return 'text-red-500';
        return 'text-green-500';
    };
    
    const ModeButton = ({ mode, icon: Icon, label }: { mode: HvacMode, icon: React.ElementType, label: string }) => (
        <button
            onClick={() => setHvacMode(mode)}
            className={cn(
                "flex-1 flex flex-col items-center justify-center gap-2 py-3 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl border-2",
                hvacMode === mode
                    ? 'text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300',
                hvacMode === mode && mode === 'heat' ? 'bg-orange-500 border-orange-600' : '',
                hvacMode === mode && mode === 'cool' ? 'bg-blue-500 border-blue-600' : '',
                hvacMode === mode && mode === 'fan' ? 'bg-cyan-500 border-cyan-600' : '',
                hvacMode === mode && mode === 'off' ? 'bg-slate-500 border-slate-600' : '',
                hvacMode !== mode ? 'border-transparent' : '',
            )}
        >
            <Icon className="h-6 w-6" />
            <span className="text-xs font-bold">{label}</span>
        </button>
    );

    const FanLevelButton = ({ level }: { level: FanLevel }) => {
        const activeColor = {
            heat: 'bg-orange-600 text-white',
            cool: 'bg-blue-600 text-white',
            fan: 'bg-cyan-600 text-white',
            off: '',
        };
    
        const inactiveColor = {
            heat: 'bg-orange-200 dark:bg-orange-800/50 text-orange-800 dark:text-orange-200',
            cool: 'bg-blue-200 dark:bg-blue-800/50 text-blue-800 dark:text-blue-200',
            fan: 'bg-cyan-200 dark:bg-cyan-800/50 text-cyan-800 dark:text-cyan-200',
            off: '',
        };
    
        return (
            <button
                onClick={() => setFanLevel(level)}
                className={cn(
                    "flex-1 flex items-center justify-center py-2 rounded-lg transition-colors",
                    fanLevel === level ? activeColor[hvacMode] : inactiveColor[hvacMode]
                )}
            >
                <span className="font-bold">{level}</span>
            </button>
        );
    };

    return (
        <div className="bg-gradient-to-br from-white to-slate-50 dark:from-[#1e293b] dark:to-[#0f172a] rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-lg hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-500/10">
                        <Thermometer className={`h-6 w-6 ${getTempColor(currentTemperature)}`} />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-800 dark:text-white">
                            {t('dashboard.temperatureControl')}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t('dashboard.hvacSystem')}
                        </p>
                    </div>
                </div>
            </div>

            {/* Temperature Display */}
            <div className="relative mb-6 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('dashboard.current')}</p>
                <div className={`text-6xl font-bold font-mono ${getTempColor(currentTemperature)} transition-colors duration-300`}>
                    {currentTemperature.toFixed(1)}
                    <span className="text-3xl align-top">°C</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                    {t('dashboard.target')}: <span className="font-bold">{targetTemperature.toFixed(1)}°C</span>
                </p>
            </div>

            {/* Target Temperature Slider */}
            <div className="mb-8">
                 <input
                    type="range"
                    min="15"
                    max="35"
                    step="0.5"
                    value={targetTemperature}
                    onChange={(e) => setTargetTemperature(parseFloat(e.target.value))}
                    disabled={hvacMode === 'off' || hvacMode === 'fan'}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50
                               [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:transition-all
                               [&::-webkit-slider-thumb]:shadow
                               [&::-webkit-slider-thumb]:border-green-500"
                />
                <div className="flex justify-between mt-1 text-xs text-slate-400 font-mono">
                    <span>15°C</span>
                    <span>35°C</span>
                </div>
            </div>


            {/* HVAC Mode Controls */}
            <div className="grid grid-cols-4 gap-2 mb-6">
                 <ModeButton mode="heat" icon={Flame} label={t('dashboard.heat')} />
                 <ModeButton mode="cool" icon={Snowflake} label={t('dashboard.cool')} />
                 <ModeButton mode="fan" icon={Wind} label={t('dashboard.fan')} />
                 <ModeButton mode="off" icon={Zap} label={t('dashboard.off')} />
            </div>

            {/* Fan Level Controls */}
            {hvacMode !== 'off' && (
                <div className={cn(
                    "mb-6 p-3 rounded-lg",
                    hvacMode === 'heat' && 'bg-orange-100 dark:bg-orange-900/50',
                    hvacMode === 'cool' && 'bg-blue-100 dark:bg-blue-900/50',
                    hvacMode === 'fan' && 'bg-cyan-100 dark:bg-cyan-900/50',
                )}>
                    <p className={cn(
                        "text-center text-sm font-bold mb-2",
                        hvacMode === 'heat' && 'text-orange-800 dark:text-orange-200',
                        hvacMode === 'cool' && 'text-blue-800 dark:text-blue-200',
                        hvacMode === 'fan' && 'text-cyan-800 dark:text-cyan-200',
                    )}>{t('dashboard.fanSpeed')}</p>
                    <div className="flex items-center gap-2">
                        <FanLevelButton level={1} />
                        <FanLevelButton level={2} />
                        <FanLevelButton level={3} />
                    </div>
                </div>
            )}


            {/* Recommended Temperature */}
            <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 rounded-lg p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <TrendingDown className="h-5 w-5 text-green-600 dark:text-green-400" />
                        <span className="text-sm font-semibold text-green-700 dark:text-green-300">
                            {t('dashboard.recommendedTemp')}
                        </span>
                    </div>
                    <span className="text-2xl font-bold font-mono text-green-700 dark:text-green-300">
                        {recommendedTemp}°C
                    </span>
                </div>
            </div>
        </div>
    );
}
