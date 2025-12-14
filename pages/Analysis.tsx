// pages/Analysis.tsx
import React, { useState, useEffect } from 'react';
import { BioDataPacket, AnalysisReport } from '../types';
import { analyzeBioData } from '../services/geminiService';
import { Sparkles, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface Props {
    streamData: BioDataPacket[];
}

const Analysis: React.FC<Props> = ({ streamData }) => {
    const [report, setReport] = useState<AnalysisReport | null>(null);
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
        if (streamData.length < 50) return; // Need some data
        setLoading(true);
        const result = await analyzeBioData(streamData.slice(-100)); // Last ~2 seconds of data for demo
        setReport(result);
        setLoading(false);
    };

    // Auto analyze on mount if we haven't
    useEffect(() => {
        if (!report && streamData.length > 50) {
            handleAnalyze();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Downsample data for the chart to improve performance
    const chartData = streamData.filter((_, i) => i % 5 === 0).slice(-50).map(p => ({
        time: new Date(p.timestamp).toLocaleTimeString([], { second: '2-digit', minute: '2-digit' }),
        Stress: Math.round(p.stressIndex),
        Focus: Math.round(p.focusIndex)
    }));

    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-4">Глубокий анализ</h2>

            {/* Chart */}
            <div className="bg-neuro-800/30 rounded-xl p-4 border border-neuro-700 h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                            itemStyle={{ fontSize: '12px' }}
                        />
                        <Area type="monotone" dataKey="Stress" stroke="#f43f5e" fillOpacity={1} fill="url(#colorStress)" strokeWidth={2} />
                        <Area type="monotone" dataKey="Focus" stroke="#2dd4bf" fillOpacity={1} fill="url(#colorFocus)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* AI Report Card */}
            <div className="bg-gradient-to-br from-neuro-800 to-neuro-900 rounded-2xl p-6 border border-neuro-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Sparkles size={80} />
                </div>
                
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2 text-neuro-accent">
                        <Sparkles size={18} />
                        <span className="font-bold text-sm tracking-wide">ИИ ИНСАЙТ</span>
                    </div>
                    <button 
                        onClick={handleAnalyze} 
                        disabled={loading}
                        className="p-2 bg-neuro-700 rounded-full hover:bg-neuro-600 transition disabled:opacity-50"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>

                {loading ? (
                    <div className="h-32 flex items-center justify-center text-gray-500 animate-pulse">
                        Анализ биоритмов...
                    </div>
                ) : report ? (
                    <div className="space-y-4 relative z-10">
                        <div className="flex items-center gap-2">
                             {report.riskLevel === 'HIGH' ? (
                                 <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold border border-red-500/30 flex items-center gap-1">
                                     <AlertTriangle size={12}/> Высокая нагрузка
                                 </span>
                             ) : (
                                <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold border border-green-500/30 flex items-center gap-1">
                                    <CheckCircle size={12}/> Баланс
                                </span>
                             )}
                        </div>
                        <p className="text-lg font-medium text-white leading-relaxed">
                            "{report.summary}"
                        </p>
                        <div className="bg-neuro-900/50 p-3 rounded-lg border-l-4 border-neuro-accent">
                            <p className="text-sm text-gray-300 italic">
                                Совет: {report.recommendation}
                            </p>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-400">Соберите больше данных для анализа.</p>
                )}
            </div>

             <div className="grid grid-cols-2 gap-4 text-center">
                 <div className="bg-neuro-800 p-4 rounded-xl border border-neuro-700">
                     <p className="text-3xl font-bold text-white">42<span className="text-sm font-normal text-gray-500">мс</span></p>
                     <p className="text-xs text-gray-400 mt-1">HRV (Оценка)</p>
                 </div>
                 <div className="bg-neuro-800 p-4 rounded-xl border border-neuro-700">
                     <p className="text-3xl font-bold text-white">12<span className="text-sm font-normal text-gray-500">Гц</span></p>
                     <p className="text-xs text-gray-400 mt-1">Пиковая частота</p>
                 </div>
             </div>
        </div>
    );
};

export default Analysis;