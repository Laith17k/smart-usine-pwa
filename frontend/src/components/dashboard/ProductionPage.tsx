import { useState } from 'react';
import clsx from 'clsx';
import { LayoutDashboard, Factory, Wrench, Layers } from 'lucide-react';
import ProductionOverview from './production/ProductionOverview';
import WorkshopView from './production/WorkshopView';

type Tab = 'overview' | 'broyage' | 'melange' | 'extrusion' | 'serigraphie' | 'maintenance';

export default function ProductionPage() {
    const [activeTab, setActiveTab] = useState<Tab>('overview');

    const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'broyage', label: 'Broyage', icon: Factory },
        { id: 'melange', label: 'Mélange', icon: Layers },
        { id: 'extrusion', label: 'Extrusion', icon: Factory },
        { id: 'serigraphie', label: 'Sérigraphie', icon: Layers },
        { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'overview': return <ProductionOverview />;
            case 'broyage': return <WorkshopView name="Atelier Broyage" machines={3} />;
            case 'melange': return <WorkshopView name="Atelier Mélange" machines={2} />;
            case 'extrusion': return <WorkshopView name="Zone Extrusion" machines={5} />;
            case 'serigraphie': return <WorkshopView name="Zone Sérigraphie" machines={4} />;
            case 'maintenance': return <WorkshopView name="Atelier Maintenance" machines={0} />;
            default: return <ProductionOverview />;
        }
    };

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* Zone Selector Strip */}
            <div className="bg-white dark:bg-[#1e293b] p-2 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 flex overflow-x-auto gap-2 no-scrollbar">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={clsx(
                                "flex items-center px-6 py-3 rounded-lg font-bold uppercase text-xs tracking-wider transition-all whitespace-nowrap min-w-[120px] justify-center",
                                isActive
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50 scale-105"
                                    : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-200"
                            )}
                        >
                            <Icon className={clsx("h-4 w-4 mr-2", isActive ? "text-white" : "text-slate-400")} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div className="flex-1 bg-white dark:bg-[#1e293b]/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm overflow-y-auto">
                {renderContent()}
            </div>
        </div>
    );
}
