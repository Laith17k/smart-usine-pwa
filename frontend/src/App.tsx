import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';

// Lazy load components
const Login = lazy(() => import('./components/auth/Login'));
const DashboardLayout = lazy(() => import('./components/shared/DashboardLayout'));
const DashboardOverview = lazy(() => import('./components/dashboard/DashboardOverview'));
const LightingPage = lazy(() => import('./components/dashboard/LightingPage'));
const VisionPage = lazy(() => import('./components/dashboard/VisionPage'));
const EnergyPage = lazy(() => import('./components/dashboard/EnergyPage'));
const AlarmsPage = lazy(() => import('./components/dashboard/AlarmsPage'));

const SettingsPage = lazy(() => import('./components/dashboard/SettingsPage'));
const DatacomTestPage = lazy(() => import('./components/dashboard/DatacomTestPage'));

// Placeholder loading
const Loading = () => (
    <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950 text-blue-600 dark:text-blue-500">
        Running diagnostics...
    </div>
);

function App() {
    return (
        <BrowserRouter>
            <Suspense fallback={<Loading />}>
                <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/login" element={<Login />} />

                    {/* Protected Dashboard Routes */}
                    <Route path="/dashboard" element={<DashboardLayout />}>
                        <Route index element={<DashboardOverview />} />
                        <Route path="lighting" element={<LightingPage />} />
                        <Route path="vision" element={<VisionPage />} />
                        <Route path="energy" element={<EnergyPage />} />
                        <Route path="alarms" element={<AlarmsPage />} />
                        <Route path="settings" element={<SettingsPage />} />
                        <Route path="datacom" element={<DatacomTestPage />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}

export default App;

