// types.ts

export enum AppMode {
    DISCONNECTED = 'DISCONNECTED',
    CONNECTING = 'CONNECTING',
    LIVE = 'LIVE'
}

export enum SignalQuality {
    POOR = 'POOR',
    GOOD = 'GOOD',
    EXCELLENT = 'EXCELLENT'
}

export interface BioDataPacket {
    timestamp: number;
    raw: number; // Raw microvolt value
    bands: {
        delta: number; // 0.5 - 4 Hz (Sleep)
        theta: number; // 4 - 8 Hz (Deep relax)
        alpha: number; // 8 - 13 Hz (Calm focus)
        beta: number;  // 13 - 30 Hz (Active thinking/Stress)
    };
    stressIndex: number; // 0-100
    focusIndex: number; // 0-100
}

export interface AnalysisReport {
    timestamp: number;
    summary: string;
    recommendation: string;
    riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: number;
}

export interface AppSettings {
    updateInterval: number; // milliseconds
}
