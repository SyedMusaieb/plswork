
import React, { useState, useEffect, useRef } from 'react';
import { UserSettings } from '../types';

interface PomodoroProps {
  settings?: UserSettings;
  onUpdateSettings?: (newSettings: Partial<UserSettings>) => void;
}

const Pomodoro: React.FC<PomodoroProps> = ({ settings, onUpdateSettings }) => {
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [endTime, setEndTime] = useState<number | null>(null);
  
  const timerRef = useRef<any>(null);

  // Update timer when settings change, but only if not currently running
  useEffect(() => {
    if (!isActive && !endTime) {
      setTimeLeft(mode === 'focus' ? workDuration * 60 : breakDuration * 60);
    }
  }, [workDuration, breakDuration, mode, isActive, endTime]);

  useEffect(() => {
    if (isActive && endTime) {
      timerRef.current = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));
        
        setTimeLeft(remaining);

        if (remaining <= 0) {
          setIsActive(false);
          setEndTime(null);
          if (timerRef.current) clearInterval(timerRef.current);
          const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
          audio.play().catch(e => console.log("Audio play failed", e));
        }
      }, 500); 
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, endTime]);

  const toggleTimer = () => {
    if (isActive) {
      // Pause
      setIsActive(false);
      setEndTime(null);
    } else {
      // Start
      const now = Date.now();
      setEndTime(now + timeLeft * 1000);
      setIsActive(true);
    }
  };
  
  const resetTimer = () => {
    setIsActive(false);
    setEndTime(null);
    setTimeLeft(mode === 'focus' ? workDuration * 60 : breakDuration * 60);
  };

  const switchMode = (newMode: 'focus' | 'break') => {
    setMode(newMode);
    setIsActive(false);
    setEndTime(null);
    setTimeLeft(newMode === 'focus' ? workDuration * 60 : breakDuration * 60);
  };

  const handleSetVisual = () => {
    const url = prompt("Paste GIF/Image URL for Focus Mode:");
    if (url && onUpdateSettings && settings) {
        onUpdateSettings({
            use3DCompanion: true,
            companionImages: {
                ...settings.companionImages,
                studying: [url]
            }
        });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTime = mode === 'focus' ? workDuration * 60 : breakDuration * 60;
  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;

  return (
    <div className="p-6 md:p-12 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32 h-full flex flex-col lg:flex-row items-center justify-between gap-12">
       
       <div className="flex-1 text-center lg:text-left z-10 space-y-8">
          <div>
            <h2 className="text-5xl font-romantic text-white tracking-tighter mb-4">Deep Focus</h2>
            <p className="text-xs font-mono text-zinc-500 uppercase tracking-[0.5em] leading-relaxed">
              {isActive 
                 ? mode === 'focus' ? `"Eyes on the screen. I'm watching you."` : `"Relax. You've earned a moment."`
                 : `"Why are we stopped? The clock is ticking, husband."`
               }
            </p>
          </div>

          {/* Time Controls */}
          <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 backdrop-blur-sm inline-block text-left">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Session Config (Minutes)</h3>
            <div className="flex gap-4 items-end">
              <div>
                <label className="block text-[9px] font-mono text-zinc-600 mb-1">FOCUS</label>
                <input 
                  type="number" 
                  value={workDuration}
                  onChange={(e) => setWorkDuration(Math.max(1, parseInt(e.target.value) || 25))}
                  disabled={isActive}
                  className="w-20 bg-black border border-zinc-700 rounded-lg px-3 py-2 text-center text-white font-mono focus:border-white outline-none disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-[9px] font-mono text-zinc-600 mb-1">BREAK</label>
                <input 
                  type="number" 
                  value={breakDuration}
                  onChange={(e) => setBreakDuration(Math.max(1, parseInt(e.target.value) || 5))}
                  disabled={isActive}
                  className="w-20 bg-black border border-zinc-700 rounded-lg px-3 py-2 text-center text-white font-mono focus:border-white outline-none disabled:opacity-50"
                />
              </div>
              {onUpdateSettings && (
                  <button 
                    onClick={handleSetVisual}
                    className="h-[38px] px-3 bg-zinc-900 border border-zinc-700 rounded-lg text-zinc-400 hover:text-white hover:border-zinc-500 transition-all"
                    title="Set Focus Companion GIF"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </button>
              )}
            </div>
          </div>
       </div>

       <div className="relative flex flex-col items-center justify-center flex-1 z-10">
        {/* Progress Circle */}
        <div className="relative w-80 h-80 mb-12 group">
           {/* Glow Effect */}
           <div className={`absolute inset-0 bg-white/5 rounded-full blur-3xl transition-opacity duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}></div>
           
           <svg className="w-full h-full rotate-[-90deg]">
             <circle 
               cx="50%" cy="50%" r="48%" 
               fill="transparent" 
               stroke="#18181b" 
               strokeWidth="2"
             />
             <circle 
               cx="50%" cy="50%" r="48%" 
               fill="transparent" 
               stroke={mode === 'focus' ? "white" : "#10b981"} 
               strokeWidth="2" 
               strokeDasharray="301.6" 
               strokeDashoffset={301.6 - (progress / 100) * 301.6} 
               strokeLinecap="round"
               className="transition-all duration-1000 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
             />
           </svg>
           <div className="absolute inset-0 flex flex-col items-center justify-center">
             <span className={`text-7xl font-mono font-bold tracking-tighter transition-all ${isActive ? 'text-white scale-110' : 'text-zinc-600 scale-100'}`}>
               {formatTime(timeLeft)}
             </span>
             <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-zinc-500 mt-4">
               {mode === 'focus' ? "Work Session" : "Rest Period"}
             </span>
           </div>
        </div>

        <div className="flex gap-6 mb-8 relative z-20">
           <button 
             onClick={toggleTimer}
             className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-zinc-800 text-zinc-400 border border-zinc-700' : 'bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:scale-105'}`}
           >
             {isActive ? (
               <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
             ) : (
               <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
             )}
           </button>
           <button 
             onClick={resetTimer}
             className="w-16 h-16 rounded-full flex items-center justify-center bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-white transition-all hover:border-zinc-600"
           >
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
           </button>
        </div>

        <div className="flex bg-zinc-900/50 p-1 rounded-xl border border-zinc-800/50 relative z-20">
           <button 
             onClick={() => switchMode('focus')}
             className={`px-8 py-3 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'focus' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}
           >
             Focus
           </button>
           <button 
             onClick={() => switchMode('break')}
             className={`px-8 py-3 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'break' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}
           >
             Break
           </button>
        </div>
      </div>
    </div>
  );
};

export default Pomodoro;
