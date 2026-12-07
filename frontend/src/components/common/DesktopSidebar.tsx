import React from 'react';

interface DesktopSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  t: Record<string, string>;
  isAdmin?: boolean;
  onOpenToolkit?: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ activeTab, setActiveTab, t, isAdmin, onOpenToolkit }) => {
  const navItems = [
    ...(isAdmin ? [{ id: 'admin', icon: 'admin_panel_settings', label: 'Admin Portal' }] : []),
    { id: 'home', icon: 'home', label: t.navHome || 'Home' },
    { id: 'shorts', icon: 'play_circle', label: t.navShorts || 'Shorts' },
    { id: 'courses', icon: 'school', label: t.navCourses || 'Skill Tracks' },
    { id: 'wallet', icon: 'badge', label: t.navWallet || 'Skill Passport' },
    { id: 'jobs', icon: 'work', label: t.navJobs || 'Jobs & Badges' },
    { id: 'supervisor', icon: 'engineering', label: t.supervisorTitle || 'Supervisor' }
  ];

  return (
    <aside className="hidden lg:flex flex-col justify-between w-60 p-4 border-r border-slate-200 dark:border-white/[0.08] bg-white dark:bg-surface-dark-card sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto shrink-0">
      <div className="space-y-5">
        <div className="px-2">
          <span className="text-xs font-medium text-slate-400">Navigation</span>
        </div>

        <nav className="space-y-1">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-headline font-medium text-sm transition-colors ${
                  isActive
                    ? 'bg-brand-primary text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="mat-icon text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {onOpenToolkit && (
          <button
            onClick={onOpenToolkit}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-amber-600 dark:text-amber-400 border border-slate-200 dark:border-white/[0.08] font-headline font-medium text-xs transition-colors"
          >
            <span className="mat-icon text-lg">calculate</span>
            <span>{t.toolkitBtn || 'Wage Calc & SOS'}</span>
          </button>
        )}
      </div>

      {/* Verified Govt Banner */}
      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] text-xs">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold mb-1">
          <span className="mat-icon text-base">verified</span>
          <span>Skill Passport</span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
          Aadhaar-linked & NSQF Level 4 Government Certified Credentials.
        </p>
      </div>
    </aside>
  );
};
