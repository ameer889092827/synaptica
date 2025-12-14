// pages/Profile.tsx
import React from 'react';
import { LogOut, Settings, Award, Calendar, Clock } from 'lucide-react';
import { AppSettings } from '../types';

interface Props {
    onDisconnect: () => void;
    settings: AppSettings;
    setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
}

const Profile: React.FC<Props> = ({ onDisconnect, settings, setSettings }) => {
    
    const handleIntervalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSettings(prev => ({
            ...prev,
            updateInterval: parseInt(e.target.value)
        }));
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-neuro-primary to-rose-500 rounded-full p-0.5">
                    <div className="w-full h-full bg-neuro-900 rounded-full flex items-center justify-center border-4 border-transparent">
                        <span className="text-xl font-bold text-white">AD</span>
                    </div>
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Алекс Доу</h2>
                    <p className="text-gray-500 text-sm">Synaptica Pro Аккаунт</p>
                </div>
            </div>

            <div className="bg-neuro-800/50 rounded-xl overflow-hidden border border-neuro-700">
                <MenuItem icon={<Calendar size={20} />} label="История и логи" />
                <MenuItem icon={<Award size={20} />} label="Достижения" badge="3 Новых" />
                <MenuItem icon={<Settings size={20} />} label="Калибровка устройства" />
            </div>

            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mt-6 mb-2 px-2">Настройки</h3>
            <div className="bg-neuro-800/50 rounded-xl overflow-hidden border border-neuro-700">
                
                {/* Update Interval Setting */}
                <div className="flex items-center justify-between p-4 border-b border-neuro-700/50">
                    <div className="flex items-center gap-3 text-gray-300">
                        <Clock size={20} />
                        <span className="text-sm font-medium">Интервал обновления</span>
                    </div>
                    <select 
                        value={settings.updateInterval}
                        onChange={handleIntervalChange}
                        className="bg-neuro-900 text-white text-xs border border-neuro-700 rounded px-2 py-1 outline-none focus:border-neuro-accent"
                    >
                        <option value={1000}>1 сек (Быстро)</option>
                        <option value={5000}>5 сек</option>
                        <option value={10000}>10 сек</option>
                        <option value={30000}>30 сек (Стандарт)</option>
                        <option value={60000}>1 мин</option>
                    </select>
                </div>

                <MenuItem icon={<Settings size={20} />} label="Уведомления" toggle />
                <MenuItem icon={<Settings size={20} />} label="Приватность данных" />
            </div>

            <button 
                onClick={onDisconnect}
                className="w-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 mt-8 transition-colors"
            >
                <LogOut size={18} /> Отключить устройство
            </button>
            
            <p className="text-center text-xs text-gray-600 mt-4">
                Synaptica v1.0.5 (Build 221) <br/>
                Device ID: MS-SIM-8821
            </p>
        </div>
    );
};

const MenuItem: React.FC<{icon: React.ReactNode, label: string, badge?: string, toggle?: boolean}> = ({ icon, label, badge, toggle }) => (
    <div className="flex items-center justify-between p-4 border-b border-neuro-700/50 last:border-0 hover:bg-neuro-700/30 transition-colors cursor-pointer">
        <div className="flex items-center gap-3 text-gray-300">
            {icon}
            <span className="text-sm font-medium">{label}</span>
        </div>
        {badge && <span className="text-xs bg-neuro-primary text-white px-2 py-0.5 rounded-full">{badge}</span>}
        {toggle && (
            <div className="w-10 h-5 bg-neuro-accent rounded-full relative">
                <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5 shadow-sm"></div>
            </div>
        )}
    </div>
);

export default Profile;