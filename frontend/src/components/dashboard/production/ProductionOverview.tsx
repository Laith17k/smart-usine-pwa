import { useState } from 'react';
import { Play, Square, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductionOverview() {
    const [status, setStatus] = useState<'stopped' | 'running' | 'maintenance'>('stopped');

    const handleStart = () => {
        setStatus('running');
        toast.success('Production Line started');
    };

    const handleStop = () => {
        setStatus('stopped');
        toast('Production Line stopped', { icon: '🛑' });
    };

    return (
        <div className="text-center space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left mb-8">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl flex items-center justify-between shadow-sm transition-colors duration-300">
                    <div>
                        <p className="text-slate-500 dark:text-slate-500 text-sm">Global OEE</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">87.5%</p>
                    </div>
                    <Activity className="text-blue-500 h-8 w-8" />
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl flex items-center justify-between shadow-sm transition-colors duration-300">
                    <div>
                        <p className="text-slate-500 dark:text-slate-500 text-sm">Active Orders</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">12</p>
                    </div>
                    <Activity className="text-green-500 h-8 w-8" />
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl flex items-center justify-between shadow-sm transition-colors duration-300">
                    <div>
                        <p className="text-slate-500 dark:text-slate-500 text-sm">Downtime</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">00:15:00</p>
                    </div>
                    <Activity className="text-orange-500 h-8 w-8" />
                </div>
            </div>

            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-slate-500 dark:text-slate-400">Global Status:</span>
                    <span className={status === 'running' ? 'text-green-600 dark:text-green-500 font-bold' : 'text-red-500 font-bold'}>{status.toUpperCase()}</span>
                </div>
            </div>

            <div className="flex justify-center gap-8">
                <button
                    onClick={handleStart}
                    disabled={status === 'running'}
                    className="group flex flex-col items-center gap-4 p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-green-500/50 hover:bg-green-50 dark:hover:bg-green-500/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                    <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play className="h-10 w-10 text-green-600 dark:text-green-500 pl-1" />
                    </div>
                    <span className="text-xl font-medium text-slate-600 dark:text-slate-300 group-hover:text-green-600 dark:group-hover:text-green-400">START ALL</span>
                </button>

                <button
                    onClick={handleStop}
                    disabled={status === 'stopped'}
                    className="group flex flex-col items-center gap-4 p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-red-500/50 hover:bg-red-50 dark:hover:bg-red-500/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                    <div className="h-20 w-20 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Square className="h-10 w-10 text-red-600 dark:text-red-500" />
                    </div>
                    <span className="text-xl font-medium text-slate-600 dark:text-slate-300 group-hover:text-red-600 dark:group-hover:text-red-400">EMERGENCY STOP</span>
                </button>
            </div>
        </div>
    );
}
