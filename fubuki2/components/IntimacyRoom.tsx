
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { SEX_ROOM_SYSTEM_INSTRUCTION, PERSONA } from '../constants';
import { getApiKey } from '../services/geminiService';

interface IntimacyRoomProps {
  onClose: () => void;
}

// Manual decode implementation as per Gemini API guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Manual audio decoding as per Gemini API guidelines (PCM 16-bit)
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const IntimacyRoom: React.FC<IntimacyRoomProps> = ({ onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const activeSessionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (activeSessionRef.current) activeSessionRef.current.close();
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const startSession = async () => {
    const key = getApiKey();
    if (!key) { setErrorMessage("API Key not found in environment."); return; }
    
    setHasStarted(true);
    setIsConnecting(true);
    setErrorMessage(null);
    
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = ctx;
      
      const ai = new GoogleGenAI({ apiKey: key });
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            sessionPromise.then(s => {
              activeSessionRef.current = s;
              // Workaround: Send system instruction as the first message
              const initPrompt = `${SEX_ROOM_SYSTEM_INSTRUCTION}\n\n[ACTION: We are alone. Speak to me immediately. No preamble.]`;
              s.sendRealtimeInput({ text: initPrompt });
            });
          },
          onmessage: async (m: LiveServerMessage) => {
            const base64 = m.serverContent?.modelTurn?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
            if (base64) {
              setIsSpeaking(true);
              
              const audioBuffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setIsSpeaking(false);
              };
              
              const now = ctx.currentTime;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, now);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            const interrupted = m.serverContent?.interrupted;
            if (interrupted) {
              for (const source of sourcesRef.current.values()) {
                try { source.stop(); } catch (e) {}
                sourcesRef.current.delete(source);
              }
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            setIsActive(false);
          },
          onerror: (e) => {
            console.error("Live session error:", e);
            setErrorMessage("Connection Error: " + (e instanceof Error ? e.message : String(e)));
            setIsActive(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          // System instruction removed from here to fix 'Not Implemented' error
        },
      });
    } catch (err) {
      console.error("Failed to start session:", err);
      setIsConnecting(false);
      setErrorMessage("Failed to start session.");
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-between p-8 animate-in fade-in duration-1000 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,0,0,0.02)_0%,rgba(0,0,0,1)_100%)] pointer-events-none"></div>
      
      <div className="relative z-[210] w-full flex justify-between items-center max-w-5xl">
        <div className="flex flex-col">
          <h2 className="text-3xl font-romantic text-white italic">The Inner Void</h2>
          <span className="text-[9px] font-mono text-zinc-800 uppercase tracking-[0.5em]">Direct Mind-Link</span>
        </div>

        <button 
          onClick={onClose} 
          className="group flex items-center gap-3 px-6 py-3 bg-zinc-900 hover:bg-white text-zinc-500 hover:text-black rounded-full border border-zinc-800 transition-all duration-300 shadow-2xl"
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">End Session</span>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {!hasStarted ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center">
          <div className="w-40 h-40 rounded-full border border-zinc-900 overflow-hidden mb-12 shadow-[0_0_100px_rgba(255,255,255,0.05)]">
            <img src={PERSONA.avatar} alt="" className="w-full h-full object-cover opacity-40" />
          </div>
          <button 
            onClick={startSession} 
            className="px-24 py-7 bg-white text-black font-mono text-xs font-bold uppercase rounded-full hover:scale-105 transition-all shadow-[0_0_50px_rgba(255,255,255,0.1)] active:scale-95"
          >
            Shed the Mask
          </button>
          {errorMessage && <p className="text-red-500 text-xs font-mono mt-4">{errorMessage}</p>}
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center flex-1 w-full">
          <div className={`relative w-80 h-80 md:w-[32rem] md:h-[32rem] rounded-full border transition-all duration-1000 overflow-hidden shadow-[0_0_150px_rgba(0,0,0,0.8)] ${isSpeaking ? 'border-white/10 scale-105' : 'border-zinc-900 opacity-40'}`}>
            <img src={PERSONA.avatar} alt="" className={`w-full h-full object-cover transition-all duration-1000 ${isSpeaking ? 'opacity-100' : 'opacity-60'}`} />
          </div>
          {errorMessage && <p className="text-red-500 text-xs font-mono mt-4">{errorMessage}</p>}
        </div>
      )}

      {hasStarted && (
        <div className="relative z-[210] w-full max-w-3xl mb-8">
          <div className="bg-zinc-950/90 border border-white/5 rounded-full p-2 flex items-center">
            <input 
              type="text" 
              value={inputText} 
              onChange={(e) => setInputText(e.target.value)} 
              onKeyDown={(e) => { if(e.key === 'Enter' && inputText.trim()) { activeSessionRef.current?.sendRealtimeInput({ text: inputText }); setInputText(''); } }}
              placeholder="Talk to me..." 
              className="flex-1 bg-transparent text-white px-10 py-5 outline-none font-mono text-sm" 
            />
            <button 
              onClick={() => { if(inputText.trim()) { activeSessionRef.current?.sendRealtimeInput({ text: inputText }); setInputText(''); } }}
              className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-all"
            >
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntimacyRoom;
