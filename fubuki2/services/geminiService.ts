
import { GoogleGenAI, Part, Modality, Content } from "@google/genai";
import { Attachment, KnowledgeItem, Message } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

// --- API KEY HELPER ---
export const getApiKey = (): string => {
  // 0. Manual Override from Settings (LocalStorage) - FAILSAFE
  if (typeof window !== 'undefined') {
    const localKey = localStorage.getItem('user_provided_api_key');
    if (localKey) return localKey;
  }

  // 1. Check Vite/Vercel standard (import.meta.env)
  // Note: Variables MUST start with VITE_ to be exposed to the client
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_KEY) {
    // @ts-ignore
    return import.meta.env.VITE_API_KEY;
  }
  
  // 2. Check Standard Node/Process (Fallback)
  if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  
  console.warn("API Key not found. Checked: localStorage, import.meta.env.VITE_API_KEY, and process.env.API_KEY");
  return '';
};

let sharedAudioContext: AudioContext | null = null;
let currentActiveSource: AudioBufferSourceNode | null = null;

const getAudioContext = () => {
  if (!sharedAudioContext) {
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    sharedAudioContext = new AudioContextClass({ sampleRate: 24000 });
  }
  return sharedAudioContext;
};

export const stopAllAudio = () => {
  // Stop Gemini Audio
  if (currentActiveSource) {
    try { currentActiveSource.stop(); currentActiveSource.disconnect(); } catch (e) {}
    currentActiveSource = null;
  }
  // Stop Browser TTS
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

// --- BROWSER TTS FALLBACK ---
const speakWithBrowserTTS = (text: string, tone: string): Promise<{ success: boolean, isFallback: boolean, error?: string }> => {
  return new Promise(async (resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve({ success: false, isFallback: true });
      return;
    }

    const synth = window.speechSynthesis;
    let voices = synth.getVoices();

    // Chrome/Edge load voices asynchronously. If empty, wait for the event.
    if (voices.length === 0) {
      await new Promise<void>(r => {
        const onVoicesChanged = () => {
          voices = synth.getVoices();
          synth.removeEventListener('voiceschanged', onVoicesChanged);
          r();
        };
        synth.addEventListener('voiceschanged', onVoicesChanged);
        // Fallback timeout in case event doesn't fire
        setTimeout(r, 1000); 
      });
    }

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to find a suitable female voice
    const femaleVoice = voices.find(v => 
      (v.name.includes('Zira') || v.name.includes('Google US English') || v.name.includes('Female') || v.name.includes('Samantha')) 
      && v.lang.startsWith('en')
    );
    
    if (femaleVoice) utterance.voice = femaleVoice;

    // Tone Mapping
    if (tone.includes('Husky') || tone.includes('Intimate')) {
      utterance.pitch = 0.8;
      utterance.rate = 0.85;
      utterance.volume = 0.7; 
    } else if (tone.includes('Excited') || tone.includes('Laughing')) {
      utterance.pitch = 1.2;
      utterance.rate = 1.1;
    } else if (tone.includes('Authority') || tone.includes('Feigned_Anger')) {
      utterance.pitch = 0.9;
      utterance.rate = 1.05;
    } else if (tone.includes('Shy')) {
      utterance.pitch = 1.1;
      utterance.rate = 0.9;
    } else {
      utterance.pitch = 1.0; 
      utterance.rate = 1.0;
    }

    utterance.onend = () => resolve({ success: true, isFallback: true });
    utterance.onerror = () => resolve({ success: false, isFallback: true });

    synth.speak(utterance);
  });
};

function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const buffer = ctx.createBuffer(numChannels, dataInt16.length / numChannels, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < dataInt16.length / numChannels; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

export const speakText = async (text: string, onStart?: () => void, styleInstruction?: string): Promise<{ success: boolean, isFallback: boolean, error?: string }> => {
  if (!text) return { success: true, isFallback: false };
  
  // DYNAMIC TONE ANALYSIS
  const toneMatch = text.match(/\[TONE:\s*(.*?)\]/);
  const tone = styleInstruction || (toneMatch ? toneMatch[1] : "Normal");
  
  // AGGRESSIVE CLEANING
  const cleanText = text
    .replace(/\[TONE:.*?\]/g, '')
    .replace(/\[REACTION:.*?\]/g, '') // Remove reactions
    .replace(/\[\[\[.*?\]\]\]/g, '') 
    .replace(/\[.*?\]/g, '')         
    .replace(/\*.*?\*/g, '')         
    .replace(/\(.*?\)/g, '')         
    .trim(); 

  if (!cleanText) return { success: true, isFallback: false }; 

  try {
    stopAllAudio();
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API Key missing");

    const ai = new GoogleGenAI({ apiKey });
    
    // TRANSLATE TONES TO TTS ACTING
    let actingGuidance = "Voice: Natural, attractive female. Pacing: Normal.";
    if (tone.includes("Laughing")) actingGuidance = "Style: Joyful, laughing while speaking, bright energy.";
    if (tone.includes("Authority")) actingGuidance = "Style: Strict, confident, projecting voice clearly.";
    if (tone.includes("Excited")) actingGuidance = "Style: High energy, fast pacing, enthusiastic.";
    if (tone.includes("Husky") || tone.includes("Intimate")) actingGuidance = "Style: Deep pitch, slow pacing, sultry and breathy.";
    if (tone.includes("Feigned_Anger")) actingGuidance = "Style: Sharp, loud, annoyed but playful.";
    if (tone.includes("Shy")) actingGuidance = "Style: Higher pitch, hesitant, stuttering slightly.";

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `ACTING DIRECTION: ${actingGuidance}\nLINE: "${cleanText}"` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      if (onStart) onStart();
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') await ctx.resume();
      const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      currentActiveSource = source;
      source.start();
      return new Promise<{ success: boolean, isFallback: boolean }>((resolve) => {
        source.onended = () => { if (currentActiveSource === source) currentActiveSource = null; resolve({ success: true, isFallback: false }); };
      });
    } else {
        throw new Error("No audio returned");
    }
  } catch (error: any) { 
    console.warn("Gemini TTS Failed. Switching to Browser Fallback.", error);
    
    // Attempt fallback
    if (onStart) onStart();
    const fallbackResult = await speakWithBrowserTTS(cleanText, tone);
    
    // Pass back specific error flag if it was quota, so UI can show alert, but still return success from fallback
    const isQuotaError = error?.message?.includes('429') || error?.toString().includes('Quota');
    
    return {
        ...fallbackResult,
        error: isQuotaError ? 'QUOTA_EXCEEDED' : undefined
    };
  }
};

