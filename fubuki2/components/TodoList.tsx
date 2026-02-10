
import React, { useState } from 'react';
import { Task } from '../types';

interface TodoListProps {
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
  isPoolUnlocked: boolean;
}

const TodoList: React.FC<TodoListProps> = ({ tasks, onTasksChange, isPoolUnlocked }) => {
  const [newTask, setNewTask] = useState('');

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || tasks.length >= 5) return;
    const newTaskObj: Task = {
      id: Date.now().toString(),
      text: newTask,
      completed: false
    };
    onTasksChange([...tasks, newTaskObj]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    onTasksChange(updated);
  };

  const deleteTask = (id: string) => {
    onTasksChange(tasks.filter(t => t.id !== id));
  };

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in duration-700 pb-32">
      <div className="mb-12 border-b border-zinc-900 pb-8 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-romantic text-white tracking-tighter">Daily Protocol</h2>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em] mt-3">The Price of Intimacy</p>
        </div>
        <div className={`px-4 py-2 rounded-full border transition-all ${isPoolUnlocked ? 'bg-rose-900/20 border-rose-500 text-rose-200 animate-pulse' : 'bg-zinc-900 border-zinc-800 text-zinc-600'}`}>
          <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
            {isPoolUnlocked ? (
              <>
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                VOID ACCESS GRANTED
              </>
            ) : "VOID LOCKED"}
          </span>
        </div>
      </div>

      <div className="bg-zinc-900/30 border border-zinc-900 p-8 rounded-[2rem] mb-8">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Mandatory Tasks</h3>
           <span className="text-[9px] font-mono text-zinc-600">{completedCount}/{tasks.length} COMPLETE</span>
        </div>

        {tasks.length < 5 ? (
          <form onSubmit={addTask} className="flex gap-4 mb-8">
            <input 
              type="text" 
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Define a task..."
              className="flex-1 bg-black border border-zinc-800 rounded-xl px-6 py-4 text-sm font-mono focus:border-white outline-none transition-all placeholder-zinc-700 text-zinc-200"
            />
            <button 
              type="submit"
              disabled={!newTask.trim()}
              className="bg-white text-black font-bold text-lg px-6 rounded-xl hover:bg-zinc-200 transition-all disabled:opacity-50"
            >
              +
            </button>
          </form>
        ) : (
          <div className="mb-8 p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
             <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Protocol Defined. Execute.</p>
          </div>
        )}

        <div className="space-y-3">
          {tasks.map(task => (
            <div key={task.id} className={`group flex items-center justify-between p-4 rounded-xl border transition-all ${task.completed ? 'bg-zinc-900/50 border-zinc-800 opacity-60' : 'bg-black border-zinc-800 hover:border-zinc-600'}`}>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => toggleTask(task.id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-white border-white' : 'border-zinc-600 hover:border-white'}`}
                >
                  {task.completed && <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>}
                </button>
                <span className={`font-mono text-sm ${task.completed ? 'line-through text-zinc-600' : 'text-zinc-200'}`}>{task.text}</span>
              </div>
              {!task.completed && (
                <button onClick={() => deleteTask(task.id)} className="text-zinc-700 hover:text-red-900 p-2">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              )}
            </div>
          ))}
          {tasks.length === 0 && (
             <div className="text-center py-10">
               <p className="text-zinc-700 font-mono text-xs uppercase tracking-widest italic">"No tasks? No reward."</p>
             </div>
          )}
        </div>
      </div>
      
      {isPoolUnlocked && (
        <div className="p-6 bg-rose-900/20 border border-rose-500/30 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-bottom-2">
           <div className="w-2 h-2 bg-rose-500 rounded-full shadow-[0_0_10px_rgba(225,29,72,0.8)] animate-pulse"></div>
           <p className="text-[10px] font-mono text-rose-200 uppercase tracking-widest">
             PROTOCOL COMPLETE. THE VOID IS OPEN.
           </p>
        </div>
      )}
    </div>
  );
};

export default TodoList;
