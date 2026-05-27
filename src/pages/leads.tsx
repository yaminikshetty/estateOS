import React, { useState, useEffect } from 'react';
import { subscribeCollection } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { 
  Search, 
  Mail, 
  Phone, 
  ChevronRight,
  Flame,
  Snowflake,
  Sun
} from 'lucide-react';

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  budget: number;
  quality: 'hot' | 'warm' | 'cold';
  preferredType: 'residential' | 'commercial';
  notes: string;
}

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState("");

  const { userId } = useAuth();

  // Sync leads dynamically with Firestore in real-time
  useEffect(() => {
    if (!userId) return;
    return subscribeCollection('leads', setLeads, userId);
  }, [userId]);

  const filtered = leads.filter(l => 
    (l.name || '').toLowerCase().includes(search.toLowerCase()) || 
    (l.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (l.notes || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-slate-200 to-slate-400">
          Leads Pipeline
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Scoring, budgeting, and contact pipelines for prospective client acquisitions synced with Firestore database.
        </p>
      </div>

      {/* Header controls */}
      <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search leads, notes or email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9.5 w-full rounded-xl border border-border/80 bg-slate-900/40 pl-10 pr-4 text-xs focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        <span className="text-xs text-muted-foreground font-bold hidden sm:inline-block px-3 py-2 rounded-xl bg-slate-900/30 border border-border/40">
          {filtered.length} Prospective Leads
        </span>
      </div>

      {/* Leads Pipeline List */}
      <div className="space-y-4">
        {filtered.map(l => (
          <div key={l.id} className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0
                ${l.quality === 'hot' ? 'bg-rose-500/10 text-rose-400 glow-rose' : 
                  l.quality === 'warm' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'}
              `}>
                {l.quality === 'hot' ? <Flame className="h-5 w-5" /> : 
                  l.quality === 'warm' ? <Sun className="h-5 w-5" /> : <Snowflake className="h-5 w-5" />}
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-base tracking-tight leading-none">{l.name}</h3>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider
                    ${l.quality === 'hot' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                      l.quality === 'warm' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}
                  `}>
                    {l.quality} lead
                  </span>
                </div>
                <p className="text-xs text-muted-foreground italic leading-relaxed max-w-lg">
                  "{l.notes}"
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground font-semibold pt-1">
                  <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {l.email}</span>
                  <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {l.phone}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 border-border/40 pt-4 lg:pt-0 shrink-0">
              <div className="lg:text-right">
                <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider block">Acquisition Budget</span>
                <p className="font-black text-emerald-400 text-lg leading-none mt-1">
                  ${(l.budget || 0).toLocaleString()}
                </p>
                <span className="text-[10px] text-muted-foreground mt-1 block capitalize font-medium">{l.preferredType} Preferred</span>
              </div>

              <button 
                onClick={() => alert(`Emailing brochure packet to ${l.name} at ${l.email}...`)}
                className="h-10 px-4 rounded-xl text-xs font-bold bg-slate-900 border border-border/80 hover:bg-muted/50 hover:text-foreground transition-all flex items-center gap-2"
              >
                Send Brochure
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-xs text-muted-foreground py-12">
            No leads found in database.
          </div>
        )}
      </div>
    </div>
  );
}
