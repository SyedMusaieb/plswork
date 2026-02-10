
import React, { useEffect, useRef, useState } from 'react';
import { AudioConfig } from '../types';

interface AmbienceMixerProps {
  settings: AudioConfig;
  onUpdate: (config: AudioConfig) => void;
}

const AmbienceMixer: React.FC<AmbienceMixerProps> = ({ settings, onUpdate }) => {
  const rainRef = useRef<HTMLAudioElement>(null);
  const droneRef = useRef<HTMLAudioElement>(null);
  const crackleRef = useRef<HTMLAudioElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (rainRef.current) {
      rainRef.current.volume = settings.rainVolume;
      settings.isMuted || settings.rainVolume === 0 ? rainRef.current.pause() : rainRef.current.play().catch(() => {});
    }
    if (droneRef.current) {
      droneRef.current.volume = settings.droneVolume;
      settings.isMuted || settings.droneVolume === 0 ? droneRef.current.pause() : droneRef.current.play().catch(() => {});
    }
    if (crackleRef.current) {
      crackleRef.current.volume = settings.crackleVolume;
      settings.isMuted || settings.crackleVolume === 0 ? crackleRef.current.pause() : crackleRef.current.play().catch(() => {});
    }
  }, [settings]);

  const updateVolume = (key: keyof AudioConfig, val: number) => {
    onUpdate({ ...settings, [key]: val });
  };

  return (
    <>
      <audio ref={rainRef} loop src="https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg" />
      <audio ref={droneRef} loop src="https://actions.google.com/sounds/v1/science_fiction/space_station_ambience.ogg" />
      <audio ref={crackleRef} loop src="https://actions.google.com/sounds/v1/fire/fire_crackling.ogg" />

      <div className="fixed bottom-6 right-20 z-50">
        <div className={`absolute bottom-full right-0 mb-4 bg-zinc-900/90 border border-zinc-800 p-4 rounded-xl backdrop-blur-md w-48 shadow-2xl transition-all origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-75 opacity-0 pointer-events-none'}`}>
           <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Ambience Mixer</h4>
           
           <div className="space-y-4">
             <div>
               <div className="flex justify-between text-[9px] text-zinc-500 mb-1">
                 <span>Rain</span>
                 <span>{Math.round(settings.rainVolume * 100)}%</span>
               </div>
               <input 
                 type="range" min="0" max="1" step="0.1" 
                 value={settings.rainVolume}
                 onChange={(e) => updateVolume('rainVolume', parseFloat(e.target.value))}
                 className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
               />
             </div>
             <div>
               <div className="flex justify-between text-[9px] text-zinc-500 mb-1">
                 <span>Drone</span>
                 <span>{Math.round(settings.droneVolume * 100)}%</span>
               </div>
               <input 
                 type="range" min="0" max="1" step="0.1" 
                 value={settings.droneVolume}
                 onChange={(e) => updateVolume('droneVolume', parseFloat(e.target.value))}
                 className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
               />
             </div>
             <div>
               <div className="flex justify-between text-[9px] text-zinc-500 mb-1">
                 <span>Vinyl</span>
                 <span>{Math.round(settings.crackleVolume * 100)}%</span>
               </div>
               <input 
                 type="range" min="0" max="1" step="0.1" 
                 value={settings.crackleVolume}
                 onChange={(e) => updateVolume('crackleVolume', parseFloat(e.target.value))}
                 className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
               />
             </div>
           </div>
        </div>

        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isOpen ? 'bg-white text-black' : 'bg-black/50 text-zinc-400 border border-zinc-800 hover:text-white'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
        </button>
      </div>
    </>
  );
};

export default AmbienceMixer;
