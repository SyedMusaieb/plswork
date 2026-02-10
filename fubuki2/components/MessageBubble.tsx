
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Message } from '../types';
import { speakText } from '../services/geminiService';

interface MessageBubbleProps {
  message: Message;
  aiAvatar: string;
  aiName: string;
  userName: string;
  onReact?: (msgId: string, emoji: string) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, aiAvatar, aiName, userName, onReact }) => {
  const isUser = message.role === 'user';
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [quotaHit, setQuotaHit] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  
  const handleSpeak = async () => {
    if (isPlaying || isBuffering || quotaHit) return;
    setIsBuffering(true);
    setQuotaHit(false);
    
    // Pass the message's specific tone if available
    const specificTone = message.tone ? `Voice Acting Instruction: ${message.tone}` : undefined;

    const result: any = await speakText(message.text, () => {
      setIsBuffering(false);
      setIsPlaying(true);
    }, specificTone);

    // Only show error if BOTH Gemini and Fallback failed (unlikely for fallback to return quota error)
    if (result?.error === 'QUOTA_EXCEEDED') {
      setQuotaHit(true);
      setTimeout(() => setQuotaHit(false), 5000);
    }

    setIsPlaying(false);
    setIsBuffering(false);
  };

  const REACTION_OPTIONS = ['❤️', '🔥', '💀', '🍆', '💦', '😡'];

  // Clean text for display (remove tags that AI might have outputted)
  const displayText = message.text
    .replace(/\[TONE:.*?\]/g, '')
    .replace(/\[REACTION:.*?\]/g, '')
    .trim();

  return (
    <div className={`flex w-full mb-10 ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300 group relative`}>
      {!isUser && (
        <div className="flex-shrink-0 mr-4 mt-2 relative">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-900 border border-zinc-800 ring-2 ring-white/5 shadow-2xl relative z-10">
             <img src={aiAvatar} alt="AI" className="w-full h-full object-cover opacity-90" />
          </div>
          <div className="absolute inset-0 bg-white/10 blur-md rounded-full -z-0"></div>
        </div>
      )}

      <div className={`max-w-[85%] md:max-w-[75%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`text-[9px] font-mono mb-2 px-2 ${isUser ? 'text-zinc-600' : 'text-zinc-500'} uppercase tracking-[0.4em] select-none font-bold`}>
          {isUser ? userName.toUpperCase() : aiName.toUpperCase()}
        </div>

        <div className={`relative px-8 py-5 rounded-[2rem] text-[15px] leading-relaxed shadow-xl border transition-all duration-500 ${isUser ? 'bg-white text-black border-white rounded-tr-sm' : 'bg-[#0a0a0a]/90 backdrop-blur-md border-zinc-900 text-zinc-100 rounded-tl-sm hover:border-zinc-800'}`}>
          {!isUser && (
            <button 
              onClick={handleSpeak} 
              className={`absolute -right-12 top-4 p-2.5 rounded-full transition-all border border-transparent ${quotaHit ? 'text-red-500 bg-red-950/20 border-red-900' : 'text-zinc-700 hover:text-white hover:bg-zinc-900 hover:scale-110'}`}
              title={quotaHit ? "Quota Exceeded" : "Speak"}
            >
              {isBuffering ? (
                <div className="w-4 h-4 border-2 border-zinc-700 border-t-white rounded-full animate-spin"></div>
              ) : isPlaying ? (
                <div className="flex gap-1 items-end h-4">
                  <div className="w-1 bg-white animate-pulse h-2"></div>
                  <div className="w-1 bg-white animate-pulse [animation-delay:0.1s] h-4"></div>
                  <div className="w-1 bg-white animate-pulse [animation-delay:0.2s] h-3"></div>
                </div>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 opacity-40"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 1 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" /></svg>
              )}
            </button>
          )}

          {/* ELARA'S AUTOMATIC REACTION */}
          {message.reaction && (
             <div className={`absolute -bottom-3 ${isUser ? '-left-2' : '-right-2'} text-xl bg-zinc-900 rounded-full p-1.5 border border-zinc-700 shadow-[0_0_15px_rgba(0,0,0,0.5)] animate-in zoom-in spin-in-6 duration-300 z-10 select-none hover:scale-125 transition-transform cursor-pointer`} title="Elara reacted">
               {message.reaction}
             </div>
          )}

          {/* USER'S MANUAL REACTION */}
          {message.userReaction && (
             <div className="absolute -top-3 right-4 text-sm bg-white text-black rounded-full px-2 py-0.5 shadow-lg animate-in zoom-in duration-300 z-10 border border-zinc-200 font-bold select-none">
               {message.userReaction}
             </div>
          )}

          {/* REACTION PICKER OVERLAY */}
          {showReactionPicker && onReact && (
            <div className={`absolute -top-12 ${isUser ? 'right-0' : 'left-0'} bg-zinc-900/95 backdrop-blur-xl border border-zinc-600 rounded-full px-4 py-2 flex gap-3 shadow-2xl animate-in fade-in slide-in-from-bottom-2 z-50`}>
              {REACTION_OPTIONS.map(emoji => (
                <button 
                  key={emoji}
                  onClick={() => { onReact(message.id, emoji); setShowReactionPicker(false); }}
                  className="hover:scale-125 transition-transform p-1 text-lg hover:bg-white/10 rounded-full"
                >
                  {emoji}
                </button>
              ))}
              <button onClick={() => setShowReactionPicker(false)} className="text-zinc-500 text-xs ml-2">×</button>
            </div>
          )}

          {/* Thinking Block */}
          {!isUser && message.thinking && (
            <div className="mb-6 bg-zinc-950/40 border border-zinc-800/40 rounded-2xl p-5 overflow-hidden backdrop-blur-sm group/thinking hover:bg-zinc-950/60 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_50px_rgba(6,182,212,0.5)]"></div>
                <span className="text-[9px] font-mono text-cyan-600/80 uppercase tracking-[0.3em] font-bold select-none group-hover/thinking:text-cyan-500 transition-colors">Neural Logic</span>
              </div>
              <div className="text-[11px] text-zinc-500 font-mono italic leading-relaxed max-h-[120px] overflow-y-auto custom-scrollbar prose-zinc prose-invert opacity-70 group-hover/thinking:opacity-100 transition-opacity">
                <ReactMarkdown>{message.thinking}</ReactMarkdown>
              </div>
            </div>
          )}

          <div className={`prose prose-sm max-w-none ${isUser ? 'prose-p:text-black prose-strong:text-black prose-headings:text-black' : 'prose-p:text-zinc-200 prose-strong:text-white prose-headings:text-white'} prose-headings:font-romantic prose-code:text-pink-400 prose-code:bg-black/20 prose-code:px-1 prose-code:rounded prose-pre:bg-zinc-950/80 prose-pre:border prose-pre:border-zinc-800`}>
             <ReactMarkdown 
               remarkPlugins={[remarkMath]} 
               rehypePlugins={[rehypeKatex]}
             >
               {displayText}
             </ReactMarkdown>
          </div>
        </div>
        
        <div className="flex items-center gap-3 mt-2 px-3">
           <span className="text-[8px] text-zinc-600 font-mono tracking-widest opacity-60 select-none uppercase">
             {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
           </span>
           {message.tone && !isUser && <span className="text-[8px] text-zinc-500 font-bold uppercase">• {message.tone.split('_').join(' ')}</span>}
           
           {/* EXPLICIT REACTION BUTTON */}
           <button 
             onClick={() => setShowReactionPicker(!showReactionPicker)}
             className={`text-zinc-600 hover:text-white transition-colors ${showReactionPicker ? 'text-white' : ''}`}
             title="Add Reaction"
           >
             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
           </button>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
