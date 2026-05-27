import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { 
  Compass, 
  Building2, 
  Cpu, 
  ShieldCheck, 
  ArrowRight, 
  Lock, 
  Mail, 
  User, 
  AlertCircle 
} from 'lucide-react';

interface LoginProps {
  onMockLogin?: () => void;
  hasClerkKeys?: boolean;
}

export default function Login({ onMockLogin, hasClerkKeys }: LoginProps) {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const auth = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    if (activeTab === 'signup' && !fullName) {
      setError('Please enter your full name.');
      setLoading(false);
      return;
    }

    try {
      let result;
      if (activeTab === 'signin') {
        result = await auth.login(email, password);
      } else {
        result = await auth.signup(email, password, fullName);
      }

      if (!result.success) {
        setError(result.error || 'Authentication failed. Please check your credentials.');
      }
    } catch (err) {
      setError('A connection error occurred. Make sure your backend server is active.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#030712] relative overflow-hidden flex flex-col justify-between p-4 md:p-6 lg:p-8 font-sans">
      {/* Premium ambient light spots */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-emerald-500/10 blur-[150px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/10 blur-[150px]" />

      {/* Header logo bar */}
      <header className="flex items-center gap-3 relative z-10 p-2">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center glow-emerald shadow-lg shrink-0">
          <Compass className="h-5.5 w-5.5 text-background font-black animate-pulse-slow" />
        </div>
        <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
          EstateOS
        </span>
      </header>

      {/* Main Login Workspace */}
      <main className="relative z-10 w-full max-w-md mx-auto my-12">
        <div className="glass-panel border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col gap-6 relative overflow-hidden">
          {/* Subtle inside glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

          {/* Form Header */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black tracking-tight text-white">
              SaaS Property Management
            </h2>
            <p className="text-xs text-muted-foreground font-semibold px-4">
              Real-time portfolio synchronizations and smart hardware integrations.
            </p>
          </div>

          {/* Tab Selection */}
          <div className="grid grid-cols-2 p-1 bg-slate-950/60 rounded-xl border border-white/5 text-xs font-bold text-muted-foreground">
            <button
              onClick={() => { setActiveTab('signin'); setError(null); }}
              className={`py-2 rounded-lg transition-all ${
                activeTab === 'signin' 
                  ? 'bg-emerald-500 text-background glow-emerald shadow-md' 
                  : 'hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setActiveTab('signup'); setError(null); }}
              className={`py-2 rounded-lg transition-all ${
                activeTab === 'signup' 
                  ? 'bg-emerald-500 text-background glow-emerald shadow-md' 
                  : 'hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 leading-relaxed font-semibold">
              <AlertCircle className="h-4.5 w-4.5 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Full Name</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 text-xs bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 text-xs bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 text-xs bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-background font-bold text-sm hover:from-emerald-400 hover:to-teal-400 flex items-center justify-center gap-2 group transition-all duration-300 glow-emerald shadow-lg cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
              ) : activeTab === 'signin' ? (
                'Sign In to Platform'
              ) : (
                'Register & Initialize'
              )}
              {!loading && <ArrowRight className="h-4.5 w-4.5 transition-transform duration-300 group-hover:translate-x-1" />}
            </button>
          </form>

          {/* Bullet points detailing the platform features */}
          <div className="space-y-3.5 border-t border-white/5 pt-5 text-xs text-muted-foreground font-semibold">
            {[
              { text: "Secure transactions logged in PostgreSQL", icon: Building2 },
              { text: "Smart IoT home devices integrations panel", icon: Cpu },
              { text: "Role-based SaaS data isolation controls", icon: ShieldCheck }
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <feature.icon className="h-4.5 w-4.5 text-emerald-400/80 shrink-0" />
                <span>{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer bar */}
      <footer className="text-center relative z-10 text-[10px] text-muted-foreground/60 font-semibold py-4 border-t border-white/5">
        &copy; {new Date().getFullYear()} EstateOS Inc. All Rights Reserved. Private Cloud Instance.
      </footer>
    </div>
  );
}
