// services/deviceService.ts
import { BioDataPacket } from '../types';

/**
 * Mocks a hardware driver for a Bluetooth Low Energy EEG Headset.
 * Generates synthetic brainwaves using additive synthesis of sine waves + noise.
 */
class DeviceService {
    private isStreaming: boolean = false;
    private intervalId: number | null = null;
    private subscribers: ((data: BioDataPacket) => void)[] = [];
    
    // Simulation state parameters
    private time = 0;
    private stressLevel = 0.2; // 0 to 1, simulated user baseline
    
    constructor() {}

    public async connect(): Promise<boolean> {
        return new Promise((resolve) => {
            setTimeout(() => {
                this.isStreaming = true;
                this.startSimulation();
                resolve(true);
            }, 1500); // Fake connection delay
        });
    }

    public disconnect() {
        this.isStreaming = false;
        if (this.intervalId) {
            window.clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    public subscribe(callback: (data: BioDataPacket) => void) {
        this.subscribers.push(callback);
        return () => {
            this.subscribers = this.subscribers.filter(cb => cb !== callback);
        };
    }

    /**
     * Updates the "simulation" parameters to mimic changing mental states
     * @param level 0 (calm) to 1 (panic)
     */
    public setSimulatedStress(level: number) {
        this.stressLevel = Math.max(0, Math.min(1, level));
    }

    private startSimulation() {
        // Run at approx 60Hz for data generation
        this.intervalId = window.setInterval(() => {
            if (!this.isStreaming) return;
            
            // Reduced time increment from 0.05 to 0.02 to slow down the wave
            this.time += 0.02;
            const data = this.generatePacket(this.time);
            this.notify(data);

        }, 16); // ~60fps data rate
    }

    private generatePacket(t: number): BioDataPacket {
        // Base bands simulation
        // Stress increases Beta, decreases Alpha
        const betaAmp = 10 + (this.stressLevel * 20); 
        const alphaAmp = 20 - (this.stressLevel * 15);
        const thetaAmp = 5;
        const deltaAmp = 2;

        // Additive synthesis for "Raw" signal
        // Reduced noise multiplier to make it look smoother
        const noise = (Math.random() - 0.5) * 2; 
        const raw = 
            Math.sin(t * 2) * deltaAmp +       // Delta
            Math.sin(t * 6) * thetaAmp +       // Theta
            Math.sin(t * 10) * alphaAmp +      // Alpha
            Math.sin(t * 22) * betaAmp +       // Beta
            noise;

        // Calculate calculated metrics based on amplitude ratios + drift
        const stressIndex = Math.min(100, Math.max(0, (this.stressLevel * 80) + (Math.random() * 5)));
        const focusIndex = Math.min(100, Math.max(0, (alphaAmp * 3) + (Math.random() * 5)));

        return {
            timestamp: Date.now(),
            raw: raw,
            bands: {
                delta: Math.abs(deltaAmp + Math.random()),
                theta: Math.abs(thetaAmp + Math.random()),
                alpha: Math.abs(alphaAmp + Math.random()),
                beta: Math.abs(betaAmp + Math.random()),
            },
            stressIndex,
            focusIndex
        };
    }

    private notify(data: BioDataPacket) {
        this.subscribers.forEach(cb => cb(data));
    }
}

// Singleton instance
export const deviceService = new DeviceService();
