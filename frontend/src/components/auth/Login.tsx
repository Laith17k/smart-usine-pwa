import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import { Lock, User, Terminal, Server } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate "System Access" delay
        setTimeout(() => {
            if (email === 'admin@humelin.com' && password === 'admin') {
                login({ id: '1', email, role: 'admin' }, 'mock-jwt-token');
                toast.success('ACCESS GRANTED: INITIALIZING HMI...', {
                    icon: '🔓',
                    style: {
                        background: '#10B981',
                        color: 'white',
                    },
                });
                navigate('/dashboard');
            } else {
                toast.error('ACCESS DENIED: INVALID CREDENTIALS', {
                    style: {
                        background: '#EF4444',
                        color: 'white',
                        fontFamily: 'monospace'
                    }
                });
                setIsLoading(false);
            }
        }, 1500);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-4 relative overflow-hidden">
            {/* Background Grid & Effects */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0.5)_2px,transparent_2px),linear-gradient(90deg,rgba(30,41,59,0.5)_2px,transparent_2px)] bg-[length:40px_40px] opacity-20"></div>
                <div className="absolute top-0 w-full h-1 bg-blue-500 shadow-[0_0_20px_2px_rgba(59,130,246,0.6)] animate-pulse"></div>
            </div>

            <div className="w-full max-w-md bg-[#1e293b]/80 border-2 border-slate-700 p-8 shadow-2xl relative z-10 backdrop-blur-sm group hover:border-blue-500/50 transition-colors duration-500">
                {/* Decorative Technical Corners */}
                <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-blue-500 -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-blue-500 -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-blue-500 -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-blue-500 -mb-1 -mr-1"></div>

                <div className="text-center mb-8">
                    <div className="bg-blue-600/20 inline-flex p-3 rounded-full mb-4 border border-blue-500/30">
                        <Terminal className="h-8 w-8 text-blue-400" />
                    </div>
                    <h1 className="text-2xl font-bold text-white tracking-widest font-mono">Humelin Groupe</h1>
                    <p className="text-xs text-slate-400 mt-2 font-mono uppercase tracking-widest">Secure Terminal Access</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 font-mono">Operator ID</label>
                        <div className="relative group/input">
                            <span className="absolute left-3 top-3 text-slate-500 font-mono text-sm">{'>'}</span>
                            <input
                                type="email"
                                value={email}
                                disabled={isLoading}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-[#0f172a] border border-slate-700 rounded-none pl-8 pr-3 py-2.5 text-white font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder-slate-700 disabled:opacity-50"
                                placeholder="operator_id"
                            />
                            <div className="absolute right-3 top-2.5">
                                <User className="h-5 w-5 text-slate-600 group-focus-within/input:text-blue-500 transition-colors" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 font-mono">Passkey</label>
                        <div className="relative group/input">
                            <span className="absolute left-3 top-3 text-slate-500 font-mono text-sm">{'>'}</span>
                            <input
                                type="password"
                                value={password}
                                disabled={isLoading}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-[#0f172a] border border-slate-700 rounded-none pl-8 pr-3 py-2.5 text-white font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder-slate-700 disabled:opacity-50"
                                placeholder=""
                            />
                            <div className="absolute right-3 top-2.5">
                                <Lock className="h-5 w-5 text-slate-600 group-focus-within/input:text-blue-500 transition-colors" />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 uppercase tracking-widest transition-all duration-300 relative overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                            {isLoading ? (
                                <>
                                    <Server className="h-4 w-4 animate-spin" /> ESTABLISHING LINK...
                                </>
                            ) : (
                                'Authenticate'
                            )}
                        </span>
                        <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500"></div>
                    </button>

                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono border-t border-slate-700/50 pt-4">
                        <span>NODE: EU-WEST-3</span>
                        <span className="flex items-center gap-1 text-emerald-500">
                            LINK STABLE <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                        </span>
                    </div>
                </form>
            </div>
        </div>
    );
}
