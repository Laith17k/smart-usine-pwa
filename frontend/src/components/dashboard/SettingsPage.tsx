import { useState } from 'react';
import { User, Bell, Shield, Smartphone, Save, Sun, Moon, Globe, Sliders } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from '../../context/TranslationContext';
import { useTheme } from '../../context/ThemeContext';

export default function SettingsPage() {
    const { language, setLanguage, t } = useTranslation();
    const { theme, toggleTheme } = useTheme();
    const [notifications, setNotifications] = useState(true);
    const [emailAlerts, setEmailAlerts] = useState(false);
    const [refreshInterval, setRefreshInterval] = useState(5);

    const handleSave = () => {
        toast.success(t('settings.save') + ' ✓');
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t('settings.title')}</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Profile Section */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm transition-colors duration-300">
                    <div className="flex items-center gap-4 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                        <div className="p-2 bg-blue-100 dark:bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-500">
                            <User className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('settings.profile')}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings.profileDesc')}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('settings.displayName')}</label>
                            <input
                                type="text"
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                                defaultValue="Opérateur Admin"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('settings.email')}</label>
                            <input
                                type="email"
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                                defaultValue="admin@humelin.com"
                                disabled
                            />
                        </div>
                    </div>
                </div>

                {/* Preferences Section - NEW */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm transition-colors duration-300">
                    <div className="flex items-center gap-4 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                        <div className="p-2 bg-purple-100 dark:bg-purple-500/10 rounded-lg text-purple-600 dark:text-purple-500">
                            <Sliders className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('settings.preferences')}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings.preferencesDesc')}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Dark Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {theme === 'dark' ? <Moon className="h-4 w-4 text-slate-500" /> : <Sun className="h-4 w-4 text-yellow-500" />}
                                <div>
                                    <h3 className="text-sm font-medium text-slate-800 dark:text-white">{t('settings.darkMode')}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.darkModeDesc')}</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={theme === 'dark'} onChange={() => toggleTheme()} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 dark:peer-focus:ring-purple-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-purple-600"></div>
                            </label>
                        </div>

                        {/* Language Selection */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Globe className="h-4 w-4 text-slate-500" />
                                <div>
                                    <h3 className="text-sm font-medium text-slate-800 dark:text-white">{t('settings.language')}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.languageDesc')}</p>
                                </div>
                            </div>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value as 'fr' | 'en' | 'ar')}
                                className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white"
                            >
                                <option value="fr">Français</option>
                                <option value="en">English</option>
                                <option value="ar">العربية</option>
                            </select>
                        </div>

                        {/* Refresh Interval */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-medium text-slate-800 dark:text-white">{t('settings.refresh')}</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.refreshDesc')}</p>
                            </div>
                            <input
                                type="number"
                                min="1"
                                max="60"
                                value={refreshInterval}
                                onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                                className="w-16 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white text-center"
                            />
                        </div>
                    </div>
                </div>

                {/* Notifications Section */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm transition-colors duration-300">
                    <div className="flex items-center gap-4 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-500/10 rounded-lg text-yellow-600 dark:text-yellow-500">
                            <Bell className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('settings.notifications')}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings.notificationsDesc')}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-medium text-slate-800 dark:text-white">{t('settings.pushNotifications')}</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.pushDesc')}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-medium text-slate-800 dark:text-white">{t('settings.emailAlerts')}</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.emailDesc')}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Security Section */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm transition-colors duration-300">
                    <div className="flex items-center gap-4 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                        <div className="p-2 bg-red-100 dark:bg-red-500/10 rounded-lg text-red-600 dark:text-red-500">
                            <Shield className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('settings.security')}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings.securityDesc')}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <button className="w-full text-left px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 text-sm font-medium transition-colors">
                            {t('settings.changePassword')}
                        </button>
                        <button className="w-full text-left px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 text-sm font-medium transition-colors">
                            {t('settings.twoFactor')}
                        </button>
                    </div>
                </div>

                {/* System Info */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm transition-colors duration-300">
                    <div className="flex items-center gap-4 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                        <div className="p-2 bg-slate-100 dark:bg-slate-500/10 rounded-lg text-slate-600 dark:text-slate-400">
                            <Smartphone className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('settings.systemInfo')}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings.systemInfoDesc')}</p>
                        </div>
                    </div>

                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                            <span className="text-slate-500 dark:text-slate-400">{t('settings.version')}</span>
                            <span className="text-slate-800 dark:text-white font-mono">2.0.0-stable</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                            <span className="text-slate-500 dark:text-slate-400">Build</span>
                            <span className="text-slate-800 dark:text-white font-mono">2024.12.07</span>
                        </div>
                        <div className="flex justify-between py-2">
                            <span className="text-slate-500 dark:text-slate-400">Environnement</span>
                            <span className="text-green-600 dark:text-green-500 font-bold">PRODUCTION</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition-all shadow-lg shadow-blue-600/20"
                >
                    <Save className="h-4 w-4" />
                    {t('common.save')}
                </button>
            </div>
        </div>
    );
}
