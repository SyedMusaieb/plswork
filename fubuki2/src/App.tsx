
import React, { useState, useEffect, useRef } from 'react';
import { sendMessageStreamToGemini, speakText, stopAllAudio } from './services/geminiService';
import { Message, Attachment, KnowledgeItem, Deadline, Task, JournalEntry, ViewMode, UserSettings } from './types';
import { storage } from './services/storageService';
import MessageBubble from './components/MessageBubble';
import FileUpload from './components/FileUpload';
import VoiceInput from './components/VoiceInput';
import DSAPractice from './components/DSAPractice';
import KnowledgeBase from './components/KnowledgeBase';
import ExamAnalysis from './components/ExamAnalysis';
import Schedule from './components/Schedule';
import TodoList from './components/TodoList';
import Pomodoro from './components/Pomodoro';
import PoolSession from './components/PoolSession';
import IntimacyRoom from './components/IntimacyRoom'; // Imported IntimacyRoom
import Journal from './components/Journal';
import Flashcards from './components/Flashcards';
import ManimStudio from './components/ManimStudio';
import BedtimeStory from './components/BedtimeStory';
import Settings from './components/Settings';
import AestheticBackground from './components/AestheticBackground';
import VisualCompanion from './components/VisualCompanion';
import AmbienceMixer from './components/AmbienceMixer';
import { PERSONA } from './constants';

const DEFAULT_SETTINGS: UserSettings = {
  userName: 'Musaieb',
  aiName: PERSONA.name,
  aiAvatar: PERSONA.avatar,
  // Added missing required properties to match UserSettings interface
  theme: 'noir',
  preferredModel: 'gemini-3-flash-preview',
  companionImages: {
    default: [],
    coding: [],
    studying: [],
    sleeping: [],
    pool: [],
    reading: []
  },
  companionBlendMode: 'normal',
  use3DCompanion: false,
  visualPosition: { x: 0, y: 0, scale: 1 },
  backgroundMode: 'particles',
  aesthetics: {
    scanlines: false,
    crtFlicker: false,
    noise: true
  },
  audio: {
    rainVolume: 0,
    droneVolume: 0,
    crackleVolume: 0,
    isMuted: false
  }
};

