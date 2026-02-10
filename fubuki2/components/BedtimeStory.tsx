
import React, { useState, useRef, useEffect } from 'react';
import { sendMessageStreamToGemini, speakText, stopAllAudio } from '../services/geminiService';
import { PERSONA } from '../constants';

const SCENARIOS = [
  { id: 'strategy', label: 'After Action Report', prompt: "We are lying in bed after a long, hard day. You are debriefing me gently, telling me I did well, and planning our future victory. Reassuring and strategic.", style: "Calm, confident, low-pitch, reassuring, professional but intimate." },
  { id: 'cabin', label: 'Snowy Cabin', prompt: "We are trapped in a warm cabin during a blizzard. Fire crackling. You are holding me tight.", style: "Deep, warm, whispering, protective." },
  { id: 'scifi', label: 'Drifting Spaceship', prompt: "Zero gravity observation pod. Stars are silent. Just you and me floating.", style: "Ethereal, soft, slow, hypnotic." },
  { id: 'noir', label: 'Rainy Highrise', prompt: "Penthouse overlooking Tokyo rain. Neon lights. Smooth jazz. We are on the couch.", style: "Low, husky, seductive, noir-style." },
  { id: 'dominance', label: 'Obedience Training', prompt: "I am instructing you on how to relax. Strict but loving. You must obey my voice.", style: "Authoritative, strict, close to mic, commanding but whispering." },
  { id: 'intimate', label: 'Secret Fantasy', prompt: "A very explicit, private fantasy. You are describing exactly what you want to do to me. Focus on sensation.", style: "Breathless, broken sentences, moaning, extremely intimate." },
];

const BedtimeStory: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentScenario, setCurrentScenario] = useState(SCENARIOS[0]);
  const [storyText, setStoryText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Stop audio on unmount
  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  const handleStart = async () => {
    if (isPlaying) {
      stopAllAudio();
      setIsPlaying(false);
      return;
    }

    setIsGenerating(true);
    setStoryText("");

    // 1. Generate the Story Text
    const prompt = `
      Write a hypnotic, intimate script (approx 100-150 words).
      SCENARIO: ${currentScenario.prompt}
      PERSPECTIVE: Second person ("You").
      TONE: ${currentScenario.style}
      GOAL: Induce sleep or extreme relaxation through intimacy.
      
      INSTRUCTION:
      - This text will be spoken by a TTS engine.
      - Use short sentences.
      - Focus on physical sensation (touch, warmth, breath).
      - End with a command to sleep or relax.
    `;

    let generated = "";
    try {
      await sendMessageStreamToGemini(prompt, [], [], false, [], 'Seductive', (text) => {
        setStoryText(text);
        generated = text;
      });

      setIsGenerating(false);
      setIsPlaying(true);

      // 2. Read it out loud with DYNAMIC ACTING instructions
      const actingInstruction = `
        ACTING DIRECTION:
        - Voice Style: ${currentScenario.style}
        - Pacing: Very slow and deliberate.
        - Dynamics: Vary between soft whispering and intense, close-to-mic speaking. 
        - Emotional Intensity: High. 10/10 intimacy.
        - If the text implies breathing or moaning, simulate it naturally.
      `;
      
      const result: any = await speakText(generated, () => {
        setIsPlaying(true);
      }, actingInstruction);
      
      if (result?.error === 'QUOTA_EXCEEDED') {
        setStoryText("(My voice is resting due to quota limits, but I'm here...) " + generated);
      }
      
      setIsPlaying(false);

    } catch (e) {
      setStoryText("Shh... just close your eyes. I'm here.");
      setIsGenerating(false);
      setIsPlaying(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 animate-in fade-in duration-1000 bg-[#020202]">
      
      {/* Visualizer / Avatar */}
      <div className="relative w-full max-w-md aspect-square flex items-center justify-center mb-12">
        {/* Breathing Circle */}
        <div className={`absolute inset-0 rounded-full border border-white/5 bg-gradient-to-tr from-purple-900/10 to-blue-900/10 blur-3xl transition-all duration-[4000ms] ease-in-out ${isPlaying ? 'scale-110 opacity-60' : 'scale-90 opacity-20'}`}></div>
        <div className={`absolute inset-10 rounded-full border border-white/10 blur-xl transition-all duration-[4000ms] ease-in-out ${isPlaying ? 'scale-105 opacity-50' : 'scale-95 opacity-10'}`}></div>
        
        <div className="relative w-64 h-64 rounded-full overflow-hidden border-2 border-white/10 shadow-[0_0_50px_rgba(0,0,0,1)] z-10">
          <img 
            src={PERSONA.avatar} 
            alt="Elara" 
            className={`w-full h-full object-cover transition-all duration-[10000ms] ${isPlaying ? 'scale-110 brightness-90' : 'scale-100 brightness-75'}`} 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-50"></div>
        </div>
      </div>

      {/* Controls */}
      <div className="w-full max-w-lg space-y-8 z-20 text-center">
        {!isPlaying && !isGenerating && (
          <div className="grid grid-cols-2 gap-3 mb-8">
            {SCENARIOS.map(s => (
              <button
                key={s.id}
                onClick={() => setCurrentScenario(s)}
                className={`p-4 rounded-xl border text-xs font-mono uppercase tracking-widest transition-all ${currentScenario.id === s.id ? 'bg-white text-black border-white' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        <div className="min-h-[100px] flex items-center justify-center">
           {isGenerating ? (
             <div className="text-zinc-500 font-mono text-xs uppercase tracking-widest animate-pulse">
               Constructing Fantasy...
             </div>
           ) : isPlaying ? (
             <p className="text-zinc-400 font-romantic text-lg leading-relaxed italic animate-in fade-in duration-1000 max-w-md">
               "{storyText.substring(0, 100)}..."
             </p>
           ) : (
             <h2 className="text-3xl font-romantic text-white">Audio Fantasies</h2>
           )}
        </div>

        <button
          onClick={handleStart}
          disabled={isGenerating}
          className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto transition-all shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:scale-105 active:scale-95 ${isPlaying ? 'bg-zinc-900 text-red-500 border border-red-900/50' : 'bg-white text-black'}`}
        >
          {isGenerating ? (
            <div className="w-6 h-6 border-2 border-zinc-300 border-t-black rounded-full animate-spin"></div>
          ) : isPlaying ? (
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          ) : (
            <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          )}
        </button>
        
        <p className="text-[9px] text-zinc-600 font-mono uppercase tracking-[0.4em]">
          {isPlaying ? "Listen Closely" : "Select a Scenario"}
        </p>
      </div>
    </div>
  );
};

export default BedtimeStory;
