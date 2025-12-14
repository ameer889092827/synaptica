// pages/Relax.tsx
import React, { useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

const Relax: React.FC = () => {
    const [isActive, setIsActive] = useState(false);
    const [text, setText] = useState("Готовы?");
    const [timeLeft, setTimeLeft] = useState(60);

    useEffect(() => {
        let interval: number | undefined;
        if (isActive && timeLeft > 0) {
            interval = window.setInterval(() => {
                setTimeLeft(prev => prev - 1);
                
                // Cycle text for 4-7-8 breathing approx
                const cycle = 12; // seconds
                const mod = (60 - timeLeft) % cycle;
                
                if (mod < 4) setText("Вдох...");
                else if (mod < 7) setText("Задержка...");
                else setText("Выдох...");

            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            setText("Завершено");
        }
        return () => window.clearInterval(interval);
    }, [isActive, timeLeft]);

    const toggle = () => {
        setIsActive(!isActive);
        if (!isActive && timeLeft === 0) setTimeLeft(60);
    };

    return (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-180px)] space-y-8 animate-fade-in relative overflow-hidden">
            
            <div className={`relative flex items-center justify-center transition-all duration-1000 ${isActive ? 'scale-110' : 'scale-100'}`}>
                {/* Visualizer Circles */}
                <div className={`absolute w-64 h-64 bg-neuro-accent/20 rounded-full blur-3xl ${isActive ? 'animate-pulse' : ''}`}></div>
                <div className={`w-48 h-48 border-4 border-neuro-accent/30 rounded-full flex items-center justify-center relative z-10 transition-all duration-[4000ms] ease-in-out ${isActive && text === 'Вдох...' ? 'scale-125 border-neuro-accent' : isActive && text === 'Выдох...' ? 'scale-90 border-neuro-accent/50' : ''}`}>
                    <span className="text-2xl font-bold text-white transition-all duration-500">{text}</span>
                </div>
            </div>

            <div className="text-center z-10">
                <div className="text-4xl font-mono text-gray-300 mb-6">
                    00:{timeLeft.toString().padStart(2, '0')}
                </div>
                
                <button 
                    onClick={toggle}
                    className="bg-neuro-800 hover:bg-neuro-700 text-white border border-neuro-600 rounded-full p-4 transition-all active:scale-95"
                >
                    {isActive ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
                </button>
            </div>

            <p className="text-gray-500 text-sm max-w-xs text-center">
                Когерентное дыхание синхронизирует вариабельность сердечного ритма с дыханием для снижения кортизола.
            </p>
        </div>
    );
};

export default Relax;
