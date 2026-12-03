import React from 'react';

interface DesktopSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  t: Record<string, string>;
  onOpenToolkit?: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ activeTab, setActiveTab, t, onOpenToolkit }) => {
  const navItems = [
    { id: 'home', icon: 'home', label: t.navHome || 'Home' },
    { id: 'shorts', icon: 'play_circle', label: t.navShorts || 'Shorts', badge: 'NEW' },
    { id: 'courses', icon: 'school', label: t.navCourses || 'Skill Tracks' },
    { id: 'wallet', icon: 'badge', label: t.navWallet || 'Skill Passport' },
    { id: 'jobs', icon: 'work', label: t.navJobs || 'Jobs & Badges' },
    { id: 'supervisor', icon: 'engineering', label: t.supervisorTitle || 'Supervisor' }
  ];

  return (
    <aside className="hidden lg:flex flex-col justify-between w-64 p-4 border-r border-slate-200 dark:border-white/10 bg-white/70 dark:bg-surface-dark-base/80 backdrop-blur-xl shrink-0">
      <div className="space-y-6">
        <div className="px-2">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Main Menu</span>
        </div>

        <nav className="space-y-1.5">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl font-headline font-bold text-sm transition-all ${
                  isActive
                    ? 'bg-brand-primary text-white shadow-neon-purple'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="mat-icon text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-brand-verified text-black">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {onOpenToolkit && (
          <button
            onClick={onOpenToolkit}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/25 font-headline font-bold text-xs transition-all"
          >
            <span className="mat-icon text-lg">calculate</span>
            <span>{t.toolkitBtn || 'Wage Calc & SOS'}</span>
          </button>
        )}
      </div>

      {/* Verified Govt Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-verified/15 to-brand-primary/10 border border-brand-verified/30 text-xs">
        <div className="flex items-center gap-2 text-brand-verified font-bold mb-1">
          <span className="mat-icon text-base">verified</span>
          <span>Skill Passport</span>
        </div>
        <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
          Aadhaar-linked & NSQF Level 4 Government Certified Credentials.
        </p>
      </div>
    </aside>
  );
};
