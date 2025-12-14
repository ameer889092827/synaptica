// components/StressGauge.tsx
import React from 'react';

interface Props {
    value: number; // 0-100
    label: string;
}

const StressGauge: React.FC<Props> = ({ value, label }) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    
    // Color logic
    let strokeColor = "stroke-neuro-accent"; // Green/Teal
    if (value > 40) strokeColor = "stroke-neuro-warn"; // Yellow
    if (value > 70) strokeColor = "stroke-neuro-danger"; // Red

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-neuro-800/50 rounded-xl border border-neuro-700 backdrop-blur-sm">
            <div className="relative w-24 h-24">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    {/* Background Circle */}
                    <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        stroke="#334155"
                        strokeWidth="8"
                    />
                    {/* Progress Circle */}
                    <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        className={`${strokeColor} transition-all duration-500 ease-out`}
                        strokeWidth="8"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-xl font-bold text-white">{Math.round(value)}%</span>
                </div>
            </div>
            <span className="mt-2 text-sm text-gray-400 font-medium tracking-wide">{label}</span>
        </div>
    );
};

export default StressGauge;
