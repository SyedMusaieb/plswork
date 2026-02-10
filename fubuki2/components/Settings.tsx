
import React, { useState, useRef } from 'react';
import { UserSettings, ThemeColor } from '../types';
import { bundleData, restoreData } from '../services/syncService';

interface SettingsProps {
  settings: UserSettings;
  onSaveSettings: (newSettings: UserSettings) => void;
  onClearData: () => void;
  dataUsage: {
    messageCount: number;
    knowledgeCount: number;
  };
}

const Settings: React.FC<SettingsProps> = ({ settings, onSaveSettings, onClearData, dataUsage }) => {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const [savePing, setSavePing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'exporting' | 'importing' | 'success' | 'error'>('idle');
  const [visualTab, setVisualTab] = useState<'idle' | 'coding' | 'studying' | 'sleeping'>('idle');
  
  // Manual API Key State
  const [manualKey, setManualKey] = useState(localStorage.getItem('user_provided_api_key') || '');
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const driveInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    if (manualKey) {
        localStorage.setItem('user_provided_api_key', manualKey);
    } else {
        localStorage.removeItem('user_provided_api_key');
    }
    
    onSaveSettings(localSettings);
    setSavePing(true);
    setTimeout(() => {
        setSavePing(false);
        if (manualKey) window.location.reload(); // Reload to apply key
    }, 1500);
  };

  const loadFubukiPreset = () => {
    setLocalSettings(prev => ({
        ...prev,
        use3DCompanion: true,
        companionBlendMode: 'screen',
        companionImages: {
            ...prev.companionImages,
            default: ['https://media1.tenor.com/m/t1Pdcg2t7T4AAAAC/shirakami-fubuki-hololive.gif'],
            coding: ['https://media1.tenor.com/m/7ydr333zC78AAAAC/shirakami-fubuki-fubuki.gif'],
            studying: ['https://media1.tenor.com/m/052ebd3a9d4a4603/fubuki-shirakami.gif'],
            sleeping: ['https://media1.tenor.com/m/5y7t6aM9WCAAAAAC/fubuki-sleep.gif']
        }
    }));
    alert("Fubuki Model Loaded: Click 'Save Config' to apply.");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'aiAvatar' | 'customBackgroundUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLocalSettings(prev => ({
          ...prev,
          [field]: result,
          ...(field === 'customBackgroundUrl' ? { backgroundMode: 'custom' } : {})
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addCompanionUrl = (category: 'default' | 'coding' | 'studying' | 'sleeping', url: string) => {
    if (!url.trim()) return;
    const currentList = localSettings.companionImages?.[category] || [];
    setLocalSettings(prev => ({
      ...prev,
      companionImages: {
        ...prev.companionImages,
        [category]: [...currentList, url]
      }
    }));
  };

  const removeCompanionUrl = (category: 'default' | 'coding' | 'studying' | 'sleeping', index: number) => {
    const currentList = localSettings.companionImages?.[category] || [];
    setLocalSettings(prev => ({
      ...prev,
      companionImages: {
        ...prev.companionImages,
        [category]: currentList.filter((_, i) => i !== index)
      }
    }));
  };

  const handleExportDrive = async () => {
    setSyncStatus('exporting');
    try {
      const data = await bundleData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `neural_link_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (e) {
      console.error(e);
      setSyncStatus('error');
    }
  };

  const handleImportDrive = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSyncStatus('importing');
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = event.target?.result as string;
        const success = await restoreData(json);
        if (success) {
          setSyncStatus('success');
          alert("Neural Memory Restored. System Rebooting...");
          window.location.reload();
        } else {
          setSyncStatus('error');
        }
      } catch (e) {
        setSyncStatus('error');
      }
    };
    reader.readAsText(file);
  };

  const getActiveList = () => {
      if (visualTab === 'idle') return { list: localSettings.companionImages.default, key: 'default' as const };
      if (visualTab === 'coding') return { list: localSettings.companionImages.coding, key: 'coding' as const };
      if (visualTab === 'studying') return { list: localSettings.companionImages.studying, key: 'studying' as const };
      return { list: localSettings.companionImages.sleeping, key: 'sleeping' as const };
  };

  const { list, key } = getActiveList();

  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32">
      <div className="mb-12 border-b border-zinc-900 pb-8 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-romantic text-white tracking-tighter">System Config</h2>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3">Identity, Cloud & Visuals</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* --- MANUAL API KEY OVERRIDE --- */}
        <div className="bg-red-900/10 border border-red-900/30 p-8 rounded-[2rem] md:col-span-2 shadow-xl">
           <h3 className="text-[10px] font-bold text-red-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
             Manual API Key Override
           </h3>
           <p className="text-[10px] text-zinc-500 font-mono mb-4">
             If you see "API Key Missing" errors, paste your Gemini API Key here directly. This overrides Vercel settings.
           </p>
           <input 
             type="password" 
             value={manualKey}
             onChange={(e) => setManualKey(e.target.value)}
             placeholder="Paste Gemini API Key here (starts with AIza...)"
             className="w-full bg-black border border-red-900/30 rounded-xl px-4 py-3 text-sm font-mono text-white focus:border-red-500 outline-none placeholder-zinc-700"
           />
        </div>
        
        {/* VISUAL COMPANION CONFIG */}
        <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-[2rem] md:col-span-2 shadow-xl">
           <div className="flex justify-between items-center mb-6">
               <h3 className="text-[10px] font-bold text-cyan-400 uppercase tracking-[0.2em]">Holographic Companion</h3>
               <button 
                 onClick={loadFubukiPreset} 
                 className="px-3 py-1 bg-cyan-900/30 text-cyan-300 border border-cyan-500/50 rounded-full text-[9px] font-bold uppercase hover:bg-cyan-500 hover:text-black transition-all"
               >
                 Load Fubuki Preset
               </button>
           </div>
           
           <div className="flex gap-2 mb-6 overflow-x-auto pb-2 custom-scrollbar">
             {['idle', 'coding', 'studying', 'sleeping'].map((t) => (
                <button 
                  key={t}
                  onClick={() => setVisualTab(t as any)}
                  className={`px-4 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest border transition-all ${visualTab === t ? 'bg-cyan-900/20 border-cyan-500 text-cyan-300' : 'bg-black border-zinc-800 text-zinc-500 hover:text-white'}`}
                >
                  {t}
                </button>
             ))}
           </div>

           <div className="space-y-4">
              <div className="flex gap-2">
                 <input 
                   id="urlInput"
                   type="text" 
                   placeholder={`Paste Image/GIF/WebM URL for ${visualTab.toUpperCase()} mode...`}
                   className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-zinc-200 focus:border-cyan-500 outline-none"
                   onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                         const val = (e.target as HTMLInputElement).value;
                         addCompanionUrl(key, val);
                         (e.target as HTMLInputElement).value = '';
                      }
                   }}
                 />
                 <button 
                   onClick={() => {
                      const input = document.getElementById('urlInput') as HTMLInputElement;
                      addCompanionUrl(key, input.value);
                      input.value = '';
                   }}
                   className="bg-cyan-600 hover:bg-cyan-500 text-black font-bold px-6 rounded-xl text-xs uppercase"
                 >
                   Add
                 </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {list.length === 0 && (
                    <div className="col-span-4 text-center py-8 border border-dashed border-zinc-800 rounded-xl">
                       <p className="text-[10px] text-zinc-600 font-mono uppercase">No visuals set for this mode.</p>
                       <p className="text-[9px] text-zinc-700 mt-1">She will use the 'Idle' visual as fallback.</p>
                    </div>
                 )}
                 {list.map((url, i) => (
                    <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border border-zinc-800 bg-black">
                       {url.endsWith('.mp4') || url.endsWith('.webm') ? (
                          <video src={url} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" autoPlay muted loop />
                       ) : (
                          <img src={url} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" />
                       )}
                       <button 
                         onClick={() => removeCompanionUrl(key, i)}
                         className="absolute top-2 right-2 w-6 h-6 bg-red-500/80 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                       >
                         ×
                       </button>
                    </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Identity & Visuals */}
        <div className="bg-zinc-900/30 border border-zinc-900 p-8 rounded-[2rem] md:col-span-2">
          <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-6">Persona & Profile</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-zinc-600 uppercase mb-2">Your Name</label>
                <input type="text" value={localSettings.userName} onChange={(e) => setLocalSettings({...localSettings, userName: e.target.value})} className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-zinc-200 focus:border-white outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-600 uppercase mb-2">Her Name</label>
                <input type="text" value={localSettings.aiName} onChange={(e) => setLocalSettings({...localSettings, aiName: e.target.value})} className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-zinc-200 focus:border-white outline-none" />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div 
                onClick={() => avatarInputRef.current?.click()}
                className="w-24 h-24 rounded-full border-2 border-dashed border-zinc-700 hover:border-white cursor-pointer overflow-hidden mb-2 relative group"
              >
                {localSettings.aiAvatar ? (
                  <img src={localSettings.aiAvatar} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-zinc-700 text-xs">Upload</div>
                )}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[9px] text-white uppercase font-bold">Change</span>
                </div>
              </div>
              <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'aiAvatar')} />
              <span className="text-[9px] font-mono text-zinc-600 uppercase">Profile Picture</span>
            </div>
          </div>
        </div>

        {/* Background Settings */}
        <div className="bg-zinc-900/30 border border-zinc-900 p-8 rounded-[2rem] md:col-span-2">
          <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-6">Environment</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-mono text-zinc-600 uppercase mb-2">Background Mode</label>
              <div className="flex gap-2">
                 {['particles', 'stars', 'matrix', 'custom'].map(m => (
                   <button 
                     key={m}
                     onClick={() => setLocalSettings({...localSettings, backgroundMode: m as any})}
                     className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest rounded-lg border transition-all ${localSettings.backgroundMode === m ? 'bg-white text-black border-white' : 'bg-black text-zinc-500 border-zinc-800'}`}
                   >
                     {m}
                   </button>
                 ))}
              </div>
            </div>

            <div className="animate-in fade-in space-y-4">
                <div className={`${localSettings.backgroundMode !== 'custom' ? 'opacity-50 pointer-events-none grayscale' : ''} transition-all`}>
                   <label className="block text-[10px] font-mono text-zinc-600 uppercase mb-2">Custom Wallpaper (Image/GIF/MP4)</label>
                   <div className="flex gap-2">
                     <button 
                       onClick={() => bgInputRef.current?.click()}
                       className="flex-1 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-zinc-400 hover:text-white hover:border-zinc-600 transition-all flex items-center justify-center gap-2"
                     >
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                       {localSettings.customBackgroundUrl ? 'Change File' : 'Upload File'}
                     </button>
                     <input type="file" ref={bgInputRef} className="hidden" accept="image/*,video/mp4,video/webm" onChange={(e) => handleFileUpload(e, 'customBackgroundUrl')} />
                   </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="block text-[10px] font-mono text-zinc-600 uppercase">Blur Intensity</label>
                    <span className="text-[10px] font-mono text-zinc-400">{localSettings.backgroundBlur || 0}px</span>
                  </div>
                  <input 
                    type="range" min="0" max="20" step="1"
                    value={localSettings.backgroundBlur || 0} 
                    onChange={(e) => setLocalSettings({...localSettings, backgroundBlur: parseInt(e.target.value)})} 
                    className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>
            </div>
          </div>
        </div>

        {/* NEURAL CLOUD (Google Drive Sync) */}
        <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-[2rem] shadow-xl md:col-span-2">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-bold text-cyan-400 uppercase tracking-[0.2em]">Neural Cloud (Google Drive)</h3>
              <span className="text-[9px] font-mono text-zinc-600">Sync Status: {syncStatus.toUpperCase()}</span>
           </div>
           
           <p className="text-[10px] text-zinc-500 font-mono mb-6 leading-relaxed">
             Backup your entire Neural Link (Messages, Knowledge Base, Tasks) to a file compatible with Google Drive upload.
           </p>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <button 
               onClick={handleExportDrive}
               className="p-4 rounded-xl border border-zinc-800 hover:border-cyan-500/50 bg-black hover:bg-cyan-900/10 transition-all flex flex-col items-center gap-2 group"
             >
               <svg className="w-6 h-6 text-zinc-500 group-hover:text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Download Backup</span>
             </button>

             <button 
               onClick={() => driveInputRef.current?.click()}
               className="p-4 rounded-xl border border-zinc-800 hover:border-green-500/50 bg-black hover:bg-green-900/10 transition-all flex flex-col items-center gap-2 group"
             >
               <svg className="w-6 h-6 text-zinc-500 group-hover:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
               <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Restore Backup</span>
               <input type="file" ref={driveInputRef} onChange={handleImportDrive} className="hidden" accept=".json" />
             </button>
           </div>
        </div>

        {/* Model Selection */}
        <div className="bg-zinc-900/30 border border-zinc-800 p-8 rounded-[2rem] shadow-xl md:col-span-2">
           <h3 className="text-[10px] font-bold text-rose-400 uppercase tracking-[0.2em] mb-6">Brain Selection</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <button 
               onClick={() => setLocalSettings({...localSettings, preferredModel: 'gemini-3-flash-preview'})}
               className={`p-4 rounded-xl border transition-all flex flex-col items-start gap-1 ${localSettings.preferredModel === 'gemini-3-flash-preview' ? 'border-white bg-white/5' : 'border-zinc-800'}`}
             >
               <span className="text-xs font-bold text-white uppercase tracking-widest">Gemini 3 Flash</span>
               <span className="text-[9px] text-zinc-500">Fast, efficient, conversational.</span>
             </button>
             <button 
               onClick={() => setLocalSettings({...localSettings, preferredModel: 'gemini-3-pro-preview'})}
               className={`p-4 rounded-xl border transition-all flex flex-col items-start gap-1 ${localSettings.preferredModel === 'gemini-3-pro-preview' ? 'border-white bg-white/5' : 'border-zinc-800'}`}
             >
               <span className="text-xs font-bold text-white uppercase tracking-widest">Gemini 3 Pro</span>
               <span className="text-[9px] text-zinc-500">Max reasoning, complex coding, deepest logic.</span>
             </button>
           </div>
        </div>

        <div className="md:col-span-2 flex justify-end gap-4">
             <button onClick={onClearData} className="py-4 px-6 text-red-500 font-bold text-[10px] uppercase tracking-widest hover:text-red-400 transition-all">
               Factory Reset
             </button>
             <button onClick={handleSave} className="py-4 px-12 bg-white text-black font-bold text-[10px] uppercase tracking-widest rounded-xl hover:bg-zinc-200 transition-all shadow-xl">
              {savePing ? 'Saved!' : 'Save Config'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
