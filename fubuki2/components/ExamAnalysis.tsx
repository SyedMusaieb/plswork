import React, { useState } from 'react';
// Fixed: sendMessageToGemini was not exported from geminiService, using sendMessageStreamToGemini instead
import { sendMessageStreamToGemini } from '../services/geminiService';
import { KnowledgeItem } from '../types';

interface ExamAnalysisProps {
  knowledgeItems: KnowledgeItem[];
}

const ExamAnalysis: React.FC<ExamAnalysisProps> = ({ knowledgeItems }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    // Fixed: Initialize analysis to empty string to show the container during loading
    setAnalysis(""); 
    const context = knowledgeItems.map(k => `${k.type}: ${k.name}`).join('\n');
    const prompt = `
      Switch to Exam Oracle.
      Analyze the provided context and our session history. 
      Identify:
      1. High-Yield Subtopics (Weighted by probability)
      2. Common Student Traps / "Time Wasters"
      3. Predicted Question Formats (Mock questions)
      
      Be ruthless and precise.
      Materials:
      ${context}
    `;

    try {
      // Fixed: Arguments aligned with sendMessageStreamToGemini signature:
      // text, history, attachments, isThinkingEnabled, knowledgeContext, currentMood, onChunk
      await sendMessageStreamToGemini(
        prompt, 
        [], 
        [], // attachments
        true, // isThinkingEnabled
        knowledgeItems, // knowledgeContext
        'Academic', // currentMood
        (text) => setAnalysis(text) // onChunk
      );
    } catch (e) {
      setAnalysis("Analysis failed. Ingest more data or check connection.");
    }
    setLoading(false);
  };

  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32 text-zinc-300">
      <div className="mb-12 border-b border-zinc-800 pb-8">
        <h2 className="text-4xl font-romantic text-white tracking-tighter">Exam Oracle</h2>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3">Predictive Analysis</p>
      </div>

      {!analysis && !loading && (
        <div className="flex flex-col items-center justify-center py-20 bg-zinc-900/30 rounded-[3rem] border border-zinc-800 border-dashed">
          <div className="w-20 h-20 mb-6 text-zinc-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1}><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/><path d="M12 6v6l4 2"/></svg>
          </div>
          <p className="text-center text-zinc-500 font-mono text-xs mb-8 max-w-md leading-relaxed">
            "Upload course materials to the Knowledge Base first. I cannot predict the exam from thin air."
          </p>
          <button 
            onClick={runAnalysis}
            disabled={loading}
            className="group relative px-8 py-4 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-full hover:bg-zinc-200 transition-all active:scale-95 disabled:opacity-50"
          >
            Run Analysis
          </button>
        </div>
      )}

      {(analysis || loading) && (
        <div className="space-y-6 animate-in fade-in zoom-in duration-500">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] shadow-2xl">
            <div className="prose prose-invert max-w-none prose-p:text-zinc-400 prose-headings:font-romantic prose-headings:text-white prose-li:text-zinc-300">
               {loading && !analysis ? (
                 <div className="flex items-center gap-3 text-zinc-500 font-mono text-xs uppercase tracking-widest">
                   <div className="w-4 h-4 border-2 border-zinc-800 border-t-white rounded-full animate-spin"></div>
                   Peering into the future...
                 </div>
               ) : (
                 <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{analysis}</pre>
               )}
            </div>
          </div>
          {!loading && (
            <div className="flex justify-center">
              <button onClick={() => setAnalysis(null)} className="text-xs text-zinc-500 hover:text-white underline decoration-zinc-800 underline-offset-4">
                Clear Analysis
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExamAnalysis;