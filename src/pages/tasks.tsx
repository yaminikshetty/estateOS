import React, { useState, useEffect } from 'react';
import { subscribeCollection, addRecord, updateRecord, deleteRecord } from '../lib/firebase';
import { 
  Search, 
  Plus, 
  Clock, 
  Trash2,
  ListTodo,
  CheckCircle2
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  category: 'maintenance' | 'acquisitions' | 'operations' | 'iot';
  dueDate: string;
  completed: boolean;
}

const categoryLabels = {
  maintenance: "Property Maintenance",
  acquisitions: "Leasing Acquisitions",
  operations: "Office Operations",
  iot: "Smart Home IoT"
};

const categoryColors = {
  maintenance: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  acquisitions: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  operations: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  iot: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 glow-emerald"
};

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  
  // New Task form state
  const [showInput, setShowInput] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<'maintenance' | 'acquisitions' | 'operations' | 'iot'>("iot");
  const [newDueDate, setNewDueDate] = useState("2026-06-01");

  // Sync tasks in real-time with Firestore
  useEffect(() => {
    return subscribeCollection('tasks', setTasks);
  }, []);

  const handleToggleComplete = async (id: string, currentStatus: boolean) => {
    await updateRecord('tasks', id, { completed: !currentStatus });
  };

  const handleDelete = async (id: string) => {
    await deleteRecord('tasks', id);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    await addRecord('tasks', {
      title: newTitle,
      category: newCategory,
      dueDate: newDueDate,
      completed: false
    });

    setNewTitle("");
    setShowInput(false);
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filtered = tasks.filter(t => {
    const matchesSearch = (t.title || '').toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-slate-200 to-slate-400">
            Operational Tasks
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Checklist for brokerage operations, property cleanups, and smart node checkups synced with Firestore.
          </p>
        </div>

        <button 
          onClick={() => setShowInput(!showInput)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-background hover:bg-emerald-400 glow-emerald transition-all duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Task
        </button>
      </div>

      {/* Progress Card */}
      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <ListTodo className="h-5 w-5 animate-pulse-slow" />
          </div>
          <div>
            <h3 className="font-extrabold text-base leading-none">Operations Progress Meter</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {completedCount} of {totalCount} scheduled checklists cleared
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full sm:w-60 space-y-2 shrink-0">
          <div className="flex justify-between text-xs font-bold">
            <span>Overall Completion</span>
            <span className="text-emerald-400">{progressPercent}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 border border-border/40 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 glow-emerald transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Add Task input container */}
      {showInput && (
        <form onSubmit={handleCreateTask} className="glass-card rounded-2xl p-5 grid gap-4 grid-cols-1 md:grid-cols-3 animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-1 md:col-span-3">
            <label className="text-[10px] uppercase font-bold text-muted-foreground">Task Title</label>
            <input 
              type="text" 
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Inspect fire alarm sensor nodes..."
              className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-muted-foreground">Category</label>
            <select 
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as any)}
              className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
            >
              <option value="iot">Smart Home IoT</option>
              <option value="acquisitions">Leasing Acquisitions</option>
              <option value="maintenance">Property Maintenance</option>
              <option value="operations">Office Operations</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-muted-foreground">Due Date</label>
            <input 
              type="date" 
              required
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-end justify-end gap-2 md:col-span-1">
            <button 
              type="button" 
              onClick={() => setShowInput(false)}
              className="h-9.5 px-4 rounded-xl text-xs font-bold text-muted-foreground hover:bg-muted/40"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="h-9.5 px-5 rounded-xl text-xs font-bold bg-emerald-500 text-background hover:bg-emerald-400 glow-emerald"
            >
              Create
            </button>
          </div>
        </form>
      )}

      {/* Task Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search checklists..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9.5 w-full rounded-xl border border-border/80 bg-slate-900/40 pl-10 pr-4 text-xs focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        <select 
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="h-9.5 px-3 rounded-xl border border-border/80 bg-slate-900/40 text-xs font-semibold focus:outline-none w-full sm:w-auto"
        >
          <option value="all" className="bg-slate-950">All Categories</option>
          <option value="iot" className="bg-slate-950">Smart Home IoT</option>
          <option value="acquisitions" className="bg-slate-950">Leasing Acquisitions</option>
          <option value="maintenance" className="bg-slate-950">Property Maintenance</option>
          <option value="operations" className="bg-slate-950">Office Operations</option>
        </select>
      </div>

      {/* Tasks list display */}
      <div className="space-y-3.5">
        {filtered.map(t => (
          <div 
            key={t.id} 
            className={`glass-card rounded-2xl p-4 flex items-center justify-between gap-4 transition-all duration-300
              ${t.completed ? 'opacity-65 border-emerald-500/10' : ''}
            `}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <button 
                onClick={() => handleToggleComplete(t.id, t.completed)}
                className={`h-5.5 w-5.5 rounded-lg border flex items-center justify-center shrink-0 transition-colors
                  ${t.completed 
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 glow-emerald' 
                    : 'border-border hover:border-emerald-500/50 bg-slate-900/40 text-transparent'
                  }
                `}
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
              </button>

              <span className={`text-xs font-bold tracking-wide truncate ${t.completed ? 'line-through text-muted-foreground' : ''}`}>
                {t.title}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider hidden sm:inline-block
                ${categoryColors[t.category]}
              `}>
                {categoryLabels[t.category]}
              </span>

              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-semibold bg-slate-950/20 px-2 py-1 rounded-lg border border-border/40">
                <Clock className="h-3 w-3" />
                <span>By {t.dueDate}</span>
              </div>

              <button 
                onClick={() => handleDelete(t.id)}
                className="h-8 w-8 rounded-lg border border-border/80 hover:border-rose-500/30 hover:bg-rose-500/10 text-muted-foreground hover:text-rose-400 transition-all flex items-center justify-center"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-xs text-muted-foreground py-12">
            No active operational checklists found in database.
          </div>
        )}
      </div>
    </div>
  );
}
