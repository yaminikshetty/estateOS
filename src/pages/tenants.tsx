import React, { useState, useEffect } from 'react';
import { subscribeCollection } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { 
  Search, 
  Mail, 
  Phone, 
  Calendar, 
  Building2
} from 'lucide-react';

interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  leasedProperty: string;
  rentAmount: number;
  startDate: string;
  status: 'active' | 'pending' | 'suspended';
}

export default function Tenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [search, setSearch] = useState("");

  const { userId } = useAuth();

  // Sync with Firestore in real-time
  useEffect(() => {
    if (!userId) return;
    return subscribeCollection('tenants', setTenants, userId);
  }, [userId]);

  const filtered = tenants.filter(t => 
    (t.name || '').toLowerCase().includes(search.toLowerCase()) || 
    (t.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (t.leasedProperty || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-slate-200 to-slate-400">
          Tenants Ledger
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Monitor leased accounts, payment schedules, and occupant databases synced with cloud Firestore.
        </p>
      </div>

      {/* Search Header */}
      <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search by name, email or property..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9.5 w-full rounded-xl border border-border/80 bg-slate-900/40 pl-10 pr-4 text-xs focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        <span className="text-xs text-muted-foreground font-bold hidden sm:inline-block px-3 py-2 rounded-xl bg-slate-900/30 border border-border/40">
          {filtered.length} Occupants Listed
        </span>
      </div>

      {/* Tenants Cards Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {filtered.map(t => (
          <div key={t.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between h-56">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-extrabold text-base tracking-tight">{t.name}</h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">ID: {t.id}</p>
                </div>
                
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider
                  ${t.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 
                    t.status === 'pending' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-slate-800 text-muted-foreground border-border'}
                `}>
                  {t.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 text-xs text-muted-foreground font-semibold">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                  <span className="truncate">{t.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                  <span>{t.phone}</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                  <span className="truncate">{t.leasedProperty}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/40 pt-4 bg-slate-950/10 -mx-5 -mb-5 px-5 py-3 rounded-b-2xl">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>Since: {t.startDate}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider block">Monthly Rent</span>
                <span className="font-extrabold text-emerald-400 text-base">${(t.rentAmount || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-xs text-muted-foreground py-12">
            No occupants found in database.
          </div>
        )}
      </div>
    </div>
  );
}
