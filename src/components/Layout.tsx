import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '../lib/auth';
import {
  LayoutDashboard,
  Cpu,
  Building2,
  Users,
  Target,
  Briefcase,
  CheckSquare,
  Search,
  Bell,
  Menu,
  X,
  Compass,
  LogOut
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  badge?: string;
  badgeColor?: string;
}

function UserProfile() {
  const { 
    fullName, 
    imageUrl, 
    email, 
    isClerk, 
    logout, 
    sandboxProfiles, 
    activeSandboxProfileId, 
    switchSandboxProfile 
  } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="flex items-center gap-3 border-l border-border/60 pl-3.5 relative">
      {/* SaaS Profile & Dropdown Switcher */}
      <div className="flex items-center gap-3 relative">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={fullName} 
            className="h-9 w-9 rounded-xl object-cover border border-border glow-emerald shadow-lg shrink-0"
          />
        ) : (
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-emerald-600 flex items-center justify-center text-background font-black text-xs glow-emerald shadow-lg shrink-0 select-none">
            {initials}
          </div>
        )}
        
        <div className="hidden lg:block text-left">
          <p className="text-xs font-black leading-none text-white">{fullName}</p>
          <p className="text-[9px] text-emerald-400 mt-0.5 truncate max-w-[120px] font-bold uppercase tracking-wider">
            SaaS Account
          </p>
        </div>

        {/* Sandbox profile switcher chevron indicator */}
        {!isClerk && sandboxProfiles && switchSandboxProfile && (
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="p-1 rounded hover:bg-slate-900 border border-transparent hover:border-border transition-colors text-muted-foreground hover:text-white"
            title="Switch Sandbox Property Owner Profile"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        )}

        {/* Beautiful multi-tenant sandbox switcher dropdown */}
        {dropdownOpen && !isClerk && sandboxProfiles && switchSandboxProfile && (
          <div className="absolute right-0 top-11 w-56 glass-panel border border-border rounded-xl shadow-2xl overflow-hidden z-50 py-1.5 animate-in fade-in duration-200">
            <div className="px-3.5 py-1.5 border-b border-border/40 text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground select-none">
              Switch Property Owner
            </div>
            {sandboxProfiles.map((p) => {
              const active = p.id === activeSandboxProfileId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    switchSandboxProfile(p.id);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs flex items-center gap-2.5 transition-colors
                    ${active 
                      ? 'bg-emerald-500/10 text-emerald-400 font-bold border-l-2 border-emerald-500' 
                      : 'text-muted-foreground hover:text-white hover:bg-slate-900/60'
                    }
                  `}
                >
                  <div className={`h-6 w-6 rounded-md bg-slate-800 text-[10px] font-bold flex items-center justify-center
                    ${active ? 'text-emerald-400 bg-emerald-500/20' : 'text-muted-foreground'}
                  `}>
                    {p.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{p.name}</p>
                    <p className="text-[8px] text-muted-foreground truncate leading-none mt-0.5">{p.email}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Logout Trigger button */}
      <button 
        onClick={logout}
        title="Sign Out"
        className="h-8.5 w-8.5 rounded-lg border border-border/60 text-muted-foreground hover:text-rose-400 hover:border-rose-500/20 hover:bg-rose-500/10 flex items-center justify-center transition-all duration-200"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

const navItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "IoT Property Automation", href: "/iot", icon: Cpu, badge: "LIVE", badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
  { name: "Properties Listed", href: "/properties", icon: Building2 },
  { name: "Tenants Directory", href: "/tenants", icon: Users },
  { name: "Leads Pipeline", href: "/leads", icon: Target },
  { name: "Deals Tracker", href: "/deals", icon: Briefcase },
  { name: "Operational Tasks", href: "/tasks", icon: CheckSquare }
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "High energy usage detected in Palo Alto modern Villa", read: false },
    { id: 2, text: "Front door smart lock locked by Tenant in Apt 4B", read: true },
    { id: 3, text: "New high-score Lead conversion recorded", read: true }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground overflow-x-hidden">
      {/* Sidebar Navigation */}
      <aside 
        className={`glass-panel border-r border-border shrink-0 fixed md:static inset-y-0 left-0 z-50 transition-all duration-300 flex flex-col
          ${sidebarOpen ? 'w-64 translate-x-0' : 'w-20 -translate-x-full md:translate-x-0'}
        `}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center glow-emerald shrink-0">
              <Compass className="h-5.5 w-5.5 text-background font-extrabold animate-pulse-slow" />
            </div>
            {sidebarOpen && (
              <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                EstateOS
              </span>
            )}
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-md text-muted-foreground hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Navigation Items */}
        <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href}>
                <a className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-200 group relative
                  ${isActive 
                    ? 'bg-gradient-to-r from-emerald-500/15 to-emerald-500/5 text-emerald-400 border border-emerald-500/25 shadow-[0_0_15px_rgba(16,185,129,0.06)]' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/40 border border-transparent'
                  }
                `}>
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Icon className={`h-4.5 w-4.5 shrink-0 transition-transform duration-300 group-hover:scale-110
                      ${isActive ? 'text-emerald-400' : 'text-muted-foreground group-hover:text-foreground'}
                    `} />
                    {(sidebarOpen) && (
                      <span className="text-sm font-medium tracking-wide truncate">{item.name}</span>
                    )}
                  </div>
                  {sidebarOpen && item.badge && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none scale-90 ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                  {!sidebarOpen && (
                    <div className="absolute left-16 bg-muted border border-border px-2 py-1 rounded text-xs opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                      {item.name}
                    </div>
                  )}
                </a>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        {sidebarOpen && (
          <div className="p-4 border-t border-border bg-slate-950/20 text-center">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Workspace Active</div>
            <div className="text-xs font-semibold text-emerald-400 mt-1 truncate">Kumar / Scratch</div>
          </div>
        )}
      </aside>

      {/* Main Container */}
      <div className="flex flex-col flex-1 w-full min-w-0 min-h-screen">
        {/* Header Bar */}
        <header className="h-16 border-b border-border flex items-center justify-between px-4 md:px-6 bg-slate-950/15 backdrop-blur-md sticky top-0 z-40 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            {/* Quick Search */}
            <div className="relative w-60 hidden sm:block">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="h-9 w-full rounded-xl border border-border/80 bg-slate-900/40 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 placeholder:text-muted-foreground/60 transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications Menu */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="h-10 w-10 rounded-xl flex items-center justify-center hover:bg-muted/40 text-muted-foreground hover:text-foreground border border-border/60 transition-colors relative"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-emerald-500 glow-emerald animate-ping" />
                )}
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-emerald-50 glow-emerald" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2.5 w-80 glass-panel border border-border rounded-xl shadow-2xl overflow-hidden z-50">
                  <div className="p-3 border-b border-border flex items-center justify-between bg-slate-950/30">
                    <span className="font-bold text-xs">Property Alerts</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllAsRead} 
                        className="text-[10px] text-emerald-400 hover:underline font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-60 overflow-y-auto divide-y divide-border/60">
                    {notifications.map(n => (
                      <div key={n.id} className={`p-3 text-xs leading-relaxed transition-colors ${n.read ? 'opacity-75 hover:bg-slate-900/20' : 'bg-emerald-500/5 hover:bg-emerald-500/10'}`}>
                        <div className="flex items-start gap-2.5">
                          <span className={`h-1.5 w-1.5 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-muted-foreground/30' : 'bg-emerald-500 glow-emerald'}`} />
                          <p>{n.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar & Session Controls */}
            <UserProfile />

          </div>
        </header>

        {/* Page Content Panel */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl animate-in fade-in duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
