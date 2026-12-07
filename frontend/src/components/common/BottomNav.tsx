import React from 'react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  t: Record<string, string>;
  isAdmin?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, t, isAdmin }) => {
  const navItems = [
    ...(isAdmin ? [{ id: 'admin', icon: 'admin_panel_settings', label: 'Admin' }] : []),
    { id: 'home', icon: 'home', label: t.navHome || 'Home' },
    { id: 'shorts', icon: 'play_circle', label: t.navShorts || 'Shorts' },
    { id: 'courses', icon: 'school', label: t.navCourses || 'Courses' },
    { id: 'wallet', icon: 'badge', label: t.navWallet || 'Passport' },
    { id: 'jobs', icon: 'work', label: t.navJobs || 'Jobs' },
    { id: 'supervisor', icon: 'engineering', label: 'Site' }
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0E0F19]/95 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 px-2 py-1.5 shadow-2xl flex items-center justify-around">
      {navItems.map(item => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all ${
              isActive
                ? 'text-brand-primary font-bold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className={`w-9 h-7 rounded-xl flex items-center justify-center transition-all ${
              isActive ? 'bg-brand-primary/15 text-brand-primary' : ''
            }`}>
              <span className="mat-icon text-xl">{item.icon}</span>
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
