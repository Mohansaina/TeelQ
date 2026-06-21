import React from 'react';
import { LayoutDashboard, TrendingUp, Upload, Bot, LogOut } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export default function Sidebar({ activeTab, setActiveTab, user }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Revenue Dashboard', icon: LayoutDashboard },
    { id: 'simulator', label: 'What-If Simulator', icon: TrendingUp },
    { id: 'upload', label: 'CSV Data Upload', icon: Upload },
    { id: 'copilot', label: 'AI Revenue Copilot', icon: Bot },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-border h-screen sticky top-0 flex flex-col justify-between z-10">
      {/* Top Section - Brand */}
      <div>
        <div className="p-6 border-b border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary animate-pulse-subtle">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
              <path d="M12 2a10 10 0 0 0-10 10c0 4.29 2.71 7.95 6.5 9.3V21a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v.3c3.79-1.35 6.5-5.01 6.5-9.3A10 10 0 0 0 12 2Z" />
              <path d="M12 12v6" />
              <circle cx="12" cy="9" r="2" />
            </svg>
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">TeeIQ</span>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Revenue AI</div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1.5">
          <div className="px-3 mb-2 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
            Navigation
          </div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-primary text-primary-foreground font-semibold shadow-[0_4px_20px_-4px_rgba(16,185,129,0.4)]'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 w-1 h-6 bg-accent rounded-r-md" />
                )}
                <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-primary'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section - User Profile */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex items-center gap-3 p-2 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 border border-primary/20 flex items-center justify-center font-bold text-white shadow-sm">
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold truncate text-foreground">{user.name}</h4>
            <p className="text-xs text-muted-foreground truncate">{user.role}</p>
          </div>
        </div>
        <button
          onClick={() => window.location.href = '/'}
          className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-border/60 text-xs font-semibold text-muted-foreground hover:bg-destructive hover:text-white hover:border-destructive transition-all duration-200"
        >
          <LogOut className="w-3.5 h-3.5" />
          Exit Dashboard
        </button>
      </div>
    </aside>
  );
}
