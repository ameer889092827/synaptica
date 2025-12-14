// services/geminiService.ts
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { BioDataPacket, AnalysisReport } from "../types";

const API_KEY = process.env.API_KEY || ''; 

// Initialize GenAI
let ai: GoogleGenAI | null = null;
if (API_KEY) {
    ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
    console.warn("Gemini API Key missing. AI features will run in mock mode.");
}

export const analyzeBioData = async (recentPackets: BioDataPacket[]): Promise<AnalysisReport> => {
    // 1. Pre-process data to send a summary, not thousands of raw points
    const avgStress = recentPackets.reduce((acc, p) => acc + p.stressIndex, 0) / recentPackets.length;
    const avgFocus = recentPackets.reduce((acc, p) => acc + p.focusIndex, 0) / recentPackets.length;
    const avgAlpha = recentPackets.reduce((acc, p) => acc + p.bands.alpha, 0) / recentPackets.length;
    const avgBeta = recentPackets.reduce((acc, p) => acc + p.bands.beta, 0) / recentPackets.length;

    const prompt = `
    Analyze this 10-second snapshot of simulated EEG biosignals:
    - Average Stress Index (0-100): ${avgStress.toFixed(1)}
    - Average Focus Index (0-100): ${avgFocus.toFixed(1)}
    - Alpha Wave Activity (Relative Power): ${avgAlpha.toFixed(1)}
    - Beta Wave Activity (Relative Power): ${avgBeta.toFixed(1)}

    Provide a JSON response in RUSSIAN language with the following structure:
    {
        "summary": "One sentence summary of mental state in Russian.",
        "recommendation": "One actionable tip (e.g. breathing, walk, focus work) in Russian.",
        "riskLevel": "LOW" | "MODERATE" | "HIGH"
    }
    Strictly JSON. No markdown formatting.
    `;

    if (!ai) {
        // Mock fallback if no API key
        return {
            timestamp: Date.now(),
            summary: "AI Оффлайн: Обнаружена высокая бета-активность.",
            recommendation: "Сделайте глубокий вдох для восстановления баланса.",
            riskLevel: avgStress > 60 ? 'HIGH' : 'LOW'
        };
    }

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text || "{}";
        const json = JSON.parse(text);

        return {
            timestamp: Date.now(),
            summary: json.summary || "Анализ завершен.",
            recommendation: json.recommendation || "Продолжайте в том же духе.",
            riskLevel: json.riskLevel || "LOW"
        };
    } catch (e) {
        console.error("Gemini Analysis Error", e);
        return {
            timestamp: Date.now(),
            summary: "Не удалось подключиться к AI.",
            recommendation: "Проверьте интернет-соединение.",
            riskLevel: "LOW"
        };
    }
};

let chatSession: Chat | null = null;

export const sendMessageToTherapist = async (message: string, contextData?: string): Promise<string> => {
    if (!ai) return "Извините, я работаю в автономном режиме. Пожалуйста, настройте API Key.";

    if (!chatSession) {
        chatSession = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: `Вы — Synaptica AI, чуткий и знающий помощник по ментальному здоровью. 
                У вас есть доступ к биосигналам пользователя в реальном времени. 
                Отвечайте на РУССКОМ языке.
                Будьте кратки (до 50 слов), поддерживайте и успокаивайте. 
                Не давайте медицинских рецептов.
                Целевая аудитория: молодежь / Gen Z. Стиль: современный, минималистичный, эмпатичный.`
            }
        });
    }

    let msgToSend = message;
    if (contextData) {
        msgToSend = `[Контекст системы: ${contextData}] \n Пользователь: ${message}`;
    }

    try {
        const response = await chatSession.sendMessage({ message: msgToSend });
        return response.text || "...";
    } catch (e) {
        return "У меня проблемы с подключением прямо сейчас.";
    }
};