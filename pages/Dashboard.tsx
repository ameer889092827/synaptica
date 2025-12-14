// pages/Dashboard.tsx
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BioDataPacket, AppSettings } from '../types';
import SignalVisualizer from '../components/SignalVisualizer';
import StressGauge from '../components/StressGauge';
import { deviceService } from '../services/deviceService';
import { AlertTriangle, ArrowRight } from 'lucide-react';

interface Props {
    streamData: BioDataPacket[];
    settings: AppSettings;
}

const Dashboard: React.FC<Props> = ({ streamData, settings }) => {
    
    // Get latest packet directly for visualizer (always smooth)
    const latestRaw = streamData[streamData.length - 1];

    // State for displayed metrics (throttled)
    const [displayedMetrics, setDisplayedMetrics] = useState<BioDataPacket | null>(null);
    const lastUpdateRef = useRef(0);

    useEffect(() => {
        if (!latestRaw) return;

        const now = Date.now();
        // Update only if enough time passed or if it's the very first packet
        if (!displayedMetrics || (now - lastUpdateRef.current >= settings.updateInterval)) {
            setDisplayedMetrics(latestRaw);
            lastUpdateRef.current = now;
        }
    }, [latestRaw, settings.updateInterval, displayedMetrics]);

    // Fallback if no data yet
    const metrics = displayedMetrics || { 
        stressIndex: 0, 
        focusIndex: 0, 
        bands: { alpha: 0, beta: 0, theta: 0, delta: 0 } 
    } as BioDataPacket;

    // Calculate simulated drift to allow user to "test" the app
    const increaseStress = () => deviceService.setSimulatedStress(0.9);
    const decreaseStress = () => deviceService.setSimulatedStress(0.1);

    const isHighStress = metrics.stressIndex > 70;

    const statusMessage = useMemo(() => {
        if (isHighStress) return "Внимание: Обнаружены признаки перегрузки.";
        if (metrics.focusIndex > 75) return "Вы в состоянии глубокого потока.";
        return "Ваши показатели в норме.";
    }, [isHighStress, metrics.focusIndex]);

    return (
        <div className={`space-y-6 pb-20 animate-fade-in transition-colors duration-1000 ${isHighStress ? 'shadow-[inset_0_0_50px_rgba(244,63,94,0.2)]' : ''}`}>
            
            {/* High Stress Notification Banner */}
            {isHighStress && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-2xl p-4 flex items-start gap-4 animate-bounce-in relative overflow-hidden backdrop-blur-md">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/20 blur-3xl rounded-full -mr-10 -mt-10"></div>
                    
                    <div className="bg-red-500 rounded-xl p-3 text-white shrink-0 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="relative z-10 flex-1">
                        <h3 className="font-bold text-white text-lg leading-tight mb-1">Высокий уровень стресса!</h3>
                        <p className="text-red-200 text-xs mb-3 leading-relaxed">
                            Ваша нервная система перегружена. Рекомендуется короткая пауза.
                        </p>
                        <Link to="/relax" className="inline-flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 px-4 rounded-lg transition-all shadow-lg shadow-red-900/50 active:scale-95">
                            Дыхательная практика <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            )}

            {/* Greeting */}
            <div>
                <h2 className="text-2xl font-bold text-white">Привет, Алекс</h2>
                <p className={`${isHighStress ? 'text-red-400 font-bold animate-pulse' : 'text-neuro-accent'} text-sm font-medium transition-colors duration-500`}>
                    {statusMessage}
                </p>
            </div>

            {/* Main Visualizer - Uses raw streamData for smooth animation */}
            <SignalVisualizer dataBuffer={streamData} color={isHighStress ? '#f43f5e' : '#2dd4bf'} />

            {/* Gauges - Uses throttled metrics */}
            <div className="grid grid-cols-2 gap-4">
                <StressGauge value={metrics.stressIndex} label="Уровень стресса" />
                <StressGauge value={metrics.focusIndex} label="Фокус" />
            </div>

            {/* Band Activity - Uses throttled metrics */}
            <div className="bg-neuro-800/50 rounded-xl p-4 border border-neuro-700 backdrop-blur-sm">
                <div className="flex justify-between items-center mb-4">
                     <h3 className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Мозговая активность</h3>
                     <span className="text-[10px] text-gray-600 border border-gray-700 px-1.5 py-0.5 rounded">Обновление: {settings.updateInterval / 1000}с</span>
                </div>
               
                <div className="space-y-3">
                    <BandRow label="Бета (Активность)" value={metrics.bands.beta} color="bg-rose-500" />
                    <BandRow label="Альфа (Спокойствие)" value={metrics.bands.alpha} color="bg-teal-400" />
                    <BandRow label="Тета (Дремота)" value={metrics.bands.theta} color="bg-indigo-400" />
                </div>
            </div>

            {/* Simulation Controls (Hidden in Prod usually, but good for demo) */}
            <div className="pt-4 border-t border-neuro-800">
                <p className="text-xs text-gray-500 mb-2 text-center">УПРАВЛЕНИЕ СИМУЛЯЦИЕЙ</p>
                <div className="flex gap-2">
                    <button onClick={increaseStress} className="flex-1 bg-neuro-800 hover:bg-neuro-700 text-xs py-2 rounded text-rose-400 border border-rose-900/30">
                        Вызвать стресс
                    </button>
                    <button onClick={decreaseStress} className="flex-1 bg-neuro-800 hover:bg-neuro-700 text-xs py-2 rounded text-teal-400 border border-teal-900/30">
                        Вызвать покой
                    </button>
                </div>
            </div>
        </div>
    );
};

const BandRow: React.FC<{label: string, value: number, color: string}> = ({ label, value, color }) => {
    // Value is roughly 0-40
    const percent = Math.min(100, (value / 40) * 100);
    return (
        <div>
            <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-300">{label}</span>
                <span className="text-gray-500">{Math.round(value)} µV</span>
            </div>
            <div className="h-1.5 w-full bg-neuro-900 rounded-full overflow-hidden">
                <div 
                    className={`h-full ${color} transition-all duration-300 ease-out`} 
                    style={{ width: `${percent}%` }}
                ></div>
            </div>
        </div>
    );
};

export default Dashboard;