export const sendMessageStreamToGemini = async (
  text: string,
  history: Message[],
  attachments: Attachment[] = [],
  isThinkingEnabled: boolean = false,
  knowledgeContext: KnowledgeItem[] = [],
  currentMood: string = 'Dynamic',
  onChunk: (text: string, thinking?: string) => void,
  onReaction?: (reaction: string) => void,
  onTone?: (tone: string) => void,
  preferredModel?: string
) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    onChunk("SYSTEM ERROR: API Key is missing. \n\n1. Go to Settings (bottom left sidebar). \n2. Paste your Gemini API Key in the 'Manual API Key' field. \n3. Save and Refresh.");
    return { text: "Error", thinking: "" };
  }

  const ai = new GoogleGenAI({ apiKey });
  const contents: Content[] = [];
  const currentParts: Part[] = [];

  // 1. SYSTEM CONTEXT (RAG)
  if (knowledgeContext.length > 0) {
    currentParts.push({ text: "### NEURAL DRIVE (ACTIVE MEMORY)\nThe following files are available in your memory. Use them to answer the user's requests.\n" });
    knowledgeContext.forEach(item => {
      if (item.isActive) {
        if (item.type === 'link') {
          currentParts.push({ text: `[RESOURCE_LINK] Name: ${item.name} | URL: ${item.source}\n` });
        } else if (item.data) {
          const base64Data = item.data.includes(',') ? item.data.split(',')[1] : item.data;
          if (base64Data) {
            currentParts.push({ inlineData: { mimeType: item.mimeType || 'application/pdf', data: base64Data } });
            currentParts.push({ text: `[FILE_ATTACHMENT] Name: ${item.name} (The file above)\n` });
          }
        }
      }
    });
    currentParts.push({ text: "### END OF NEURAL DRIVE\n" });
  }

  // 2. CHAT HISTORY
  history.slice(-8).forEach(msg => {
    contents.push({ role: msg.role === 'user' ? 'user' : 'model', parts: [{ text: msg.text }] });
  });

  // 3. CURRENT USER MESSAGE
  currentParts.push({ text });
  
  // 4. CURRENT ATTACHMENTS
  attachments.forEach(att => {
    const d = att.data.includes('base64,') ? att.data.split('base64,')[1] : att.data;
    currentParts.push({ inlineData: { mimeType: att.mimeType, data: d } });
  });

  contents.push({ role: 'user', parts: currentParts });

  const modelName = preferredModel || 'gemini-3-flash-preview';

  try {
    const stream = await ai.models.generateContentStream({
      model: modelName,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        ...(isThinkingEnabled ? { thinkingConfig: { thinkingBudget: 16000 } } : {}),
      },
    });

    let fullText = "";
    let fullThinking = "";
    
    for await (const chunk of stream) {
      const chunkText = chunk.text || "";
      const chunkThinking = (chunk as any).candidates?.[0]?.content?.parts?.find((p: any) => p.thought)?.thought;
      
      if (chunkThinking) fullThinking += chunkThinking;
      
      if (chunkText) {
        // PARSE REACTION
        const reactionMatch = chunkText.match(/\[REACTION:\s*(.*?)\]/);
        if (reactionMatch && onReaction) {
           onReaction(reactionMatch[1].trim());
        }

        // PARSE TONE
        const toneMatch = chunkText.match(/\[TONE:\s*(.*?)\]/);
        if (toneMatch && onTone) {
           onTone(toneMatch[1].trim());
        }

        fullText += chunkText;
        onChunk(fullText, fullThinking);
      }
    }
    return { text: fullText, thinking: fullThinking };
  } catch (error) { 
    console.error(error);
    onChunk("Neural link unstable. (API Error: Check formatting or file size)"); 
    return { text: "Error", thinking: "" }; 
  }
};
