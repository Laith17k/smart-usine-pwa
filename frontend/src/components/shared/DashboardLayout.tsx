import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../context/TranslationContext';
import { LayoutDashboard, Lightbulb, Video, Zap, AlertTriangle, LogOut, Settings, Sun, Moon, Network, Terminal, Server } from 'lucide-react';
import clsx from 'clsx';

export default function DashboardLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const logout = useAuthStore((state) => state.logout);
    const { theme, toggleTheme } = useTheme();
    const { language, setLanguage, t } = useTranslation();

    const navItems = [
        { icon: LayoutDashboard, labelKey: 'nav.overview', path: '/dashboard' },
        { icon: Video, labelKey: 'nav.vision', path: '/dashboard/vision' },
        { icon: Lightbulb, labelKey: 'nav.lighting', path: '/dashboard/lighting' },
        { icon: Zap, labelKey: 'nav.energy', path: '/dashboard/energy' },
        { icon: AlertTriangle, labelKey: 'nav.alarms', path: '/dashboard/alarms' },
        { icon: Network, labelKey: 'nav.datacom', path: '/dashboard/datacom' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
            {/* Control Rail (Sidebar) */}
            <aside className="w-20 lg:w-64 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-[#1e293b] shadow-2xl z-20">
                <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-200 dark:border-slate-700">
                    <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-600/20">
                        <Terminal className="h-6 w-6 text-white" />
                    </div>
                    <div className="hidden lg:block ml-4">
                        <h1 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white leading-none">Humelin Groupe</h1>
                    </div>
                </div>

                <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={clsx(
                                    'flex items-center px-3 py-3 rounded-xl transition-all duration-200 group relative',
                                    isActive
                                        ? 'bg-blue-50 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 shadow-sm'
                                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'
                                )}
                            >
                                {isActive && (
                                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-blue-500 hidden lg:block"></span>
                                )}
                                <Icon className={clsx("h-6 w-6 transition-colors", isActive ? "text-blue-600 dark:text-blue-400" : "group-hover:text-slate-700 dark:group-hover:text-slate-200")} />
                                <span className="ml-3 font-medium hidden lg:block tracking-wide">{t(item.labelKey)}</span>

                                {/* Tooltip for mobile/collapsed state */}
                                <div className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 lg:hidden pointer-events-none whitespace-nowrap z-50 transition-opacity">
                                    {t(item.labelKey)}
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-3 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors group"
                    >
                        <LogOut className="h-5 w-5" />
                        <span className="ml-3 text-sm font-medium hidden lg:block">Logout</span>
                    </button>

                    <div className="hidden lg:flex items-center justify-between px-2 pt-2 text-[10px] text-slate-400 font-mono">
                        <span className="flex items-center gap-1"><Server className="h-3 w-3" /> US-EST-1</span>
                        <span className="text-green-500">●</span>
                    </div>
                </div>
            </aside>

            {/* Main Viewport */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-[#0f172a] relative">
                {/* Top Status Bar */}
                <header className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 bg-white dark:bg-[#1e293b]/50 backdrop-blur z-10">
                    <div className="flex items-center gap-4">
                        <h2 className="font-bold text-lg text-slate-800 dark:text-white tracking-wide">
                            {t(navItems.find(i => i.path === location.pathname)?.labelKey || 'nav.overview')}
                        </h2>
                        <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono border border-slate-200 dark:border-slate-700">
                            UNIT-01
                        </span>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex flex-col items-end mr-4">
                            <span className="text-xs font-mono text-slate-400">SYS.TIME</span>
                            <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-200">
                                {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>

                        <div className="flex items-center gap-3 pl-6 border-l border-slate-200 dark:border-slate-700 relative">
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Admin</span>
                                <span className="text-xs text-green-600 dark:text-green-500 font-mono flex items-center gap-1">
                                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span> ONLINE
                                </span>
                            </div>
                            <button
                                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                                className={clsx("p-2 rounded-full transition-colors",
                                    isSettingsOpen ? "bg-blue-100 text-blue-600 dark:bg-slate-700 dark:text-blue-400" : "hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400"
                                )}
                            >
                                <Settings className="h-5 w-5" />
                            </button>

                            {/* Settings Dropdown Panel */}
                            {isSettingsOpen && (
                                <div className="absolute top-full right-0 mt-4 w-80 bg-white dark:bg-[#1e293b] rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-3 z-50 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700/50 mb-2">
                                        <p className="text-sm font-bold text-slate-800 dark:text-white">{t('quicksettings.title')}</p>
                                        <p className="text-xs text-slate-500">{t('quicksettings.subtitle')}</p>
                                    </div>

                                    {/* Theme Toggle */}
                                    <div className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            {theme === 'dark' ? <Moon className="h-4 w-4 text-blue-500" /> : <Sun className="h-4 w-4 text-yellow-500" />}
                                            <span className="text-sm text-slate-700 dark:text-slate-300">{t('quicksettings.darkMode')}</span>
                                        </div>
                                        <button
                                            onClick={toggleTheme}
                                            className={clsx(
                                                "w-10 h-5 rounded-full relative transition-colors",
                                                theme === 'dark' ? "bg-blue-600" : "bg-slate-300"
                                            )}
                                        >
                                            <span className={clsx(
                                                "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform",
                                                theme === 'dark' ? "left-5" : "left-0.5"
                                            )} />
                                        </button>
                                    </div>

                                    {/* Language Selector */}
                                    <div className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm">🌐</span>
                                            <span className="text-sm text-slate-700 dark:text-slate-300">{t('quicksettings.language')}</span>
                                        </div>
                                        <select
                                            value={language}
                                            onChange={(e) => setLanguage(e.target.value as 'fr' | 'en' | 'ar')}
                                            className="bg-slate-100 dark:bg-slate-700 text-xs rounded px-2 py-1 text-slate-700 dark:text-slate-300 border-0 outline-none cursor-pointer"
                                        >
                                            <option value="fr">Français</option>
                                            <option value="en">English</option>
                                            <option value="ar">العربية</option>
                                        </select>
                                    </div>

                                    <div className="h-px bg-slate-100 dark:bg-slate-700 my-2"></div>

                                    {/* Settings Link */}
                                    <Link
                                        to="/dashboard/settings"
                                        onClick={() => setIsSettingsOpen(false)}
                                        className="w-full text-left px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors flex items-center gap-3"
                                    >
                                        <Settings className="h-4 w-4" />
                                        {t('quicksettings.allSettings')}
                                    </Link>

                                    <div className="h-px bg-slate-100 dark:bg-slate-700 my-2"></div>

                                    {/* Sign Out */}
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors flex items-center gap-3"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        {t('quicksettings.logout')}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div className="flex-1 overflow-auto p-6 lg:p-10 relative">
                    {/* Subtle Grid Background */}
                    <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" style={{
                        backgroundImage: `linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)`,
                        backgroundSize: '24px 24px'
                    }}></div>

                    <Outlet />
                </div>
            </main>
        </div>
    );
}
