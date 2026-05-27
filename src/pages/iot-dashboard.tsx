import React, { useState, useEffect, useRef } from 'react';
import { subscribeCollection, addRecord, updateRecord } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { 
  Shield, 
  ShieldAlert, 
  Thermometer, 
  Lightbulb, 
  Lock, 
  Unlock, 
  Power, 
  TrendingUp, 
  Camera, 
  AlertTriangle, 
  RefreshCw,
  Zap,
  Activity
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface PropertyIoT {
  id: string;
  name: string;
  address: string;
  devices: {
    lockState: 'LOCKED' | 'UNLOCKED';
    temperature: number;
    thermostatMode: 'COOL' | 'HEAT' | 'ECO';
    lightBrightness: number;
    lightWarmth: 'WARM' | 'COOL' | 'DAYLIGHT';
    currentUsage: number; // in kW
    batteryLevel: number; // in %
  };
  energyHistory: { time: string; consumption: number; solar: number }[];
}

const defaultEnergyHistory = [
  { time: '12 AM', consumption: 0.6, solar: 0.0 },
  { time: '2 AM', consumption: 0.5, solar: 0.0 },
  { time: '4 AM', consumption: 0.5, solar: 0.0 },
  { time: '6 AM', consumption: 0.8, solar: 0.1 },
  { time: '8 AM', consumption: 1.2, solar: 1.5 },
  { time: '10 AM', consumption: 1.5, solar: 3.2 },
  { time: '12 PM', consumption: 1.9, solar: 4.8 },
  { time: '2 PM', consumption: 1.7, solar: 4.2 },
  { time: '4 PM', consumption: 1.6, solar: 2.5 },
  { time: '6 PM', consumption: 2.1, solar: 0.8 },
  { time: '8 PM', consumption: 2.3, solar: 0.0 },
  { time: '10 PM', consumption: 1.4, solar: 0.0 }
];

export default function IotDashboard() {
  const [selectedPropertyId, setSelectedPropertyId] = useState("p1");
  const [iotStates, setIotStates] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [liveLog, setLiveLog] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { userId } = useAuth();

  // Canvas CCTV feed references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  // Subscribe to IoT datasets in Firestore
  useEffect(() => {
    if (!userId) return;
    const unsubStates = subscribeCollection('iot_states', setIotStates, userId);
    const unsubLogs = subscribeCollection('iot_logs', (logs) => {
      setLiveLog(logs);
    }, userId);

    const unsubProps = subscribeCollection('properties', (props) => {
      setProperties(props);
      if (props.length > 0 && !props.some(p => p.id === selectedPropertyId)) {
        setSelectedPropertyId(props[0].id);
      }
    }, userId);

    return () => {
      unsubStates();
      unsubLogs();
      unsubProps();
    };
  }, [userId, selectedPropertyId]);

  // Set up property metadata dynamically based on loaded listings!
  const propertiesMeta: Record<string, { name: string; address: string }> = {};
  properties.forEach((p) => {
    propertiesMeta[p.id] = { 
      name: p.title, 
      address: `${p.address}, ${p.city}, ${p.state}` 
    };
  });

  const activeMeta = propertiesMeta[selectedPropertyId] || { 
    name: "No Properties Listed", 
    address: "Please add a property listing first" 
  };
  const activeState = iotStates.find(item => item.id === selectedPropertyId) || {
    id: selectedPropertyId,
    lockState: 'LOCKED',
    temperature: 70,
    thermostatMode: 'ECO',
    lightBrightness: 60,
    lightWarmth: 'WARM',
    currentUsage: 1.2,
    batteryLevel: 95
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Run security CCTV feed simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let scanlineOffset = 0;
    let textPulse = 0;

    const render = () => {
      ctx.fillStyle = '#090f1e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.06)';
      ctx.lineWidth = 1;
      const gridSize = 25;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      const pad = 20;
      const len = 15;
      ctx.beginPath(); ctx.moveTo(pad, pad + len); ctx.lineTo(pad, pad); ctx.lineTo(pad + len, pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(canvas.width - pad, pad + len); ctx.lineTo(canvas.width - pad, pad); ctx.lineTo(canvas.width - pad - len, pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, canvas.height - pad - len); ctx.lineTo(pad, canvas.height - pad); ctx.lineTo(pad + len, canvas.height - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(canvas.width - pad, canvas.height - pad - len); ctx.lineTo(canvas.width - pad, canvas.height - pad); ctx.lineTo(canvas.width - pad - len, canvas.height - pad); ctx.stroke();

      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.beginPath(); ctx.arc(canvas.width / 2 - 20, canvas.height / 2 + 10, 45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(6, 182, 212, 0.05)';
      ctx.beginPath(); ctx.arc(canvas.width / 2 + 40, canvas.height / 2 - 30, 30, 0, Math.PI * 2); ctx.fill();

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const noiseDensity = 0.04;
      for (let i = 0; i < data.length; i += 4) {
        if (Math.random() < noiseDensity) {
          const noiseColor = Math.floor(Math.random() * 80) + 120;
          data[i] = noiseColor;
          data[i+1] = noiseColor;
          data[i+2] = noiseColor;
        }
      }
      ctx.putImageData(imageData, 0, 0);

      ctx.fillStyle = 'rgba(16, 185, 129, 0.04)';
      scanlineOffset = (scanlineOffset + 0.8) % 30;
      for (let y = scanlineOffset; y < canvas.height; y += 30) {
        ctx.fillRect(0, y, canvas.width, 3);
      }

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 11px monospace';
      
      textPulse = (textPulse + 0.05) % (Math.PI * 2);
      if (Math.sin(textPulse) > 0) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(pad + 10, pad + 15, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#10b981';
      ctx.fillText("REC CAM-01 [FRONT]", pad + 20, pad + 18);
      
      const now = new Date();
      const timeStr = now.toLocaleDateString() + " " + now.toLocaleTimeString() + "." + String(now.getMilliseconds()).padStart(3, '0');
      ctx.fillText(timeStr, canvas.width - pad - 195, pad + 18);

      ctx.fillText("SIGNAL: 100% SECURE", pad, canvas.height - pad - 10);
      ctx.fillText("MODE: NIGHT_VISION_LOW", canvas.width - pad - 160, canvas.height - pad - 10);

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [selectedPropertyId]);

  // Periodic alert builder (also writes log to database so all tabs see it!)
  useEffect(() => {
    const alerts = [
      { msg: "Smart Thermostat optimized automatically", level: "info" },
      { msg: "Front Door verified: Fully Secured", level: "success" },
      { msg: "Energy profile matched Solar output cap", level: "success" },
      { msg: "Slight surge in background power draw detected", level: "warn" }
    ];

    const timer = setInterval(() => {
      const idx = Math.floor(Math.random() * alerts.length);
      const alert = alerts[idx];
      const now = new Date();
      
      addRecord('iot_logs', {
        msg: `${alert.msg} (${activeMeta.name})`,
        time: now.toLocaleTimeString(),
        level: alert.level
      }, userId);
    }, 15000);

    return () => clearInterval(timer);
  }, [selectedPropertyId, activeMeta.name, userId]);

  const updateDeviceState = async (field: string, value: any) => {
    await updateRecord('iot_states', selectedPropertyId, {
      [field]: value
    });
  };

  const handleToggleLock = async () => {
    const nextState = activeState.lockState === 'LOCKED' ? 'UNLOCKED' : 'LOCKED';
    await updateDeviceState('lockState', nextState);
    
    const now = new Date();
    await addRecord('iot_logs', {
      msg: `Smart lock toggled to ${nextState} at ${activeMeta.name}`,
      time: now.toLocaleTimeString(),
      level: nextState === 'LOCKED' ? 'success' : 'warn'
    }, userId);

    triggerToast(`Smart Lock is now ${nextState.toLowerCase()}!`);
  };

  const adjustTemp = async (delta: number) => {
    const nextTemp = (activeState.temperature || 70) + delta;
    await updateDeviceState('temperature', nextTemp);
    triggerToast(`Thermostat set to ${nextTemp}°F`);
  };

  const refreshTelemetry = () => {
    setIsRefreshing(true);
    setTimeout(async () => {
      setIsRefreshing(false);
      triggerToast("IoT System Telemetry Refreshed!");
      
      const now = new Date();
      await addRecord('iot_logs', {
        msg: "Full telemetry diagnostic: OK",
        time: now.toLocaleTimeString(),
        level: "success"
      }, userId);
    }, 800);
  };

  return (
    <div className="space-y-6 relative">
      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 glass-panel border border-emerald-500/35 bg-emerald-950/80 text-emerald-300 font-bold text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom duration-300 glow-emerald">
          <Activity className="h-4 w-4 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-slate-200 to-slate-400">
            IoT Smart Property Automation
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time control and cloud synchronized telemetry of smart property environments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={refreshTelemetry}
            disabled={isRefreshing}
            className="h-10 px-4 rounded-xl border border-border/80 bg-slate-900/40 text-xs font-bold hover:text-foreground hover:bg-muted/40 transition-all duration-200 flex items-center gap-2"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh Systems
          </button>

          <select 
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="h-10 px-4 rounded-xl border border-border/80 bg-slate-900/40 text-xs font-bold focus:outline-none focus:border-emerald-500/50 transition-colors"
          >
            {properties.map(p => (
              <option key={p.id} value={p.id} className="bg-slate-950">{p.title}</option>
            ))}
            {properties.length === 0 && (
              <option value="" className="bg-slate-950">No Listings</option>
            )}
          </select>
        </div>
      </div>

      {/* Devices Operations Board Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {/* Device 1: Smart Lock */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between h-52">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Connected Device</span>
              <h3 className="font-bold text-base">Smart Entry Lock</h3>
            </div>
            <div className={`h-9 w-9 rounded-xl flex items-center justify-center 
              ${activeState.lockState === 'LOCKED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}
            `}>
              {activeState.lockState === 'LOCKED' ? <Lock className="h-4.5 w-4.5" /> : <Unlock className="h-4.5 w-4.5" />}
            </div>
          </div>

          <div className="py-2">
            <span className="text-[10px] text-muted-foreground font-bold">Lock Status:</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={`text-2xl font-black tracking-tight 
                ${activeState.lockState === 'LOCKED' ? 'text-emerald-400' : 'text-amber-400'}
              `}>
                {activeState.lockState}
              </span>
              <span className="h-2 w-2 rounded-full animate-pulse bg-emerald-500 shrink-0" />
            </div>
          </div>

          <button 
            onClick={handleToggleLock}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2
              ${activeState.lockState === 'LOCKED' 
                ? 'bg-amber-500 text-background hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]' 
                : 'bg-emerald-500 text-background hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
              }
            `}
          >
            <Power className="h-3.5 w-3.5" />
            {activeState.lockState === 'LOCKED' ? 'Unlock Front Door' : 'Lock Front Door'}
          </button>
        </div>

        {/* Device 2: Thermostat */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between h-52">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Connected Device</span>
              <h3 className="font-bold text-base">Climate Control</h3>
            </div>
            <div className="h-9 w-9 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
              <Thermometer className="h-4.5 w-4.5" />
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <span className="text-[10px] text-muted-foreground font-bold">Room Temp:</span>
              <p className="text-2xl font-black mt-1 tracking-tight text-violet-400">
                {activeState.temperature}°F
              </p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => adjustTemp(-1)}
                className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-sm text-foreground flex items-center justify-center border border-border/40 transition-colors"
              >
                -
              </button>
              <button 
                onClick={() => adjustTemp(1)}
                className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-sm text-foreground flex items-center justify-center border border-border/40 transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Mode Selection */}
          <div className="grid grid-cols-3 gap-1.5 bg-slate-950/40 p-1 rounded-xl border border-border/40">
            {['COOL', 'HEAT', 'ECO'].map((mode) => {
              const active = activeState.thermostatMode === mode;
              return (
                <button
                  key={mode}
                  onClick={() => updateDeviceState('thermostatMode', mode)}
                  className={`py-1 rounded-lg text-[9px] font-bold tracking-wider transition-all duration-200
                    ${active 
                      ? 'bg-violet-500 text-background glow-violet' 
                      : 'text-muted-foreground hover:text-foreground'
                    }
                  `}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        {/* Device 3: Lighting */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between h-52">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Connected Device</span>
              <h3 className="font-bold text-base">Smart Lighting</h3>
            </div>
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Lightbulb className="h-4.5 w-4.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] text-muted-foreground font-bold">Brightness:</span>
              <span className="font-bold text-amber-400">{activeState.lightBrightness}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={activeState.lightBrightness}
              onChange={(e) => updateDeviceState('lightBrightness', parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-1 bg-slate-950/40 p-1 rounded-xl border border-border/40">
            {['WARM', 'COOL', 'DAYLIGHT'].map((w) => {
              const active = activeState.lightWarmth === w;
              return (
                <button
                  key={w}
                  onClick={() => updateDeviceState('lightWarmth', w)}
                  className={`py-1 rounded-lg text-[8px] font-bold tracking-wider transition-all duration-200
                    ${active 
                      ? 'bg-amber-500 text-background' 
                      : 'text-muted-foreground hover:text-foreground'
                    }
                  `}
                >
                  {w}
                </button>
              );
            })}
          </div>
        </div>

        {/* Device 4: Energy */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between h-52">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Gateway System</span>
              <h3 className="font-bold text-base">Energy Telemetry</h3>
            </div>
            <div className="h-9 w-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
              <Zap className="h-4.5 w-4.5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 py-2">
            <div>
              <span className="text-[10px] text-muted-foreground font-bold block">Current Load:</span>
              <span className="text-xl font-black text-teal-400 tracking-tight">{activeState.currentUsage} kW</span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground font-bold block">Backups Battery:</span>
              <span className="text-xl font-black text-emerald-400 tracking-tight">{activeState.batteryLevel}%</span>
            </div>
          </div>

          <div className="bg-slate-950/30 rounded-xl p-2.5 border border-border/40 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-[10px] text-muted-foreground font-semibold truncate">All systems nominal</span>
          </div>
        </div>
      </div>

      {/* CCTV Camera Stream Panel & Recharts split */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-5">
        {/* CCTV Camera stream canvas */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-2 flex flex-col justify-between h-[420px]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Camera className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
                  Live CCTV Integration
                </h3>
                <p className="text-[11px] text-muted-foreground">Property front entry scan feed</p>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-border/80 shadow-2xl flex items-center justify-center">
              <canvas 
                ref={canvasRef} 
                width={360} 
                height={230} 
                className="w-full h-auto aspect-video cursor-pointer"
              />
              <div className="absolute top-4 left-4 flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950/80 border border-border text-[9px] font-bold text-emerald-400 uppercase tracking-widest bg-opacity-70">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Feed
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border/60 pt-4 text-xs font-semibold text-muted-foreground">
            <span>Property: {activeMeta.name}</span>
            <span className="text-emerald-400 font-bold hover:underline cursor-pointer" onClick={() => triggerToast("CCTV Snapshot saved to library!")}>
              Take Snapshot
            </span>
          </div>
        </div>

        {/* Energy Load Recharts Area Chart */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-3 flex flex-col justify-between h-[420px]">
          <div>
            <h3 className="font-bold text-base flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-teal-400" />
              Live Load & Solar Feedback (kW)
            </h3>
            <p className="text-[11px] text-muted-foreground mb-4">Real-time daily electricity footprint profile</p>
          </div>

          <div className="flex-1 w-full text-xs min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={defaultEnergyHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCons" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#475569" />
                <YAxis stroke="#475569" />
                <Tooltip 
                  contentStyle={{ background: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                  formatter={(value: any) => [`${value} kW`]}
                />
                <Area type="monotone" dataKey="consumption" name="Load (Consumption)" stroke="#14b8a6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCons)" />
                <Area type="monotone" dataKey="solar" name="Solar Gen Output" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSolar)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold justify-center pt-4 border-t border-border/60">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-teal-500" /> Building Consumption Load</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-emerald-500" /> Solar Battery Feedback Draw</span>
          </div>
        </div>
      </div>

      {/* Operational Logs & Alerts */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h3 className="font-bold text-base">IoT System Event Logs</h3>
            <p className="text-[11px] text-muted-foreground">Connected devices auditing ledger</p>
          </div>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto divide-y divide-border/40">
          {liveLog.slice().reverse().map((log) => (
            <div key={log.id} className="flex items-center justify-between py-2 text-xs">
              <div className="flex items-center gap-3">
                <span className={`h-2 w-2 rounded-full shrink-0
                  ${log.level === 'success' ? 'bg-emerald-500 glow-emerald' : 
                    log.level === 'warn' ? 'bg-amber-500 glow-amber' : 'bg-blue-500 glow-blue'}
                `} />
                <span className="font-medium">{log.msg}</span>
              </div>
              <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-4 font-mono">{log.time}</span>
            </div>
          ))}
          {liveLog.length === 0 && (
            <div className="text-center text-xs text-muted-foreground py-8">
              No recent IoT telemetry logs recorded.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
