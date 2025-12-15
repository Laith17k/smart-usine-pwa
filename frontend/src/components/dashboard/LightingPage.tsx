import { useState } from 'react';
import { Building2, Lightbulb } from 'lucide-react';
import clsx from 'clsx';
import { useTranslation } from '../../context/TranslationContext';
import AdministrativeZone from './lighting/AdministrativeZone';
import DaliZone from './lighting/DaliZone';

type Tab = 'admin' | 'dali';

export default function LightingPage() {
    const [activeTab, setActiveTab] = useState<Tab>('admin');
    const { t } = useTranslation();

    return (
        <div className="flex flex-col h-full space-y-6">

            {/* Zone Selector Strip */}
            <div className="bg-white dark:bg-[#1e293b] p-2 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 flex overflow-x-auto gap-2">
                <button
                    onClick={() => setActiveTab('admin')}
                    className={clsx(
                        "flex items-center px-6 py-3 rounded-lg font-bold uppercase text-xs tracking-wider transition-all whitespace-nowrap min-w-[120px] justify-center flex-1",
                        activeTab === 'admin'
                            ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50 scale-[1.02]"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-200"
                    )}
                >
                    <Building2 className={clsx("h-4 w-4 mr-2", activeTab === 'admin' ? "text-white" : "text-blue-500")} />
                    {t('lighting.administrative')}
                </button>
                <button
                    onClick={() => setActiveTab('dali')}
                    className={clsx(
                        "flex items-center px-6 py-3 rounded-lg font-bold uppercase text-xs tracking-wider transition-all whitespace-nowrap min-w-[120px] justify-center flex-1",
                        activeTab === 'dali'
                            ? "bg-yellow-500 text-white shadow-lg shadow-yellow-900/50 scale-[1.02]"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-200"
                    )}
                >
                    <Lightbulb className={clsx("h-4 w-4 mr-2", activeTab === 'dali' ? "text-white" : "text-yellow-500")} />
                    {t('lighting.daliControl')}
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 bg-white dark:bg-[#1e293b]/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm overflow-y-auto">
                {activeTab === 'admin' ? <AdministrativeZone /> : <DaliZone />}
            </div>
        </div>
    );
}

