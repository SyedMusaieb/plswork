
import React, { useState } from 'react';
import { KnowledgeItem } from '../types';
import FileUpload from './FileUpload';

interface KnowledgeBaseProps {
  items: KnowledgeItem[];
  onAddLink: (name: string, url: string) => void;
  onAddFiles: (items: KnowledgeItem[]) => void;
  onDeleteItem: (id: string) => void;
  onToggleActive: (id: string) => void;
}

const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ items, onAddLink, onAddFiles, onDeleteItem, onToggleActive }) => {
  const [newLink, setNewLink] = useState('');
  const [newName, setNewName] = useState('');

  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-700 pb-32">
      <div className="mb-12 border-b border-white/5 pb-8">
        <h2 className="text-4xl font-romantic text-white tracking-tighter">Neural Drive</h2>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3">Active RAG Memory System</p>
      </div>

      <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] mb-12 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Ingest Logic</h3>
          <FileUpload mode="knowledge" onKnowledgeItemsSelect={onAddFiles} />
        </div>
        <p className="text-[10px] text-zinc-500 font-mono mb-6 leading-relaxed">
          Upload PDFs, Images, or Text files. <br/>
          Files marked "Synced" will be injected into Elara's visual context window during chat.
        </p>
        
        <div className="flex flex-col gap-4">
          <input type="text" placeholder="Title (e.g. Secret Plans)" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-sm font-mono focus:border-white/20 outline-none text-white" />
          <div className="flex gap-4">
            <input type="text" placeholder="URL" value={newLink} onChange={(e) => setNewLink(e.target.value)} className="flex-1 bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-sm font-mono focus:border-white/20 outline-none text-white" />
            <button onClick={() => { onAddLink(newName, newLink); setNewName(''); setNewLink(''); }} className="bg-white text-black font-bold text-[10px] uppercase tracking-widest px-10 rounded-2xl hover:bg-zinc-200">Store</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {items.map((item) => (
          <div key={item.id} className={`group border p-5 rounded-2xl flex items-center justify-between transition-all ${item.isActive ? 'bg-white/5 border-white/20' : 'opacity-30 border-transparent'}`}>
            <div className="flex items-center gap-4 min-w-0 flex-1 cursor-pointer" onClick={() => onToggleActive(item.id)}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${item.isActive ? 'border-white text-white' : 'border-white/10 text-zinc-700'}`}>
                {item.type === 'file' ? 'DOC' : 'LINK'}
              </div>
              <div className="truncate">
                <h4 className="text-sm font-bold text-white truncate">{item.name}</h4>
                <p className="text-[9px] text-zinc-500 font-mono mt-0.5 truncate">{item.source}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
               <button onClick={() => onToggleActive(item.id)} className="text-[9px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border border-white/10 hover:border-white/30">{item.isActive ? 'Synced' : 'Off'}</button>
               <button onClick={() => onDeleteItem(item.id)} className="text-zinc-700 hover:text-red-500 transition-all p-2">×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KnowledgeBase;
