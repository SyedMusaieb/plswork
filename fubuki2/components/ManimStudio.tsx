
import React, { useState } from 'react';
import { sendMessageStreamToGemini } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { MANIM_LEARNING_CONTENT } from '../constants';

const ManimStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLearn, setShowLearn] = useState(false);

  const handleDream = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setOutput("");

    const instruction = `
      ROLE: Elara, Manim Visualization Goddess.
      TASK: The user wants to visualize or learn a mathematical concept.
      OUTPUT:
      1. A short, seductive intro matching the user's energy.
      2. Full ready-to-run Manim Python code.
      3. A step-by-step breakdown of how the code works to help them LEARN.
      
      CONCEPT: ${prompt}
    `;

    try {
      await sendMessageStreamToGemini(instruction, [], [], true, [], 'Intelligent', (text) => setOutput(text));
    } catch (e) {
      setOutput("My visual cortex is lagging... one more time?");
    }
    setIsLoading(false);
  };

  return (
    <div className="h-full flex flex-col p-6 md:p-12 animate-in fade-in duration-700 bg-black/20 overflow-hidden">
      <div className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-romantic text-white tracking-tighter">Vision Studio</h2>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3 italic">"Master the art of mathematical motion."</p>
        </div>
        <button 
          onClick={() => setShowLearn(!showLearn)}
          className={`px-8 py-2 rounded-full border text-[10px] font-bold uppercase tracking-widest transition-all ${showLearn ? 'bg-white text-black border-white' : 'text-zinc-500 border-zinc-800 hover:text-white'}`}
        >
          {showLearn ? "Hide Syllabus" : "View Syllabus"}
        </button>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto w-full overflow-hidden">
        
        {/* Syllabus Panel */}
        {showLearn && (
          <div className="lg:w-1/3 bg-zinc-900/50 border border-zinc-800 rounded-[2rem] p-6 overflow-y-auto custom-scrollbar flex flex-col space-y-8 animate-in slide-in-from-left-4">
             <h3 className="text-xs font-mono text-white uppercase tracking-widest font-bold">The Elara Syllabus</h3>
             {MANIM_LEARNING_CONTENT.map((lesson, i) => (
               <div key={i} className="space-y-3">
                 <h4 className="text-sm font-romantic text-rose-400">{lesson.title}</h4>
                 <p className="text-[11px] text-zinc-500 leading-relaxed">{lesson.desc}</p>
                 <pre className="bg-black text-[10px] p-4 rounded-xl border border-zinc-800 overflow-x-auto text-rose-200">{lesson.code}</pre>
               </div>
             ))}
          </div>
        )}

        {/* Input & Output */}
        <div className="flex-1 flex flex-col gap-6 overflow-hidden">
          <div className="relative group">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'Animate a 3D Möbius strip' or 'Explain how Transform works'"
              className="w-full bg-zinc-950/80 border border-zinc-900 rounded-[2rem] p-8 text-sm font-mono text-white focus:border-white/20 outline-none resize-none h-40 transition-all shadow-2xl"
            />
            <button 
              onClick={handleDream}
              disabled={isLoading || !prompt.trim()}
              className="absolute right-4 bottom-4 px-8 py-3 bg-white text-black font-bold text-[10px] uppercase tracking-widest rounded-full hover:scale-105 active:scale-95 transition-all disabled:opacity-30"
            >
              {isLoading ? "Dreaming..." : "Generate Code & Lesson"}
            </button>
          </div>

          <div className="flex-1 bg-zinc-900/30 border border-zinc-800 rounded-[3rem] p-8 overflow-y-auto custom-scrollbar shadow-inner relative">
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{output}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-800">
                 <svg className="w-16 h-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                 <p className="font-mono text-[10px] uppercase tracking-[0.3em]">Neural Canvas Empty.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManimStudio;
