import React, { useState, useEffect } from 'react';
import { subscribeCollection } from '../lib/firebase';
import { 
  Search, 
  MapPin, 
  Users, 
  Calendar
} from 'lucide-react';

interface Deal {
  id: string;
  title: string;
  property: string;
  amount: number;
  agent: string;
  stage: 'offer_sent' | 'under_contract' | 'escrow' | 'closed';
  closeDate: string;
}

const stageLabels = {
  offer_sent: "Offer Sent",
  under_contract: "Under Contract",
  escrow: "In Escrow",
  closed: "Closed (Won)"
};

const stageColors = {
  offer_sent: "bg-blue-500/10 text-blue-400 border-blue-500/25",
  under_contract: "bg-amber-500/10 text-amber-400 border-amber-500/25",
  escrow: "bg-violet-500/10 text-violet-400 border-violet-500/25 glow-violet",
  closed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 glow-emerald"
};

export default function Deals() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [search, setSearch] = useState("");

  // Sync deals ledger in real-time with Firestore
  useEffect(() => {
    return subscribeCollection('deals', setDeals);
  }, []);

  const filtered = deals.filter(d => 
    (d.title || '').toLowerCase().includes(search.toLowerCase()) || 
    (d.property || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.agent || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-slate-200 to-slate-400">
          Deals Tracker
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Monitor closing pipelines, agent distributions, and transactions synced with cloud database.
        </p>
      </div>

      {/* Header controls */}
      <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search deals, properties or agents..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9.5 w-full rounded-xl border border-border/80 bg-slate-900/40 pl-10 pr-4 text-xs focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        <span className="text-xs text-muted-foreground font-bold hidden sm:inline-block px-3 py-2 rounded-xl bg-slate-900/30 border border-border/40">
          {filtered.length} Deals in Pipeline
        </span>
      </div>

      {/* Deals Cards Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {filtered.map(d => (
          <div key={d.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between h-56">
            <div>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Transaction ID: {d.id}</span>
                  <h3 className="font-extrabold text-base tracking-tight">{d.title}</h3>
                </div>
                
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider
                  ${stageColors[d.stage]}
                `}>
                  {stageLabels[d.stage]}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 text-xs text-muted-foreground font-semibold">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                  <span className="truncate">{d.property}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                  <span>Agent: {d.agent}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/40 pt-4 bg-slate-950/10 -mx-5 -mb-5 px-5 py-3 rounded-b-2xl">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>Closing Date: {d.closeDate}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider block">Contract Value</span>
                <span className="font-extrabold text-emerald-400 text-base">${(d.amount || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-xs text-muted-foreground py-12">
            No active deals found in database.
          </div>
        )}
      </div>
    </div>
  );
}
