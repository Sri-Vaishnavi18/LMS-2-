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
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-surface-dark-base/95 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08] px-4 sm:px-6 py-2.5 transition-colors duration-200">
      <div className="w-full flex items-center justify-between gap-3">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-brand-primary flex items-center justify-center shrink-0">
            <span className="mat-icon text-white text-xl">bolt</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-headline text-lg font-bold tracking-tight text-slate-900 dark:text-white">Kaushal Pro</span>
              <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400">LMS</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden md:block">
              Micro-learning and NSQF skill verification
            </p>
          </div>
        </div>

        {/* Right: Sync Status, Toolkit, Language, Theme, Profile pill */}
        <div className="flex items-center gap-2">
          {/* Online / Offline & Pending Sync Indicator */}
          <button
            type="button"
            onClick={() => onTriggerSync && onTriggerSync()}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              !isOnline
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                : pendingSyncCount > 0
                ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/25'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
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
              aria-label="Open Wage Calculator and Site Safety SOS"
              className="w-9 h-9 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-amber-600 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-surface-dark-card-hover transition-colors"
              title="Wage Calculator & Site SOS"
            >
              <span className="mat-icon text-lg">calculate</span>
            </button>
          )}
          
          {/* TTS Listen Header */}
          <button
            type="button"
            onClick={() => onSpeak(`Welcome to LMS. You are logged in as ${user.name}, certified ${user.trade}. XP score is ${user.xp}.`)}
            aria-label="Read profile summary aloud"
            className="w-9 h-9 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-brand-verified transition-colors"
            title="Read summary aloud"
          >
            <span className="mat-icon text-lg">volume_up</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title="Toggle Dark / Light Mode"
          >
            <span className="mat-icon text-lg">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
          </button>

          {/* Language Selector */}
          <div className="relative">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label="Select application language"
              className="appearance-none bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-white rounded-lg px-2.5 py-1.5 pr-7 text-xs font-medium cursor-pointer focus:outline-none focus:border-brand-primary"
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
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="flex items-center gap-2 py-1 px-2 rounded-lg bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-colors text-left"
          >
            <div className="w-7 h-7 rounded-md bg-brand-primary text-white font-headline font-semibold text-xs flex items-center justify-center shrink-0">
              {user.initials || user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <span className="text-xs font-semibold text-slate-900 dark:text-white block leading-tight">{user.name}</span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium block">{user.trade}</span>
            </div>
          </button>

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            className="w-9 h-9 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 hover:text-red-500 hover:border-red-500/30 transition-colors"
            title="Sign Out"
          >
            <span className="mat-icon text-lg">logout</span>
          </button>

        </div>
      </div>
    </header>
  );
};
