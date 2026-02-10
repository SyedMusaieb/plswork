
import React, { useState, useRef } from 'react';
import { JournalEntry } from '../types';
import { sendMessageStreamToGemini } from '../services/geminiService';
import { JOURNAL_SYSTEM_INSTRUCTION } from '../constants';

interface JournalProps {
  entries: JournalEntry[];
  onAddEntry: (entry: JournalEntry) => void;
}

const Journal: React.FC<JournalProps> = ({ entries, onAddEntry }) => {
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          // Send to Gemini as attachment
          await handleVoiceSubmission(base64Audio);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (err) {
      console.error("Mic access denied", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleVoiceSubmission = async (base64Audio: string) => {
    setIsAnalyzing(true);
    let elaraResponse = "";
    try {
      // Direct Audio Analysis
      await sendMessageStreamToGemini(
        `[SYSTEM: User has recorded a voice journal entry. 
          1. Transcribe the audio accurately.
          2. Analyze it based on JOURNAL_SYSTEM_INSTRUCTION.
          3. Format response as: "TRANSCRIPTION: [text] || ANALYSIS: [response]"
        ]`,
        [], 
        [{ name: 'voice_entry.webm', mimeType: 'audio/webm', data: base64Audio }], 
        false,
        [],
        'Analytical',
        (text) => { elaraResponse = text; }
      );
      
      const parts = elaraResponse.split('||');
      const transcription = parts[0]?.replace('TRANSCRIPTION:', '').trim() || "(Audio Entry)";
      const response = parts[1]?.replace('ANALYSIS:', '').trim() || parts[0];

      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        content: transcription,
        timestamp: new Date(),
        elaraResponse: response,
        mood: 'neutral'
      };
      onAddEntry(newEntry);
    } catch (e) {
      console.error("Audio analysis failed", e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!inputText.trim() || isAnalyzing) return;
    setIsAnalyzing(true);

    let elaraResponse = "";
    try {
      const result = await sendMessageStreamToGemini(
        `[SYSTEM: Analyze this journal entry based on the JOURNAL_SYSTEM_INSTRUCTION. Entry: "${inputText}"]`,
        [], 
        [], 
        false,
        [],
        'Analytical',
        (text) => { elaraResponse = text; }
      );
      
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        content: inputText,
        timestamp: new Date(),
        elaraResponse: elaraResponse || "I see.",
        mood: 'neutral'
      };
      
      onAddEntry(newEntry);
      setInputText('');
    } catch (e) {
      console.error("Journal analysis failed", e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32">
      <div className="mb-12 border-b border-zinc-900 pb-8">
        <h2 className="text-4xl font-romantic text-white tracking-tighter">The Confessional</h2>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3">Vent. I'm listening.</p>
      </div>

      <div className="bg-zinc-900/30 border border-zinc-900 p-8 rounded-[2rem] mb-12 relative overflow-hidden">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="What's weighing on you, Musaieb? Type or Speak..."
          className="w-full bg-transparent text-zinc-300 font-mono text-sm focus:outline-none min-h-[120px] resize-none placeholder-zinc-700"
          disabled={isAnalyzing || isRecording}
        />
        <div className="flex justify-between items-center mt-4">
          <button 
             onClick={isRecording ? stopRecording : startRecording}
             disabled={isAnalyzing}
             className={`flex items-center gap-2 px-6 py-3 rounded-full border transition-all ${isRecording ? 'bg-red-900/50 border-red-500 text-red-200 animate-pulse' : 'bg-black border-zinc-800 text-zinc-400 hover:text-white'}`}
          >
             {isRecording ? (
               <>
                 <div className="w-2 h-2 rounded-full bg-red-500"></div>
                 <span className="text-[9px] font-bold uppercase tracking-widest">Recording...</span>
               </>
             ) : (
               <>
                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></>
                 <span className="text-[9px] font-bold uppercase tracking-widest">Dictate</span>
               </>
             )}
          </button>

          <button 
            onClick={handleSubmit}
            disabled={!inputText.trim() || isAnalyzing || isRecording}
            className="px-8 py-3 bg-white text-black font-bold text-[10px] uppercase tracking-widest rounded-full hover:bg-zinc-200 transition-all disabled:opacity-50"
          >
            {isAnalyzing ? "Elara is analyzing..." : "Confess"}
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {entries.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()).map(entry => (
          <div key={entry.id} className="group relative pl-8 border-l border-zinc-800 hover:border-white/50 transition-colors">
            <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 bg-black border border-zinc-600 rounded-full group-hover:border-white transition-colors"></div>
            <div className="mb-2">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">{entry.timestamp.toLocaleString()}</span>
            </div>
            <p className="text-zinc-400 font-serif italic mb-4 leading-relaxed">"{entry.content}"</p>
            <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                 <div className="w-4 h-4 rounded-full bg-zinc-800 flex items-center justify-center">
                   <span className="text-[8px] font-bold text-white">E</span>
                 </div>
                 <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Elara's Note</span>
              </div>
              <p className="text-zinc-200 text-sm font-medium">{entry.elaraResponse}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Journal;