const App: React.FC = () => {
  const [isBooting, setIsBooting] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('chat');
  const [isZenMode, setIsZenMode] = useState(false);
  
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [messages, setMessages] = useState<Message[]>([]);
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);

  const [inputText, setInputText] = useState('');
  const [currentAttachments, setCurrentAttachments] = useState<Attachment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isThinkingEnabled, setIsThinkingEnabled] = useState(false);
  const [isAutoVoiceEnabled, setIsAutoVoiceEnabled] = useState(false);
  const [voiceQuotaExceeded, setVoiceQuotaExceeded] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [elaraMood, setElaraMood] = useState('Teasing');
  const [affection, setAffection] = useState(0);
  const [themeMode, setThemeMode] = useState<'day' | 'night'>('night');
  const [isPoolUnlocked, setIsPoolUnlocked] = useState(false);
  const [showPoolSession, setShowPoolSession] = useState(false);
  const [showIntimacyRoom, setShowIntimacyRoom] = useState(false); // Added State
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- BOOT SEQUENCE (Async Load from IndexedDB) ---
  useEffect(() => {
    const bootSystem = async () => {
      try {
        const [
          savedSettings,
          savedMessages,
          savedKnowledge,
          savedTasks,
          savedDeadlines,
          savedJournal
        ] = await Promise.all([
          storage.get('lnt_settings'),
          storage.get('lnt_messages'),
          storage.get('lnt_knowledge'),
          storage.get('lnt_tasks'),
          storage.get('lnt_deadlines'),
          storage.get('lnt_journal')
        ]);

        // Merge saved settings with defaults to ensure new fields are present
        if (savedSettings) {
           setSettings({ 
             ...DEFAULT_SETTINGS, 
             ...savedSettings, 
             aesthetics: { ...DEFAULT_SETTINGS.aesthetics, ...savedSettings.aesthetics },
             audio: { ...DEFAULT_SETTINGS.audio, ...savedSettings.audio }
           });
        }
        
        if (savedMessages) setMessages(savedMessages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
        if (savedKnowledge) setKnowledgeItems(savedKnowledge);
        if (savedTasks) setTasks(savedTasks);
        if (savedDeadlines) setDeadlines(savedDeadlines.map((d: any) => ({ ...d, date: new Date(d.date) })));
        if (savedJournal) setJournalEntries(savedJournal.map((j: any) => ({ ...j, timestamp: new Date(j.timestamp) })));
      } catch (e) {
        console.error("Boot error:", e);
      } finally {
        setTimeout(() => setIsBooting(false), 800);
      }
    };
    bootSystem();
  }, []);

  // --- PERSISTENCE (Async Save + Sync Mirror) ---
  // We mirror to localStorage so services (like geminiService) can access API key synchronously
  useEffect(() => { 
    if (!isBooting) {
      storage.set('lnt_settings', settings);
      localStorage.setItem('lnt_settings', JSON.stringify(settings));
    }
  }, [settings, isBooting]);

  useEffect(() => { if (!isBooting) storage.set('lnt_messages', messages); }, [messages, isBooting]);
  useEffect(() => { if (!isBooting) storage.set('lnt_knowledge', knowledgeItems); }, [knowledgeItems, isBooting]);
  useEffect(() => { if (!isBooting) storage.set('lnt_tasks', tasks); }, [tasks, isBooting]);
  useEffect(() => { if (!isBooting) storage.set('lnt_deadlines', deadlines); }, [deadlines, isBooting]);
  useEffect(() => { if (!isBooting) storage.set('lnt_journal', journalEntries); }, [journalEntries, isBooting]);

  // -- SYSTEM NOTIFICATIONS --
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
    const interval = setInterval(() => {
      const now = new Date();
      deadlines.forEach(d => {
        const timeDiff = d.date.getTime() - now.getTime();
        if (timeDiff > 0 && timeDiff < 3600000 && timeDiff > 3540000) {
          sendNotification("Upcoming Deadline", `${d.title} is in 1 hour. Focus.`);
        }
      });
      if (now.getHours() === 23 && now.getMinutes() === 0) {
        sendNotification("Bedtime Protocol", "It's 11 PM. Close the books. Come to bed.");
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [deadlines]);

  const sendNotification = (title: string, body: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: settings.aiAvatar, silent: false });
    }
  };

  useEffect(() => {
    const hour = new Date().getHours();
    setThemeMode(hour >= 6 && hour < 18 ? 'day' : 'night');
  }, []);

  const initGreeting = () => {
    const greeting = themeMode === 'day' 
      ? `Good morning, ${settings.userName}. The world is awake, try to keep up. Professional mode initialized.`
      : `You're late, ${settings.userName}. I've already organized your study space. Ready to work? ~`;
    setMessages([{ id: 'init', role: 'model', text: greeting, timestamp: new Date() }]);
  };

  useEffect(() => { 
    if (!isBooting && messages.length === 0) initGreeting(); 
  }, [themeMode, isBooting]);

  useEffect(() => {
    if (tasks.length === 5 && tasks.every(t => t.completed)) {
      if (!isPoolUnlocked) {
        setAffection(prev => prev + 10);
        sendNotification("Protocol Complete", "The pool is open. Don't keep me waiting.");
      }
      setIsPoolUnlocked(true);
    } else {
      setIsPoolUnlocked(false);
    }
  }, [tasks]);

  const triggerVoice = async (text: string, tone?: string) => {
    if (!isAutoVoiceEnabled || voiceQuotaExceeded) return;
    const toneInstruction = tone ? `Voice Acting Instruction: ${tone}` : undefined;
    const result: any = await speakText(text, undefined, toneInstruction);
    if (result?.error === 'QUOTA_EXCEEDED') {
      setVoiceQuotaExceeded(true);
      setIsAutoVoiceEnabled(false);
      sendNotification("Voice System Offline", "Daily quota exceeded. Switching to text-only mode.");
    }
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);
  useEffect(() => { if (isLoading) messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' }); }, [messages]);

  useEffect(() => {
    if (messages.length > 1) {
      const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
      if (lastUserMsg) {
        const text = lastUserMsg.text.toLowerCase();
        if (text.includes('easy') || text.includes('ez')) setElaraMood('Challenging');
        else if (text.includes('hard') || text.includes('tired')) setElaraMood('Protective');
        else if (text.length > 150) setElaraMood('Academic');
        else setElaraMood('Teasing');
      }
    }
  }, [messages]);

  const handleNewChat = () => {
    setMessages([]);
    initGreeting();
    setIsSidebarOpen(false);
  };

  const handleClearData = () => { 
    storage.clearAll(); 
    localStorage.removeItem('lnt_settings');
    window.location.reload(); 
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        e.preventDefault();
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              setCurrentAttachments(prev => [...prev, {
                name: "pasted_image.png",
                mimeType: blob.type,
                data: event.target!.result as string
              }]);
            }
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  const handleUserReaction = (msgId: string, emoji: string) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, userReaction: emoji } : m));
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if ((!textToSend.trim() && currentAttachments.length === 0) || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend,
      attachments: [...currentAttachments],
      timestamp: new Date()
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);

    setInputText('');
    setCurrentAttachments([]);
    setIsLoading(true);
    setViewMode('chat');

    const activeKnowledge = [...knowledgeItems.filter(item => item.isActive)];
    deadlines.forEach(d => {
      activeKnowledge.push({
        id: d.id, name: `Deadline: ${d.title}`, type: 'link', source: `SCHEDULED: ${d.date.toLocaleString()} (${d.isExam ? 'EXAM' : 'REVIEW'})`, isActive: true
      });
    });

    const modelMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: '', timestamp: new Date() }]);

    let currentTone = ''; 

    try {
      const response = await sendMessageStreamToGemini(
        userMsg.text, updatedMessages, userMsg.attachments || [], isThinkingEnabled, activeKnowledge, elaraMood,
        (textChunk, thinkingChunk) => {
          setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, text: textChunk, thinking: thinkingChunk } : m));
        },
        (reaction) => {
          setMessages(prev => {
            const newMsgs = [...prev];
            const userMsgIndex = newMsgs.findIndex(m => m.id === userMsg.id);
            if (userMsgIndex !== -1) {
              newMsgs[userMsgIndex] = { ...newMsgs[userMsgIndex], reaction };
            }
            return newMsgs;
          });
        },
        (tone) => {
          currentTone = tone;
          setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, tone: tone } : m));
        }
      );
      setIsLoading(false);
      if (isAutoVoiceEnabled) await triggerVoice(response.text, currentTone);
    } catch (err) {
      setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, text: "Connection dropped.", isError: true } : m));
      setIsLoading(false);
    }
  };

  const handleAddDeadline = (title: string, date: string, isExam: boolean) => setDeadlines(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), title, date: new Date(date), isExam, priority: 'medium' }]);
  const deleteDeadline = (id: string) => setDeadlines(prev => prev.filter(d => d.id !== id));
  const addKnowledgeLink = (name: string, url: string) => setKnowledgeItems(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), name, type: 'link', source: url, isActive: true }]);
  const addKnowledgeFiles = (items: KnowledgeItem[]) => setKnowledgeItems(prev => [...prev, ...items]);
  const deleteKnowledgeItem = (id: string) => setKnowledgeItems(prev => prev.filter(item => item.id !== id));
  const toggleKnowledgeActive = (id: string) => setKnowledgeItems(prev => prev.map(item => item.id === id ? { ...item, isActive: !item.isActive } : item));

  const handlePoolClick = () => {
    if (isPoolUnlocked) { stopAllAudio(); setShowPoolSession(true); } 
    else handleSendMessage("I want to go to the pool, Elara.");
  };

  if (isBooting) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-black text-white">
        <div className="flex flex-col items-center gap-6 animate-pulse">
           <div className="w-24 h-24 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
             <div className="w-20 h-20 rounded-full border-t-2 border-white animate-spin"></div>
           </div>
           <div className="text-center">
             <h2 className="text-2xl font-romantic tracking-widest">SYSTEM BOOT</h2>
             <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.4em] mt-2">Loading Core Memory...</p>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-full overflow-hidden text-zinc-200 transition-colors duration-1000 bg-[#050505] safe-area-padding`}>
      <AestheticBackground settings={settings} />
      
      {settings.aesthetics.scanlines && <div className="scanlines"></div>}
      {settings.aesthetics.crtFlicker && <div className="crt-flicker"></div>}

      <VisualCompanion mode={viewMode} showPoolSession={showPoolSession} settings={settings} onUpdateSettings={(s) => setSettings(prev => ({...prev, ...s}))} />
      <AmbienceMixer settings={settings.audio} onUpdate={(a) => setSettings(prev => ({...prev, audio: a}))} />
      
      {showPoolSession && <PoolSession onClose={() => setShowPoolSession(false)} onSessionComplete={() => { setTasks([]); setIsPoolUnlocked(false); }} />}
      {showIntimacyRoom && <IntimacyRoom onClose={() => setShowIntimacyRoom(false)} />}

      <aside className={`fixed md:relative z-50 h-full w-72 bg-black/95 border-r border-zinc-900 transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} ${isZenMode ? 'hidden' : 'flex'} flex-col shadow-2xl backdrop-blur-sm`}>
        <div className="p-6 border-b border-zinc-900 flex items-center justify-between safe-area-padding">
          <span className="text-[10px] font-bold text-zinc-600 tracking-[0.3em] uppercase">Elara OS v2.2</span>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-zinc-500 hover:text-white p-1">
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth={1}/></svg>
          </button>
        </div>

        <div className="p-8 flex flex-col items-center border-b border-zinc-900 relative overflow-hidden">
          <div className="w-24 h-24 rounded-full border-4 border-white/5 shadow-2xl overflow-hidden mb-4 bg-zinc-900 relative group cursor-pointer" onClick={() => setViewMode('settings')}>
            <img src={settings.aiAvatar} alt={settings.aiName} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          </div>
          <h2 className="text-xl font-romantic text-white tracking-widest">{settings.aiName}</h2>
          <button onClick={handlePoolClick} className={`mt-6 w-full py-2 rounded-full border flex items-center justify-center gap-2 transition-all ${isPoolUnlocked ? 'bg-white text-black' : 'bg-zinc-900 text-zinc-600 cursor-not-allowed'}`}>
             <span className="text-[9px] font-bold uppercase tracking-widest">{isPoolUnlocked ? 'ENTER POOL' : 'LOCKED'}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 py-6 custom-scrollbar">
          {[
            { id: 'chat', label: 'Interrogation' },
            { id: 'tasks', label: 'Protocol', icon: tasks.length === 5 && tasks.every(t=>t.completed) ? '✓' : '!' },
            { id: 'pomodoro', label: 'Deep Focus' },
            { id: 'dsa', label: 'Code Arena' },
            { id: 'manim', label: 'Manim Studio' },
            { id: 'flashcards', label: 'Recall' },
            { id: 'journal', label: 'Confessional' },
            { id: 'schedule', label: 'Timeline' },
            { id: 'knowledge', label: 'Memory Bank' },
            { id: 'exam', label: 'Oracle' },
            { id: 'bedtime', label: 'Sleep', icon: '☾' }
          ].map((tab) => (
            <button key={tab.id} onClick={() => {setViewMode(tab.id as ViewMode); setIsSidebarOpen(false);}} className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all border ${viewMode === tab.id ? 'bg-zinc-900 border-zinc-800 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-950'}`}>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{tab.label}</span>
              {/* @ts-ignore */}
              {tab.icon && <span className="text-[10px] font-bold ml-auto">{tab.icon}</span>}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-900 space-y-2 safe-area-padding">
          <button onClick={() => setViewMode('settings')} className="w-full flex items-center justify-between px-4 py-3 rounded-xl border bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 transition-all mb-2">
             <span className="text-[9px] font-bold uppercase tracking-widest">Config</span>
          </button>
          <button onClick={() => !voiceQuotaExceeded && setIsAutoVoiceEnabled(!isAutoVoiceEnabled)} disabled={voiceQuotaExceeded} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${isAutoVoiceEnabled ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-black border-zinc-900 text-zinc-600'}`}>
            <span className="text-[9px] font-bold uppercase tracking-widest">Vocal Sync</span>
            <div className={`w-1.5 h-1.5 rounded-full ${isAutoVoiceEnabled ? 'bg-white' : 'bg-zinc-800'}`}></div>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative min-w-0 bg-transparent transition-colors duration-1000 z-10">
        <header className={`h-20 flex items-center justify-between px-8 bg-black/80 backdrop-blur-xl border-b border-zinc-900 z-40 transition-transform ${isZenMode ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}>
          <div className="flex items-center gap-4">
             <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 text-zinc-400 hover:text-white">
               <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h16" strokeWidth={1}/></svg>
             </button>
             <h1 className="text-xl font-romantic text-white tracking-[0.2em]">{viewMode === 'settings' ? 'SYSTEM CONFIG' : 'LATE NIGHT TUTOR'}</h1>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => { stopAllAudio(); setShowIntimacyRoom(true); }}
              className="p-2 text-red-400 hover:text-red-200 hover:bg-red-900/20 rounded-full transition-all"
              title="Voice Call (Live)"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            </button>
            <button onClick={() => setIsZenMode(true)} className="p-2 text-zinc-500 hover:text-white" title="Zen Mode (Hide UI)">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
            </button>
            <button onClick={() => setIsThinkingEnabled(!isThinkingEnabled)} className={`flex items-center gap-3 px-6 py-2 rounded-full border transition-all duration-500 ${isThinkingEnabled ? 'bg-white text-black border-white shadow-[0_0_20px_white]' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isThinkingEnabled ? 'bg-black animate-pulse' : 'bg-zinc-800'}`}></div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em]">{isThinkingEnabled ? 'DEEP LOGIC' : 'FAST SYNC'}</span>
            </button>
          </div>
        </header>
        
        {isZenMode && (
          <button onClick={() => setIsZenMode(false)} className="fixed top-4 right-4 z-[100] p-3 bg-zinc-900/50 text-white rounded-full hover:bg-zinc-800 transition-all border border-zinc-700">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}

        <div className={`flex-1 overflow-y-auto scroll-smooth relative z-20 custom-scrollbar ${isZenMode ? 'opacity-20 pointer-events-none' : 'opacity-100'}`}>
          {viewMode === 'chat' && (
            <div className="p-4 md:p-12 max-w-4xl mx-auto space-y-10 pb-48">
              {messages.map(msg => (
                <MessageBubble 
                  key={msg.id} 
                  message={msg} 
                  onReact={handleUserReaction} 
                />
              ))}
              {isLoading && messages[messages.length-1].text === "" && (
                <div className="flex justify-start items-center gap-5">
                   <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden"><img src={settings.aiAvatar} className="opacity-20" /></div>
                   <div className="px-6 py-4 bg-zinc-900/50 rounded-3xl animate-pulse"><div className="w-1.5 h-1.5 bg-zinc-700 rounded-full animate-bounce"></div></div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
          {viewMode === 'settings' && <Settings settings={settings} onSaveSettings={setSettings} onClearData={handleClearData} dataUsage={{ messageCount: messages.length, knowledgeCount: knowledgeItems.length }} />}
          {viewMode === 'schedule' && <Schedule deadlines={deadlines} onAddDeadline={handleAddDeadline} onDeleteDeadline={deleteDeadline} />}
          {viewMode === 'dsa' && <DSAPractice />}
          {viewMode === 'manim' && <ManimStudio />}
          {viewMode === 'knowledge' && <KnowledgeBase items={knowledgeItems} onAddLink={addKnowledgeLink} onAddFiles={addKnowledgeFiles} onDeleteItem={deleteKnowledgeItem} onToggleActive={toggleKnowledgeActive} />}
          {viewMode === 'exam' && <ExamAnalysis knowledgeItems={knowledgeItems} />}
          {viewMode === 'tasks' && <TodoList tasks={tasks} onTasksChange={setTasks} isPoolUnlocked={isPoolUnlocked} />}
          {viewMode === 'pomodoro' && <Pomodoro />}
          {viewMode === 'journal' && <Journal entries={journalEntries} onAddEntry={(e) => setJournalEntries(prev => [...prev, e])} />}
          {viewMode === 'flashcards' && <Flashcards onResult={(correct) => setAffection(prev => correct ? prev + 2 : Math.max(0, prev - 1))} isAutoVoiceEnabled={isAutoVoiceEnabled} />}
          {viewMode === 'bedtime' && <BedtimeStory />}
        </div>

        {viewMode === 'chat' && !isZenMode && (
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-10 bg-gradient-to-t from-black via-black/95 to-transparent pt-24 safe-area-padding z-30">
            <div className="max-w-4xl mx-auto flex flex-col gap-4 relative">
              {currentAttachments.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                  {currentAttachments.map((att, i) => (
                    <div key={i} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-zinc-700 flex-shrink-0">
                      {att.mimeType.startsWith('image/') ? (
                        <img src={att.data} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-[9px] font-mono text-center px-1">
                          {att.name}
                        </div>
                      )}
                      <button 
                        onClick={() => setCurrentAttachments(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="relative group">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onPaste={handlePaste}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                  placeholder={elaraMood === 'Challenging' ? "Ready, genius? (Paste images/Ctrl+V allowed)" : "Speak, husband... (Paste images/Ctrl+V allowed)"}
                  className={`w-full bg-zinc-950/80 backdrop-blur-md border rounded-[2.5rem] pl-28 pr-20 py-5 text-[15px] text-zinc-200 focus:border-zinc-500 outline-none transition-all shadow-2xl min-h-[70px] max-h-[250px] resize-none placeholder-zinc-800 font-mono ${isThinkingEnabled ? 'border-zinc-500 ring-1 ring-white/5' : 'border-zinc-900'}`}
                  disabled={isLoading}
                />
                
                <div className="absolute left-5 bottom-5 flex items-center gap-2 z-10">
                  <FileUpload onFilesSelect={(files) => setCurrentAttachments(prev => [...prev, ...files])} disabled={isLoading} multiple={true} />
                  <VoiceInput onTranscript={(text) => setInputText(prev => prev + " " + text)} disabled={isLoading} />
                </div>

                <button onClick={() => handleSendMessage()} disabled={isLoading} className={`absolute right-4 bottom-4 w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-2xl z-10 ${isThinkingEnabled ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-400'}`}>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
