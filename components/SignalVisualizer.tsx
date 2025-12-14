// components/SignalVisualizer.tsx
import React, { useEffect, useRef } from 'react';
import { BioDataPacket } from '../types';

interface Props {
    dataBuffer: BioDataPacket[];
    color?: string;
}

const SignalVisualizer: React.FC<Props> = ({ dataBuffer, color = "#2dd4bf" }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const pathRef = useRef<SVGPathElement>(null);

    useEffect(() => {
        let animationFrameId: number;

        const render = () => {
            if (!pathRef.current || dataBuffer.length === 0) {
                animationFrameId = requestAnimationFrame(render);
                return;
            }

            // We only show the last 100 points to keep it performant
            const pointsToShow = dataBuffer.slice(-100); 
            const width = svgRef.current?.clientWidth || 300;
            const height = svgRef.current?.clientHeight || 150;
            const step = width / (pointsToShow.length - 1);
            
            // Map raw value (-50 to 50 approx) to height
            // Center is height/2
            const d = pointsToShow.map((p, i) => {
                const x = i * step;
                // Normalize roughly: raw signal usually -30 to 30
                const y = (height / 2) - (p.raw * 1.5); 
                return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
            }).join(' ');

            pathRef.current.setAttribute('d', d);
            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => cancelAnimationFrame(animationFrameId);
    }, [dataBuffer]);

    return (
        <div className="w-full h-48 bg-neuro-800/50 rounded-xl overflow-hidden border border-neuro-700 relative backdrop-blur-sm">
            <div className="absolute top-2 left-3 text-xs text-neuro-700 font-mono">LIVE EEG RAW (CH-1)</div>
            <svg ref={svgRef} className="w-full h-full">
                <path
                    ref={pathRef}
                    d=""
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="drop-shadow-[0_0_5px_rgba(45,212,191,0.5)]"
                />
            </svg>
            <div className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-r from-neuro-900 via-transparent to-transparent opacity-20 pointer-events-none"></div>
        </div>
    );
};

export default SignalVisualizer;
