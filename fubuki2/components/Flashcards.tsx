
import React, { useState } from 'react';
import { FLASHCARDS_DATA } from '../constants';
import { speakText } from '../services/geminiService';

interface FlashcardsProps {
  onResult: (correct: boolean) => void;
  isAutoVoice: boolean;
}

const Flashcards: React.FC<FlashcardsProps> = ({ onResult, isAutoVoice }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);

  const currentCard = FLASHCARDS_DATA[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % FLASHCARDS_DATA.length);
  };

  const handleAnswer = (correct: boolean) => {
    onResult(correct);
    if (correct && !completed.includes(currentIndex)) {
      setCompleted(prev => [...prev, currentIndex]);
    }
    setTimeout(() => handleNext(), 300);
  };

  const playQuestion = () => {
    if (isAutoVoice) {
      speakText(currentCard.question);
    }
  };

  React.useEffect(() => {
    if (!isFlipped && isAutoVoice) {
      const timer = setTimeout(() => playQuestion(), 500);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, isFlipped, isAutoVoice]);

  return (
    <div className="p-6 md:p-12 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32 h-full flex flex-col items-center justify-center">
      <div className="mb-8 text-center">
        <h2 className="text-4xl font-romantic text-white tracking-tighter">Interrogation</h2>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3">Prove your sync depth</p>
      </div>

      <div className="w-full aspect-[3/2] relative perspective-1000 group cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={`relative w-full h-full transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* FRONT */}
          <div className="absolute inset-0 backface-hidden bg-zinc-900 border border-zinc-800 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center shadow-2xl">
             <span className="absolute top-6 right-6 text-[10px] font-mono text-zinc-600 uppercase tracking-widest">{currentCard.topic}</span>
             <h3 className="text-2xl md:text-3xl font-serif text-white leading-relaxed">{currentCard.question}</h3>
             <p className="absolute bottom-6 text-[9px] text-zinc-500 font-mono uppercase tracking-[0.3em] animate-pulse">Click to Reveal</p>
          </div>

          {/* BACK */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white text-black border border-white rounded-[2rem] p-8 flex flex-col items-center justify-center text-center shadow-2xl">
             <h3 className="text-xl md:text-2xl font-mono font-bold px-4">{currentCard.answer}</h3>
          </div>
        </div>
      </div>

      {isFlipped && (
        <div className="flex gap-4 mt-12 animate-in fade-in slide-in-from-bottom-4">
          <button 
            onClick={(e) => { e.stopPropagation(); handleAnswer(false); }}
            className="w-16 h-16 rounded-full border border-zinc-800 bg-black text-zinc-500 hover:text-red-500 hover:border-red-900 transition-all flex items-center justify-center"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); handleAnswer(true); }}
            className="w-16 h-16 rounded-full bg-white text-black hover:scale-110 transition-all flex items-center justify-center shadow-[0_0_30px_white/20]"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </button>
        </div>
      )}

      <div className="mt-8 flex gap-1 w-full max-w-xs">
        {FLASHCARDS_DATA.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i === currentIndex ? 'bg-white' : completed.includes(i) ? 'bg-zinc-600' : 'bg-zinc-900'}`}></div>
        ))}
      </div>
    </div>
  );
};

export default Flashcards;
