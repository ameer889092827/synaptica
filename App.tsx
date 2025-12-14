// App.tsx
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { deviceService } from './services/deviceService';
import { AppMode, BioDataPacket, AppSettings } from './types';
import Dashboard from './pages/Dashboard';
import Analysis from './pages/Analysis';
import Chat from './pages/Chat';
import Profile from './pages/Profile';
import Relax from './pages/Relax';
import { 
    Activity, 
    MessageCircle, 
    User, 
    Zap, 
    Wind 
} from 'lucide-react';

const App: React.FC = () => {
    const [mode, setMode] = useState<AppMode>(AppMode.DISCONNECTED);
    const [streamData, setStreamData] = useState<BioDataPacket[]>([]);
    const [settings, setSettings] = useState<AppSettings>({
        updateInterval: 30000 // Default 30 seconds
    });
    
    // We use a ref for the raw buffer to avoid triggering re-renders on every single packet
    // The state `streamData` is updated less frequently for the UI
    const bufferRef = useRef<BioDataPacket[]>([]);

    useEffect(() => {
        const handleData = (data: BioDataPacket) => {
            bufferRef.current.push(data);
            if (bufferRef.current.length > 200) {
                bufferRef.current.shift();
            }
        };

        const unsubscribe = deviceService.subscribe(handleData);
        
        // Sync ref to state at 30fps for UI updates (Visualizer needs this smooth)
        const uiInterval = setInterval(() => {
            if (bufferRef.current.length > 0) {
                setStreamData([...bufferRef.current]);
            }
        }, 33);

        return () => {
            unsubscribe();
            clearInterval(uiInterval);
        };
    }, []);

    const handleConnect = async () => {
        setMode(AppMode.CONNECTING);
        await deviceService.connect();
        setMode(AppMode.LIVE);
    };

    const handleDisconnect = () => {
        deviceService.disconnect();
        setMode(AppMode.DISCONNECTED);
        bufferRef.current = [];
        setStreamData([]);
    };

    if (mode === AppMode.DISCONNECTED || mode === AppMode.CONNECTING) {
        return (
            <div className="min-h-screen bg-neuro-900 flex flex-col items-center justify-center p-6 text-center">
                <div className="mb-8 relative">
                    <div className="absolute inset-0 bg-neuro-accent blur-3xl opacity-20 rounded-full animate-pulse-slow"></div>
                    <Activity size={80} className="text-neuro-accent relative z-10" />
                </div>
                <h1 className="text-4xl font-bold text-white mb-2 tracking-tighter">Synaptica</h1>
                <p className="text-neuro-700 text-lg mb-12">Нейрофидбек и ИИ Анализ</p>
                
                <button 
                    onClick={handleConnect}
                    disabled={mode === AppMode.CONNECTING}
                    className="w-full max-w-xs bg-neuro-primary hover:bg-indigo-600 disabled:opacity-50 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-indigo-500/30 transition-all transform active:scale-95 flex items-center justify-center gap-2"
                >
                    {mode === AppMode.CONNECTING ? (
                        <>
                            <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                            Подключение...
                        </>
                    ) : (
                        <>
                            <Zap size={20} /> Подключить
                        </>
                    )}
                </button>
                <p className="mt-6 text-sm text-gray-500">
                    Убедитесь, что ваш нейроинтерфейс (Muse/EEG) в режиме сопряжения.
                    <br/>(Демо режим: Симуляция данных)
                </p>
            </div>
        );
    }

    return (
        <HashRouter>
            <div className="min-h-screen bg-neuro-900 pb-20 text-slate-100 font-sans selection:bg-neuro-accent selection:text-neuro-900">
                
                {/* Header */}
                <header className="fixed top-0 w-full z-50 bg-neuro-900/80 backdrop-blur-md border-b border-neuro-800 px-4 py-3 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Activity className="text-neuro-accent" size={24} />
                        <span className="font-bold text-lg tracking-tight">Synaptica</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <div className="flex items-center gap-1 bg-neuro-800 px-2 py-1 rounded-full border border-neuro-700">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-xs text-gray-300 font-mono">LIVE</span>
                         </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="pt-20 px-4">
                    <Routes>
                        <Route path="/" element={<Dashboard streamData={streamData} settings={settings} />} />
                        <Route path="/analysis" element={<Analysis streamData={streamData} />} />
                        <Route path="/relax" element={<Relax />} />
                        <Route path="/chat" element={<Chat streamData={streamData} />} />
                        <Route path="/profile" element={<Profile onDisconnect={handleDisconnect} settings={settings} setSettings={setSettings} />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>

                {/* Bottom Navigation */}
                <nav className="fixed bottom-0 w-full bg-neuro-900/90 backdrop-blur-lg border-t border-neuro-800 pb-safe pt-2 px-6 flex justify-between items-center z-50 h-20">
                    <NavLink to="/" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${isActive ? 'text-neuro-accent' : 'text-gray-500 hover:text-gray-300'}`}>
                        <Activity size={24} />
                        <span className="text-[10px] font-medium">Монитор</span>
                    </NavLink>
                    <NavLink to="/relax" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${isActive ? 'text-neuro-accent' : 'text-gray-500 hover:text-gray-300'}`}>
                        <Wind size={24} />
                        <span className="text-[10px] font-medium">Релакс</span>
                    </NavLink>
                    <NavLink to="/chat" className={({ isActive }) => `bg-neuro-800 -mt-8 p-4 rounded-full border border-neuro-700 shadow-lg shadow-neuro-900 ${isActive ? 'text-neuro-accent border-neuro-accent' : 'text-gray-400'}`}>
                        <MessageCircle size={28} />
                    </NavLink>
                     <NavLink to="/analysis" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${isActive ? 'text-neuro-accent' : 'text-gray-500 hover:text-gray-300'}`}>
                        <Zap size={24} />
                        <span className="text-[10px] font-medium">Инсайты</span>
                    </NavLink>
                    <NavLink to="/profile" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${isActive ? 'text-neuro-accent' : 'text-gray-500 hover:text-gray-300'}`}>
                        <User size={24} />
                        <span className="text-[10px] font-medium">Профиль</span>
                    </NavLink>
                </nav>
            </div>
        </HashRouter>
    );
};

export default App;