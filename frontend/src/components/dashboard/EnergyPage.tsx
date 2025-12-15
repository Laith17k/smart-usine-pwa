import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { Zap, Activity, Battery, TrendingUp } from 'lucide-react';

const data = [
    { name: '00:00', uv: 400, pv: 240 },
    { name: '04:00', uv: 300, pv: 139 },
    { name: '08:00', uv: 2000, pv: 980 },
    { name: '12:00', uv: 2780, pv: 3908 },
    { name: '16:00', uv: 1890, pv: 4800 },
    { name: '20:00', uv: 2390, pv: 3800 },
];

export default function EnergyPage() {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Key Metrics Header */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Current Load</p>
                        <p className="text-2xl font-mono font-bold text-yellow-500">214.5 kW</p>
                    </div>
                    <Zap className="h-8 w-8 text-yellow-500 opacity-20" />
                </div>
                <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Daily Peak</p>
                        <p className="text-2xl font-mono font-bold text-red-500">312.8 kW</p>
                    </div>
                    <Activity className="h-8 w-8 text-red-500 opacity-20" />
                </div>
                <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Power Factor</p>
                        <p className="text-2xl font-mono font-bold text-blue-500">0.94</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-blue-500 opacity-20" />
                </div>
                <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Grid Stability</p>
                        <p className="text-2xl font-mono font-bold text-green-500">99.9%</p>
                    </div>
                    <Battery className="h-8 w-8 text-green-500 opacity-20" />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[500px]">
                {/* Main Consumption Chart */}
                <div className="bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 p-6 rounded-xl shadow-sm flex flex-col">
                    <h3 className="text-slate-800 dark:text-white font-bold mb-6 flex items-center gap-2">
                        <Zap className="h-5 w-5 text-yellow-500" /> Real-time Power Usage
                    </h3>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#e2e8f0"} vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    stroke={isDark ? "#94a3b8" : "#64748b"}
                                    tick={{ fontSize: 12, fontFamily: 'monospace' }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke={isDark ? "#94a3b8" : "#64748b"}
                                    tick={{ fontSize: 12, fontFamily: 'monospace' }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    cursor={{ fill: isDark ? '#334155' : '#f1f5f9', opacity: 0.4 }}
                                    contentStyle={{
                                        backgroundColor: isDark ? '#0f172a' : '#fff',
                                        borderColor: isDark ? '#334155' : '#e2e8f0',
                                        color: isDark ? '#fff' : '#0f172a',
                                        borderRadius: '8px',
                                        fontFamily: 'monospace'
                                    }}
                                />
                                <Bar dataKey="uv" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Voltage Trend */}
                <div className="bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 p-6 rounded-xl shadow-sm flex flex-col">
                    <h3 className="text-slate-800 dark:text-white font-bold mb-6 flex items-center gap-2">
                        <Activity className="h-5 w-5 text-blue-500" /> Voltage Stability (L1-L2-L3)
                    </h3>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#e2e8f0"} vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    stroke={isDark ? "#94a3b8" : "#64748b"}
                                    tick={{ fontSize: 12, fontFamily: 'monospace' }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke={isDark ? "#94a3b8" : "#64748b"}
                                    tick={{ fontSize: 12, fontFamily: 'monospace' }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: isDark ? '#0f172a' : '#fff',
                                        borderColor: isDark ? '#334155' : '#e2e8f0',
                                        color: isDark ? '#fff' : '#0f172a',
                                        borderRadius: '8px',
                                        fontFamily: 'monospace'
                                    }}
                                />
                                <Area type="monotone" dataKey="pv" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorPv)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
