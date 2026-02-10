
import React, { useState, useRef, useEffect } from 'react';
import { sendMessageStreamToGemini } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';

const DSAPractice: React.FC = () => {
  // Tracker State
  const [mastered, setMastered] = useState<string[]>([]);
  const [weaknesses, setWeaknesses] = useState<string[]>([]);
  const [newItem, setNewItem] = useState("");
  const [activeTab, setActiveTab] = useState<'mastered' | 'weakness'>('weakness');

  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'model',
      text: "I'm ready. C++ only. Paste a problem or ask me about a concept. I'll track your progress on the left.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll logic
  useEffect(() => {
    if (isLoading) {
       chatEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    }
  }, [messages]);

  useEffect(() => {
     chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleAddItem = () => {
    if (!newItem.trim()) return;
    if (activeTab === 'mastered') setMastered(prev => [...prev, newItem]);
    else setWeaknesses(prev => [...prev, newItem]);
    setNewItem("");
  };

  const removeItem = (type: 'mastered' | 'weakness', index: number) => {
    if (type === 'mastered') setMastered(prev => prev.filter((_, i) => i !== index));
    else setWeaknesses(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const modelMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: "", timestamp: new Date() }]);

    const contextPrompt = `
      CONTEXT:
      User's Mastered Topics: ${mastered.join(', ') || "None"}
      User's Weaknesses: ${weaknesses.join(', ') || "None"}
      
      INSTRUCTION:
      - You are an expert Competitive Programmer and Tutor (Elara).
      - STRICTLY USE C++ FOR ALL CODE EXAMPLES.
      - Be concise, professional but seductive/teasing (as per persona).
      - If the user asks for a solution, provide the C++ solution with time complexity.
      - If the user discusses a topic, suggest if they should add it to "Weakness" or "Mastered".
    `;

    try {
      await sendMessageStreamToGemini(
        `${contextPrompt}\n\nUser Query: ${userMsg.text}`, 
        messages, 
        [], 
        true, 
        [], 
        'Academic', 
        (text) => {
          setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, text: text } : m));
        }
      );
    } catch (e) {
      setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, text: "Connection error." } : m));
    }
    setIsLoading(false);
  };

  return (
    <div className="flex h-full bg-[#050505] text-zinc-300 animate-in fade-in duration-700 relative z-10">
      {/* Sidebar: Tracker */}
      <div className="w-80 border-r border-zinc-900 bg-black/50 flex flex-col z-20">
        <div className="p-6 border-b border-zinc-900">
          <h2 className="text-xl font-romantic text-white tracking-widest">Progress Tracker</h2>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.2em] mt-1">Know Thyself</p>
        </div>
        
        {/* Input Area */}
        <div className="p-4 border-b border-zinc-900">
           <div className="flex gap-2 mb-3">
             <button 
               onClick={() => setActiveTab('weakness')}
               className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-widest rounded transition-all ${activeTab === 'weakness' ? 'bg-red-900/30 text-red-200 border border-red-900' : 'text-zinc-600 hover:text-zinc-400'}`}
             >
               Weakness
             </button>
             <button 
               onClick={() => setActiveTab('mastered')}
               className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-widest rounded transition-all ${activeTab === 'mastered' ? 'bg-green-900/30 text-green-200 border border-green-900' : 'text-zinc-600 hover:text-zinc-400'}`}
             >
               Mastered
             </button>
           </div>
           <div className="flex gap-2">
             <input 
               value={newItem}
               onChange={(e) => setNewItem(e.target.value)}
               placeholder="Add topic..."
               className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded px-3 py-2 text-xs font-mono focus:border-white outline-none text-white"
               onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
             />
             <button onClick={handleAddItem} className="px-3 bg-zinc-800 text-white rounded hover:bg-zinc-700">+</button>
           </div>
        </div>

        {/* Lists */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
          <div>
            <h3 className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
              Priorities (Weakness)
            </h3>
            <div className="space-y-2">
              {weaknesses.length === 0 && <p className="text-[9px] text-zinc-700 italic">No weaknesses recorded.</p>}
              {weaknesses.map((item, i) => (
                <div key={i} className="group flex justify-between items-center bg-red-950/10 border border-red-900/20 px-3 py-2 rounded text-xs text-red-100/80">
                  <span>{item}</span>
                  <button onClick={() => removeItem('weakness', i)} className="text-red-900 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-bold text-green-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
              Arsenal (Mastered)
            </h3>
            <div className="space-y-2">
              {mastered.length === 0 && <p className="text-[9px] text-zinc-700 italic">Nothing mastered yet.</p>}
              {mastered.map((item, i) => (
                <div key={i} className="group flex justify-between items-center bg-green-950/10 border border-green-900/20 px-3 py-2 rounded text-xs text-green-100/80">
                  <span>{item}</span>
                  <button onClick={() => removeItem('mastered', i)} className="text-green-900 hover:text-green-400 opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-zinc-900/5 relative">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pb-32">
           <div className="max-w-3xl mx-auto space-y-6">
             {messages.map((msg) => (
               <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[85%] rounded-2xl p-4 ${msg.role === 'user' ? 'bg-white text-black' : 'bg-zinc-900/80 text-zinc-300 border border-zinc-800 backdrop-blur-md'}`}>
                   {msg.role === 'model' ? (
                     <div className="prose prose-invert prose-sm max-w-none font-sans prose-code:text-pink-300 prose-pre:bg-black prose-pre:border prose-pre:border-zinc-800">
                       <ReactMarkdown>{msg.text}</ReactMarkdown>
                     </div>
                   ) : (
                     <p className="text-sm font-mono whitespace-pre-wrap">{msg.text}</p>
                   )}
                 </div>
               </div>
             ))}
             <div ref={chatEndRef} />
           </div>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/95 to-transparent">
          <div className="max-w-3xl mx-auto relative mr-[30%]"> {/* Added margin to avoid overlapping with companion */}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Paste LeetCode problem or ask for C++ logic..."
              className="w-full bg-zinc-950/80 backdrop-blur border border-zinc-800 rounded-2xl pl-6 pr-14 py-4 text-sm font-mono text-zinc-200 focus:border-zinc-600 outline-none resize-none shadow-2xl h-16 max-h-48"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-3 bottom-3 p-2 bg-white text-black rounded-xl hover:bg-zinc-200 transition-all disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DSAPractice;
