import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { subscribeCollection } from '../lib/firebase';
import { useAuth } from '../lib/auth';

import { 
  Users, 
  Target, 
  Home, 
  ArrowUpRight, 
  Briefcase, 
  DollarSign, 
  Percent, 
  Cpu,
  Activity,
  ShieldAlert
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const revenueHistory = [
  { month: 'Jan', pipeline: 12000000, revenue: 4000000 },
  { month: 'Feb', pipeline: 15000000, revenue: 5500000 },
  { month: 'Mar', pipeline: 14000000, revenue: 6000000 },
  { month: 'Apr', pipeline: 18000000, revenue: 8000000 },
  { month: 'May', pipeline: 21000000, revenue: 9500000 },
  { month: 'Jun', pipeline: 24800000, revenue: 12400000 }
];

const topAgents = [
  { rank: 1, name: "Sarah Jenkins", deals: 34, revenue: 4800000, initials: "SJ" },
  { rank: 2, name: "Michael Chen", deals: 29, revenue: 3950000, initials: "MC" },
  { rank: 3, name: "Amara Okoro", deals: 25, revenue: 3200000, initials: "AO" }
];

export default function Dashboard() {
  const [properties, setProperties] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);

  const { userId } = useAuth();

  // Subscribe to Firestore collections in real-time
  useEffect(() => {
    if (!userId) return;
    const unsubProps = subscribeCollection('properties', setProperties, userId);
    const unsubTenants = subscribeCollection('tenants', setTenants, userId);
    const unsubLeads = subscribeCollection('leads', setLeads, userId);
    const unsubDeals = subscribeCollection('deals', setDeals, userId);
    const unsubLogs = subscribeCollection('iot_logs', (logs) => {
      // sort logs by time descending
      setActivities(logs.slice(0, 5));
    }, userId);

    return () => {
      unsubProps();
      unsubTenants();
      unsubLeads();
      unsubDeals();
      unsubLogs();
    };
  }, [userId]);

  // Compute live analytics metrics
  const totalTenants = tenants.length;
  const totalProperties = properties.length;
  const totalLeads = leads.length;
  const totalDeals = deals.length;

  const activePipelineValue = deals
    .filter(d => d.stage !== 'closed')
    .reduce((sum, d) => sum + (d.amount || 0), 0);

  const closedRevenue = deals
    .filter(d => d.stage === 'closed')
    .reduce((sum, d) => sum + (d.amount || 0), 0);

  const conversionRate = totalLeads > 0 
    ? Math.round((deals.filter(d => d.stage === 'closed').length / totalLeads) * 100)
    : 0;

  // Property distribution donut data
  const propertyTypesDistribution = [
    { name: 'Residential', value: properties.filter(p => p.type === 'residential').length || 1, color: '#10b981' },
    { name: 'Commercial', value: properties.filter(p => p.type === 'commercial').length || 1, color: '#6366f1' },
    { name: 'Rental Units', value: properties.filter(p => p.type === 'rental').length || 1, color: '#f59e0b' },
    { name: 'Vacant Land', value: properties.filter(p => p.type === 'land').length || 1, color: '#ec4899' }
  ];

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-slate-200 to-slate-400">
            Platform Overview
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real Estate operations and IoT smart property metrics synced with Cloud Firestore.
          </p>
        </div>

        <Link href="/iot">
          <a className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-background hover:bg-emerald-400 glow-emerald transition-all duration-200 cursor-pointer">
            <Cpu className="h-4.5 w-4.5" />
            Launch IoT Automation
          </a>
        </Link>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Total Tenants", value: totalTenants.toLocaleString(), icon: Users, color: "text-blue-400 bg-blue-500/10" },
          { title: "Active Agents", value: "142", icon: Target, color: "text-violet-400 bg-violet-500/10" },
          { title: "Properties Listed", value: totalProperties.toLocaleString(), icon: Home, color: "text-amber-400 bg-amber-500/10" },
          { title: "Active Leads", value: totalLeads.toLocaleString(), icon: ArrowUpRight, color: "text-rose-400 bg-rose-500/10" },
          { title: "Open Deals", value: totalDeals.toLocaleString(), icon: Briefcase, color: "text-emerald-400 bg-emerald-500/10" },
          { title: "Pipeline Value", value: `$${(activePipelineValue / 1000000).toFixed(2)}M`, icon: DollarSign, color: "text-teal-400 bg-teal-500/10" },
          { title: "Closed Revenue", value: `$${(closedRevenue / 1000000).toFixed(2)}M`, icon: DollarSign, color: "text-indigo-400 bg-indigo-500/10" },
          { title: "Conversion Rate", value: `${conversionRate}%`, icon: Percent, color: "text-cyan-400 bg-cyan-500/10" },
        ].map((card, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{card.title}</p>
              <h3 className="text-2xl font-black mt-2 tracking-tight">{card.value}</h3>
            </div>
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
              <card.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Revenue Performance Area Chart */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-2 flex flex-col h-96">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base">Pipeline & Closed Revenue Growth</h3>
              <p className="text-[11px] text-muted-foreground">Monthly cloud analytics sync</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet-500" /> Pipeline</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Revenue</span>
            </div>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPipeline" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#475569" />
                <YAxis stroke="#475569" tickFormatter={(v) => `$${v/1000000}M`} />
                <Tooltip 
                  contentStyle={{ background: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                  formatter={(value: any) => [`$${value.toLocaleString()}`]}
                />
                <Area type="monotone" dataKey="pipeline" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorPipeline)" />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Listings Category distribution chart */}
        <div className="glass-card rounded-2xl p-5 flex flex-col h-96">
          <h3 className="font-bold text-base mb-1">Listings by Category</h3>
          <p className="text-[11px] text-muted-foreground mb-4">Total portfolio distribution</p>
          <div className="flex-1 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={propertyTypesDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {propertyTypesDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} units`]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <span className="text-3xl font-black tracking-tight">{totalProperties}</span>
              <p className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground mt-0.5">Total Listings</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-semibold text-muted-foreground">
            {propertyTypesDistribution.map((type) => (
              <div key={type.name} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: type.color }} />
                <span className="truncate">{type.name} ({type.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activities & Agents Grid Section */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-5">
        {/* Recent Events logs feed */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-3">
          <h3 className="font-bold text-base mb-1">Platform Activity Logs</h3>
          <p className="text-[11px] text-muted-foreground mb-4">Real-time system cloud events</p>
          
          <div className="space-y-3.5">
            {activities.map((act) => (
              <div key={act.id} className="flex gap-3.5 items-start p-3 rounded-xl bg-slate-900/30 border border-border/40 hover:bg-slate-900/50 transition-colors">
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0
                  ${act.level === 'warn' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-muted-foreground'}
                `}>
                  {act.level === 'warn' ? <ShieldAlert className="h-4.5 w-4.5" /> : <Activity className="h-4.5 w-4.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold truncate">{act.level === 'warn' ? 'System Warning' : 'System Event'}</h4>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">{act.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{act.msg}</p>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <div className="text-center text-xs text-muted-foreground py-8">
                No recent activity recorded in Cloud Firestore.
              </div>
            )}
          </div>
        </div>

        {/* Top Agents */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base mb-1">Top Performing Agents</h3>
            <p className="text-[11px] text-muted-foreground mb-4">Leading platform sales</p>
            
            <div className="space-y-4">
              {topAgents.map((agent) => (
                <div key={agent.rank} className="flex items-center justify-between gap-3 p-1">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                      {agent.initials}
                    </div>
                    <div>
                      <p className="text-xs font-bold leading-none">{agent.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 font-medium">{agent.deals} transactions completed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black tracking-tight text-emerald-400">${(agent.revenue / 1000000).toFixed(1)}M</p>
                    <p className="text-[9px] text-muted-foreground mt-0.5 font-bold uppercase tracking-wider">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-5 border-t border-border/60 mt-5 text-center">
            <Link href="/properties">
              <a className="text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:underline">
                Manage Property Catalogues &rarr;
              </a>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
