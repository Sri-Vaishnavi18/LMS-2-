import React from 'react';
import { UserProfile } from '../../types';
import { LANGUAGES } from '../../i18n/translations';

interface TopDeviceBarProps {
  user: UserProfile;
  lang: string;
  setLang: (lang: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onOpenOnboarding: () => void;
  onOpenToolkit?: () => void;
  isOnline?: boolean;
  pendingSyncCount?: number;
  onTriggerSync?: () => void;
  onLogout: () => void;
  onSpeak: (text: string) => void;
}

export const TopDeviceBar: React.FC<TopDeviceBarProps> = ({
  user,
  lang,
  setLang,
  theme,
  toggleTheme,
  onOpenOnboarding,
  onOpenToolkit,
  isOnline = true,
  pendingSyncCount = 0,
  onTriggerSync,
  onLogout,
  onSpeak
}) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-white/90 dark:bg-surface-dark-base/90 border-b border-slate-200 dark:border-white/10 px-4 py-2.5 transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-primary via-indigo-500 to-brand-verified flex items-center justify-center shadow-neon-purple shrink-0">
            <span className="mat-icon text-white text-xl">bolt</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-headline text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white">LMS</span>
              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-brand-primary text-white">PRO</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden md:block">
              Learn Skills in 60s • 100% Free Govt & Industry Certified
            </p>
          </div>
        </div>

        {/* Right: Sync Status, Toolkit, Language, Theme, Profile pill */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Online / Offline & Pending Sync Indicator */}
          <button
            type="button"
            onClick={() => onTriggerSync && onTriggerSync()}
            className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
              !isOnline
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                : pendingSyncCount > 0
                ? 'bg-brand-primary/15 text-brand-primary border-brand-primary/30 animate-pulse'
                : 'bg-brand-verified/10 text-brand-verified border-brand-verified/25'
            }`}
            title={pendingSyncCount > 0 ? `${pendingSyncCount} items waiting to sync` : isOnline ? 'Connected' : 'Offline Mode'}
          >
            <span className="mat-icon text-sm">
              {!isOnline ? 'cloud_off' : pendingSyncCount > 0 ? 'sync' : 'cloud_done'}
            </span>
            <span>
              {!isOnline ? 'Offline' : pendingSyncCount > 0 ? `Sync (${pendingSyncCount})` : 'Online'}
            </span>
          </button>

          {/* Wage Calc & SOS Mobile Quick Trigger */}
          {onOpenToolkit && (
            <button
              type="button"
              onClick={onOpenToolkit}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-amber-500/10 border border-amber-500/25 text-amber-500 hover:bg-amber-500/20 transition-all shadow-sm"
              title="Wage Calculator & Site SOS"
            >
              <span className="mat-icon text-lg">calculate</span>
            </button>
          )}
          
          {/* TTS Listen Header */}
          <button
            type="button"
            onClick={() => onSpeak(`Welcome to LMS. You are logged in as ${user.name}, certified ${user.trade}. XP score is ${user.xp}.`)}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-brand-verified transition-all shadow-sm"
            title="Read summary aloud"
          >
            <span className="mat-icon text-lg">volume_up</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-brand-primary transition-all shadow-sm"
            title="Toggle Dark / Light Mode"
          >
            <span className="mat-icon text-lg">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
          </button>

          {/* Language Selector */}
          <div className="relative">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="appearance-none bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white rounded-xl px-2.5 py-1.5 pr-7 text-xs font-bold cursor-pointer focus:outline-none focus:border-brand-primary shadow-sm"
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
            <span className="mat-icon text-xs text-slate-400 absolute right-2 top-2 pointer-events-none">expand_more</span>
          </div>

          {/* Active User Pill */}
          <div
            onClick={onOpenOnboarding}
            className="cursor-pointer flex items-center gap-2 p-1.5 pr-3 rounded-2xl bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 hover:border-brand-primary/50 transition-all shadow-sm"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-primary to-indigo-600 text-white font-headline font-bold text-xs flex items-center justify-center shrink-0">
              {user.initials || user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-slate-900 dark:text-white block leading-tight">{user.name}</span>
              <span className="text-[10px] text-brand-verified font-semibold block">{user.trade}</span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all"
            title="Sign Out"
          >
            <span className="mat-icon text-lg">logout</span>
          </button>

        </div>
      </div>
    </header>
  );
};
