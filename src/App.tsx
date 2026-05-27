import React from 'react';
import { Switch, Route, Redirect } from 'wouter';
import { Compass } from 'lucide-react';
import { 
  SignedIn, 
  SignedOut, 
  SignIn 
} from '@clerk/clerk-react';
import { Layout } from './components/Layout';
import Login from './pages/login';
import Dashboard from './pages/dashboard';
import IotDashboard from './pages/iot-dashboard';
import Properties from './pages/properties';
import Tenants from './pages/tenants';
import Leads from './pages/leads';
import Deals from './pages/deals';
import Tasks from './pages/tasks';
import { AuthProvider, useAuth, isClerkConfigured } from './lib/auth';

function WorkspaceRouter() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={() => <Redirect to="/dashboard" />} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/iot" component={IotDashboard} />
        <Route path="/properties" component={Properties} />
        <Route path="/tenants" component={Tenants} />
        <Route path="/leads" component={Leads} />
        <Route path="/deals" component={Deals} />
        <Route path="/tasks" component={Tasks} />
        <Route component={() => (
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-amber-500">404</h1>
            <p className="text-muted-foreground mt-2">Page not found</p>
          </div>
        )} />
      </Switch>
    </Layout>
  );
}

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: any}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#030712] flex flex-col items-center justify-center p-6 text-center font-sans">
          <div className="glass-panel border border-rose-500/30 rounded-3xl p-8 max-w-xl shadow-2xl space-y-4">
            <h2 className="text-2xl font-black text-rose-500">Workspace Runtime Crash</h2>
            <p className="text-xs text-muted-foreground">React caught an unhandled exception during render:</p>
            <pre className="text-left text-xs bg-slate-950 p-4 rounded-xl text-rose-300 overflow-x-auto border border-border">
              {this.state.error?.stack || String(this.state.error)}
            </pre>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-rose-500 text-background text-xs font-bold rounded-xl hover:bg-rose-400 transition-colors"
            >
              Reload Platform
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

// Wrap app routing inside ClerkProvider if configured
function AppContent() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#030712] flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center glow-emerald shadow-lg animate-pulse-slow">
            <Compass className="h-6 w-6 text-background font-black animate-spin" style={{ animationDuration: '3s' }} />
          </div>
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-widest animate-pulse mt-2">
            Verifying Credentials...
          </p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <WorkspaceRouter />;
  } else {
    return <Login />;
  }
}
