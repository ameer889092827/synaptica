// pages/Chat.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { ChatMessage, BioDataPacket } from '../types';
import { sendMessageToTherapist } from '../services/geminiService';

interface Props {
    streamData: BioDataPacket[];
}

const Chat: React.FC<Props> = ({ streamData }) => {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'init',
            role: 'model',
            text: "Привет! Я Synaptica. Я слежу за твоим состоянием. Как ты себя чувствуешь сейчас?",
            timestamp: Date.now()
        }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || isTyping) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: input,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Prepare context from bio data
        const current = streamData[streamData.length - 1];
        let context = "";
        if (current) {
            context = `Текущий уровень стресса: ${Math.round(current.stressIndex)}, Уровень фокуса: ${Math.round(current.focusIndex)}.`;
        }

        const responseText = await sendMessageToTherapist(userMsg.text, context);

        const botMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: responseText,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in">
            <div className="flex-1 overflow-y-auto space-y-4 px-2 pb-4">
                {messages.map((msg) => (
                    <div 
                        key={msg.id} 
                        className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        {msg.role === 'model' && (
                            <div className="w-8 h-8 rounded-full bg-neuro-accent flex items-center justify-center shrink-0">
                                <Bot size={16} className="text-neuro-900" />
                            </div>
                        )}
                        <div 
                            className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${
                                msg.role === 'user' 
                                    ? 'bg-neuro-primary text-white rounded-tr-none' 
                                    : 'bg-neuro-800 text-gray-200 border border-neuro-700 rounded-tl-none'
                            }`}
                        >
                            {msg.text}
                        </div>
                        {msg.role === 'user' && (
                            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0">
                                <User size={16} className="text-white" />
                            </div>
                        )}
                    </div>
                ))}
                {isTyping && (
                    <div className="flex gap-3 justify-start animate-pulse">
                        <div className="w-8 h-8 rounded-full bg-neuro-accent/50 flex items-center justify-center">
                            <Bot size={16} className="text-neuro-900" />
                        </div>
                         <div className="bg-neuro-800 p-3 rounded-2xl rounded-tl-none border border-neuro-700 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-75"></span>
                            <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-150"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="mt-2 bg-neuro-800/80 backdrop-blur-md p-2 rounded-full border border-neuro-700 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Напишите сообщение..."
                    className="flex-1 bg-transparent px-4 py-2 text-white outline-none placeholder-gray-500 text-sm"
                />
                <button 
                    type="submit" 
                    disabled={!input.trim() || isTyping}
                    className="bg-neuro-accent text-neuro-900 p-2 rounded-full hover:bg-teal-300 disabled:opacity-50 transition-colors"
                >
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
};

export default Chat;