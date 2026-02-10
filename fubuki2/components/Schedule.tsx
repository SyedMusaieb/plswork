
import React, { useState } from 'react';
import { Deadline } from '../types';

interface ScheduleProps {
  deadlines: Deadline[];
  onAddDeadline: (title: string, date: string, isExam: boolean) => void;
  onDeleteDeadline: (id: string) => void;
}

const Schedule: React.FC<ScheduleProps> = ({ deadlines, onAddDeadline, onDeleteDeadline }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [isExam, setIsExam] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && date) {
      onAddDeadline(title, date, isExam);
      setTitle('');
      setDate('');
    }
  };

  const getUrgency = (targetDate: Date) => {
    const diff = targetDate.getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return 'past';
    if (days <= 2) return 'critical';
    if (days <= 7) return 'near';
    return 'safe';
  };

  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in duration-700 pb-32">
      <div className="mb-12 border-b border-zinc-900 pb-8">
        <h2 className="text-4xl font-romantic text-white tracking-tighter">The Schedule</h2>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3">Clock's ticking, husband...</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-zinc-900/30 border border-zinc-900 p-8 rounded-[2rem] mb-12">
        <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-6">Commit to a Date</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input 
            type="text" 
            placeholder="Event (e.g., OS Final, DSA Lab)" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-black border border-zinc-800 rounded-xl px-6 py-4 text-sm font-mono focus:border-white outline-none transition-all placeholder-zinc-700 text-zinc-200"
          />
          <input 
            type="datetime-local" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-black border border-zinc-800 rounded-xl px-6 py-4 text-sm font-mono focus:border-white outline-none transition-all text-zinc-200"
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input 
              type="checkbox" 
              checked={isExam} 
              onChange={() => setIsExam(!isExam)}
              className="hidden"
            />
            <div className={`w-5 h-5 rounded border transition-all flex items-center justify-center ${isExam ? 'bg-white border-white' : 'border-zinc-800'}`}>
              {isExam && <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 group-hover:text-zinc-300">Mark as Exam</span>
          </label>
          <button 
            type="submit"
            className="bg-white text-black font-bold text-[10px] uppercase tracking-widest px-10 py-4 rounded-xl hover:bg-zinc-200 transition-all"
          >
            Log Entry
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {deadlines.sort((a,b) => a.date.getTime() - b.date.getTime()).map((d) => {
          const urgency = getUrgency(d.date);
          return (
            <div key={d.id} className={`group border p-6 rounded-2xl flex items-center justify-between transition-all ${urgency === 'critical' ? 'bg-zinc-950 border-red-900/40 shadow-[0_0_30px_rgba(255,0,0,0.05)]' : 'bg-zinc-900/20 border-zinc-900'}`}>
              <div className="flex items-center gap-6">
                <div className={`w-2 h-2 rounded-full ${urgency === 'critical' ? 'bg-red-500 animate-pulse' : urgency === 'near' ? 'bg-white' : 'bg-zinc-800'}`}></div>
                <div>
                  <h4 className={`text-lg font-romantic ${urgency === 'critical' ? 'text-red-200' : 'text-zinc-200'}`}>{d.title}</h4>
                  <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mt-1">
                    {d.date.toLocaleString()} • {d.isExam ? 'Exam' : 'Review'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => onDeleteDeadline(d.id)}
                className="text-zinc-800 hover:text-red-900 transition-all p-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth={1.5}/></svg>
              </button>
            </div>
          );
        })}
        {deadlines.length === 0 && (
          <div className="py-20 text-center border border-dashed border-zinc-900 rounded-[2rem]">
            <p className="text-zinc-700 font-mono text-[10px] uppercase tracking-widest italic">Nothing scheduled. Are you being lazy, Musaieb? ~</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Schedule;
