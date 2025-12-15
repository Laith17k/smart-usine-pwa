import { useState } from 'react';
import { AlertTriangle, CheckCircle, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AlarmsPage() {
    const [alarms, setAlarms] = useState([
        { id: 1, message: 'High Temp Zone 1', severity: 'critical', time: '10:42 AM', ack: false },
        { id: 2, message: 'DALI Bus Error', severity: 'warning', time: '09:15 AM', ack: true },
    ]);

    const acknowledge = (id: number) => {
        setAlarms(alarms.map(a => a.id === id ? { ...a, ack: true } : a));
        toast.success('Alarm acknowledged');
    };

    const handleExport = () => {
        const header = "ID,Message,Severity,Time,Status\n";
        const rows = alarms.map(a => `${a.id},"${a.message}",${a.severity},${a.time},${a.ack ? 'Acknowledged' : 'Active'}`).join("\n");
        const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(header + rows);

        const link = document.createElement("a");
        link.setAttribute("href", csvContent);
        link.setAttribute("download", `alarms_report_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Report exported successfully');
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">System Alarms</h1>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                    <Download className="h-4 w-4" />
                    Export Report
                </button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm transition-colors duration-300">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase text-xs">
                        <tr>
                            <th className="px-6 py-4">Severity</th>
                            <th className="px-6 py-4">Message</th>
                            <th className="px-6 py-4">Time</th>
                            <th className="px-6 py-4">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {alarms.map((alarm) => (
                            <tr key={alarm.id} className={alarm.ack ? 'opacity-50' : ''}>
                                <td className="px-6 py-4">
                                    {alarm.severity === 'critical' ? (
                                        <span className="inline-flex items-center text-red-500 font-bold">
                                            <AlertTriangle className="h-4 w-4 mr-2" /> CRITICAL
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center text-yellow-500 font-medium">
                                            <AlertTriangle className="h-4 w-4 mr-2" /> WARNING
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-slate-800 dark:text-white">{alarm.message}</td>
                                <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{alarm.time}</td>
                                <td className="px-6 py-4">
                                    {!alarm.ack ? (
                                        <button
                                            onClick={() => acknowledge(alarm.id)}
                                            className="text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 text-sm font-medium"
                                        >
                                            Acknowledge
                                        </button>
                                    ) : (
                                        <span className="flex items-center text-green-500 text-sm">
                                            <CheckCircle className="h-4 w-4 mr-1" /> Ack
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
