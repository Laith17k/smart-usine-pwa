import { useState, useEffect } from 'react';
import { Settings, Users, AlertCircle, Thermometer, Gauge, Play, Square, Power } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface WorkshopProps {
    name: string;
    machines: number;
}

interface Machine {
    id: number;
    status: 'running' | 'stopped';
}

export default function WorkshopView({ name, machines }: WorkshopProps) {
    // Mock data simulation
    const [temp, setTemp] = useState(24);
    const [pressure, setPressure] = useState(1.2);

    // Machine state initialization
    const [machineList, setMachineList] = useState<Machine[]>(() =>
        Array.from({ length: machines }).map((_, i) => ({ id: i, status: 'stopped' }))
    );

    useEffect(() => {
        const interval = setInterval(() => {
            setTemp(prev => prev + (Math.random() - 0.5));
            setPressure(prev => Math.max(0, prev + (Math.random() - 0.5) * 0.1));
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    // Global Controls
    const handleStartAll = () => {
        setMachineList(prev => prev.map(m => ({ ...m, status: 'running' })));
        toast.success(`All machines in ${name} started`);
    };

    const handleStopAll = () => {
        setMachineList(prev => prev.map(m => ({ ...m, status: 'stopped' })));
        toast('Emergency Stop: All machines halted', { icon: '🛑' });
    };

    // Individual Control
    const toggleMachine = (id: number) => {
        setMachineList(prev => prev.map(m => {
            if (m.id === id) {
                const newStatus = m.status === 'running' ? 'stopped' : 'running';
                toast(
                    `Machine ${id + 1} ${newStatus === 'running' ? 'Started' : 'Stopped'}`,
                    { icon: newStatus === 'running' ? '▶️' : '⏹️' }
                );
                return { ...m, status: newStatus };
            }
            return m;
        }));
    };

    const activeCount = machineList.filter(m => m.status === 'running').length;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 gap-4 shadow-sm transition-colors duration-300">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{name}</h2>
                    <div className="flex gap-4 text-sm text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><Settings className="h-4 w-4" /> {activeCount}/{machines} Machines Active</span>
                        <span className="flex items-center gap-1"><Users className="h-4 w-4" /> 3 Operators</span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={handleStartAll}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-colors shadow-md shadow-green-600/20"
                    >
                        <Play className="h-4 w-4 fill-current" /> Start Atelier
                    </button>
                    <button
                        onClick={handleStopAll}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium transition-colors shadow-md shadow-red-600/20"
                    >
                        <Square className="h-4 w-4 fill-current" /> Stop Atelier
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Telemetry Cards */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm transition-colors duration-300">
                    <div className="flex justify-between mb-4">
                        <span className="text-slate-500 dark:text-slate-400">Temperature</span>
                        <Thermometer className="text-orange-500" />
                    </div>
                    <div className="text-3xl font-mono text-slate-800 dark:text-white">{temp.toFixed(1)}°C</div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm transition-colors duration-300">
                    <div className="flex justify-between mb-4">
                        <span className="text-slate-500 dark:text-slate-400">Pressure</span>
                        <Gauge className="text-blue-500" />
                    </div>
                    <div className="text-3xl font-mono text-slate-800 dark:text-white">{pressure.toFixed(2)} Bar</div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm transition-colors duration-300">
                    <div className="flex justify-between mb-4">
                        <span className="text-slate-500 dark:text-slate-400">Alerts</span>
                        <AlertCircle className="text-slate-600" />
                    </div>
                    <div className="text-3xl font-mono text-slate-500">None</div>
                </div>
            </div>

            {/* Simulated Machine List */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm transition-colors duration-300">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 font-semibold text-slate-700 dark:text-slate-300 flex justify-between items-center">
                    <span>Machine Status Matrix</span>
                    <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                        TOTAL: {machines} UNITS
                    </span>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {machineList.map((machine, i) => (
                        <div key={machine.id} className="px-6 py-4 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className={clsx("p-2 rounded-lg", machine.status === 'running' ? "bg-green-100 dark:bg-green-500/10" : "bg-red-100 dark:bg-red-500/10")}>
                                    <Power className={clsx("h-5 w-5", machine.status === 'running' ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500")} />
                                </div>
                                <span className="text-slate-800 dark:text-white font-medium">
                                    Machine {name.substring(0, 3).toUpperCase()}-{(i + 1).toString().padStart(2, '0')}
                                </span>
                            </div>

                            <div className="flex items-center gap-4">
                                <span className={clsx("text-xs font-bold px-2 py-1 rounded uppercase min-w-[80px] text-center",
                                    machine.status === 'running'
                                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/50"
                                        : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50"
                                )}>
                                    {machine.status}
                                </span>

                                <button
                                    onClick={() => toggleMachine(machine.id)}
                                    className={clsx("p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors",
                                        machine.status === 'running' ? "text-red-500 hover:text-red-600" : "text-green-500 hover:text-green-600"
                                    )}
                                    title={machine.status === 'running' ? "Stop Machine" : "Start Machine"}
                                >
                                    {machine.status === 'running' ? <Square className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
