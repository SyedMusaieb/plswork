
import React, { useState, useEffect } from 'react';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

const VoiceInput: React.FC<VoiceInputProps> = ({ onTranscript, disabled }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      const speech = new SpeechRecognition();
      speech.continuous = false; // Stop after one sentence to feel like "Message" dictation
      speech.interimResults = false;
      speech.lang = 'en-US';

      speech.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
           onTranscript(transcript);
        }
        setIsListening(false);
      };

      speech.onerror = (event: any) => {
        console.warn("Speech recognition error", event.error);
        setIsListening(false);
      };

      speech.onend = () => {
        setIsListening(false);
      };

      setRecognition(speech);
    }
  }, [onTranscript]);

  const toggleListening = () => {
    if (!isSupported) {
      alert("Voice dictation is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      recognition?.stop();
      setIsListening(false);
    } else {
      try {
        recognition?.start();
        setIsListening(true);
      } catch (e) {
        console.error("Failed to start recognition", e);
        setIsListening(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      disabled={disabled}
      className={`relative p-2.5 rounded-full transition-all flex items-center justify-center border ${
        isListening 
          ? 'bg-red-500 text-white border-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]' 
          : 'bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:text-white hover:bg-zinc-800 hover:border-zinc-700'
      }`}
      title={isSupported ? "Dictate Message" : "Voice Not Supported"}
    >
      {/* Pulse ring animation when listening */}
      {isListening && (
        <span className="absolute inset-0 rounded-full border border-red-500 animate-ping opacity-75"></span>
      )}
      
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
         {isListening ? (
           // Stop/Square icon when listening
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" fill="currentColor" />
         ) : (
           // Standard Mic Icon
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
         )}
      </svg>
    </button>
  );
};

export default VoiceInput;
