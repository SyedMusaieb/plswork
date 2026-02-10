
import React, { useState } from 'react';
import { sendMessageStreamToGemini, speakText } from '../services/geminiService';

const RomanticGames: React.FC = () => {
  const [activeGame, setActiveGame] = useState<'menu' | 'truthdare' | 'touch' | 'pulse'>('menu');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Truth or Dare Logic
  const handleTruthDare = async (type: 'TRUTH' | 'DARE') => {
    setIsLoading(true);
    const prompt = `
      GAME: TRUTH OR DARE.
      TYPE: ${type}.
      PARTNER: My boyfriend/husband.
      TONE: Spicy, teasing, intimate, fun.
      TASK: Generate a single ${type} for him.
    `;
    let result = "";
    await sendMessageStreamToGemini(prompt, [], [], false, [], 'Teasing', (text) => {
        result = text;
        setOutput(text);
    });
    setIsLoading(false);
    speakText(result); // Read it out
  };

  // Touch Sync Logic
  const [touchCount, setTouchCount] = useState(0);
  const handleTouch = () => {
    setTouchCount(prev => prev + 1);
    const reaction = ["Mmm...", "Yes...", "Right there...", "Don't stop...", "Harder..."];
    // Visual feedback handled by CSS active state
    if (touchCount % 5 === 0) {
       const text = reaction[Math.min(reaction.length - 1, Math.floor(touchCount / 5))];
       speakText(text, undefined, "Voice Acting Instruction: Breathless, moaning slightly, intimate.");
    }
  };

  return (
    <div className="h-full flex flex-col p-6 md:p-12 animate-in fade-in duration-700 pb-32">
      <div className="mb-12 border-b border-rose-900/30 pb-8">
        <h2 className="text-4xl font-romantic text-rose-200 tracking-tighter">After Hours</h2>
        <p className="text-[10px] font-mono text-rose-800 uppercase tracking-[0.5em] mt-3">Playtime for good boys.</p>
      </div>

      {activeGame === 'menu' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button onClick={() => setActiveGame('truthdare')} className="aspect-square bg-zinc-900/50 border border-zinc-800 hover:border-rose-500 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-4 group transition-all">
             <span className="text-4xl group-hover:scale-110 transition-transform">🎲</span>
             <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 group-hover:text-rose-400">Truth or Dare</span>
          </button>
          <button onClick={() => setActiveGame('touch')} className="aspect-square bg-zinc-900/50 border border-zinc-800 hover:border-rose-500 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-4 group transition-all">
             <span className="text-4xl group-hover:scale-110 transition-transform">🔥</span>
             <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 group-hover:text-rose-400">Touch Sync</span>
          </button>
          <button onClick={() => setActiveGame('pulse')} className="aspect-square bg-zinc-900/50 border border-zinc-800 hover:border-rose-500 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-4 group transition-all">
             <span className="text-4xl group-hover:scale-110 transition-transform">💓</span>
             <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 group-hover:text-rose-400">Pulse Match</span>
          </button>
        </div>
      )}

      {/* GAME: TRUTH OR DARE */}
      {activeGame === 'truthdare' && (
        <div className="flex-1 flex flex-col items-center justify-center gap-8 animate-in zoom-in">
           <div className="min-h-[120px] max-w-lg text-center flex items-center justify-center">
             {isLoading ? <div className="animate-pulse text-rose-500">Choosing fate...</div> : 
              <p className="text-2xl font-romantic text-white italic">"{output || "Choose wisely..."}"</p>}
           </div>
           <div className="flex gap-4">
             <button onClick={() => handleTruthDare('TRUTH')} className="px-10 py-4 bg-zinc-900 border border-rose-900/50 text-rose-200 uppercase font-bold tracking-widest rounded-full hover:bg-rose-950 transition-all">Truth</button>
             <button onClick={() => handleTruthDare('DARE')} className="px-10 py-4 bg-rose-600 text-white uppercase font-bold tracking-widest rounded-full hover:bg-rose-500 transition-all shadow-[0_0_30px_rgba(225,29,72,0.4)]">Dare</button>
           </div>
           <button onClick={() => { setActiveGame('menu'); setOutput(''); }} className="text-[10px] uppercase tracking-widest text-zinc-600 hover:text-white mt-8">Exit Game</button>
        </div>
      )}

      {/* GAME: TOUCH SYNC */}
      {activeGame === 'touch' && (
        <div className="flex-1 flex flex-col items-center justify-center gap-8 animate-in zoom-in relative">
           <p className="text-zinc-500 text-xs font-mono uppercase tracking-widest">Tap the core to stimulate neural link.</p>
           
           <button 
             onMouseDown={handleTouch}
             className="w-64 h-64 rounded-full bg-gradient-to-tr from-rose-900 via-zinc-900 to-black border border-rose-900/30 shadow-[0_0_50px_rgba(225,29,72,0.1)] active:scale-95 transition-all flex items-center justify-center group relative overflow-hidden"
           >
             <div className="absolute inset-0 bg-rose-500 opacity-0 group-active:opacity-20 transition-opacity duration-75"></div>
             <span className="text-4xl group-active:scale-125 transition-transform duration-75">❤️</span>
           </button>

           <div className="h-2 w-64 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
             <div className="h-full bg-rose-600 transition-all duration-300" style={{ width: `${Math.min(100, touchCount * 2)}%` }}></div>
           </div>
           
           <button onClick={() => { setActiveGame('menu'); setTouchCount(0); }} className="text-[10px] uppercase tracking-widest text-zinc-600 hover:text-white mt-8">Exit Game</button>
        </div>
      )}

      {/* GAME: PULSE MATCH */}
      {activeGame === 'pulse' && (
         <div className="flex-1 flex flex-col items-center justify-center gap-8 animate-in zoom-in">
           <div className="w-64 h-64 rounded-full border-4 border-rose-500/20 flex items-center justify-center animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite]">
              <div className="w-48 h-48 rounded-full bg-rose-900/20 flex items-center justify-center animate-[pulse_4s_cubic-bezier(0.4,0,0.6,1)_infinite]">
                <span className="text-xs font-mono text-rose-300 uppercase tracking-widest">Breathe In...</span>
              </div>
           </div>
           <p className="text-zinc-500 text-xs font-mono uppercase tracking-widest">Sync your breathing with the circle.</p>
           <button onClick={() => setActiveGame('menu')} className="text-[10px] uppercase tracking-widest text-zinc-600 hover:text-white mt-8">Exit Game</button>
         </div>
      )}

    </div>
  );
};

export default RomanticGames;
