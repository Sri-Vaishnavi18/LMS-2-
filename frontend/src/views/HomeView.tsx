import React from 'react';
import { UserProfile, SkillTrack } from '../types';
import { SKILL_TRACKS } from '../data/skillTracks';
import { getUserTrackProgress } from '../hooks/useAuth';

interface HomeViewProps {
  user: UserProfile;
  lang: string;
  t: Record<string, string>;
  onSelectTrack: (track: SkillTrack) => void;
  onOpenShorts: () => void;
  onOpenWallet: () => void;
  onOpenJobs: () => void;
  onSpeak: (text: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  t,
  onSelectTrack,
  onOpenShorts,
  onOpenWallet,
  onSpeak
}) => {
  return (
    <div className="space-y-6 pb-20">
      
      {/* 1. Worker Hero Banner & Level Progress */}
      <div className="rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-brand-primary text-white font-headline font-bold text-lg flex items-center justify-center shrink-0">
                {user.initials || user.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-brand-verified flex items-center justify-center border-2 border-white dark:border-surface-dark-card text-white" title="Skill India Verified">
                <span className="mat-icon text-[11px] font-bold">check</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-headline font-semibold text-lg sm:text-xl text-slate-900 dark:text-white leading-tight">
                  {user.name}
                </h2>
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300">
                  <span className="mat-icon text-xs text-brand-primary">bolt</span>
                  <span>{user.trade} (Lvl 3)</span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <span className="mat-icon text-xs">verified</span>
                  <span>{user.level || 'NSQF L4'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Badges */}
          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={() => onSpeak(`${user.name}, you have a ${user.streak} day learning streak. Current XP is ${user.xp}.`)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 font-medium text-xs flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-white/[0.08]"
            >
              <span className="mat-icon text-base text-brand-verified">volume_up</span>
              <span>Listen</span>
            </button>
            <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-headline font-semibold text-xs flex items-center gap-1.5 tabular-nums">
              <span className="mat-icon text-sm">local_fire_department</span>
              <span>{user.streak} {t.streakDays}</span>
            </div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <span className="mat-icon text-sm text-brand-gold">military_tech</span> XP Level Progress
            </span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-200 tabular-nums">
              {user.xp} / {user.xpMax} XP ({Math.max(0, user.xpMax - user.xp)} XP to Level 4)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-primary transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((user.xp / user.xpMax) * 100))}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 2. Continue Learning Hero Card */}
      {(() => {
        const activeCourse = user.activeCourse || {
          id: "track-electric",
          title: "Industrial MCB & 3-Phase Wiring Diagnostics",
          moduleCurrent: 4,
          moduleTotal: 6,
          moduleTitle: "Earthing Pit Resistance & Arc Flash Rules",
          progress: 75
        };
        const activeTrack = SKILL_TRACKS.find(t => t.id === activeCourse.id) || SKILL_TRACKS[0];
        const isNewUserProgress = activeCourse.progress === 0;

        return (
          <div className="rounded-xl p-5 sm:p-6 bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] border-l-4 border-l-brand-primary">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary">
                    {isNewUserProgress ? 'Start Course' : 'Continue Learning'}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <span className="mat-icon text-sm">schedule</span> 4 mins left
                  </span>
                </div>
                <h3 className="font-headline font-semibold text-base sm:text-lg text-slate-900 dark:text-white">
                  {activeCourse.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Module {activeCourse.moduleCurrent} of {activeCourse.moduleTotal}: {activeCourse.moduleTitle}
                </p>
                <div className="pt-1 flex items-center gap-1.5">
                  <span className="mat-icon text-sm text-brand-gold">stars</span>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">+450 XP upon quiz completion</span>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-emerald-500/40 flex items-center justify-center font-semibold text-emerald-600 dark:text-emerald-400 text-xs tabular-nums">
                  {activeCourse.progress}%
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTrack(activeTrack)}
                  className="px-4 py-2 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white font-medium text-xs transition-colors flex items-center gap-1.5"
                >
                  <span>{isNewUserProgress ? 'Start Lesson' : 'Resume Lesson'}</span>
                  <span className="mat-icon text-sm">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 3. Skill Tracks by Trade (Grid) */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-white">{t.skillTracks}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">Industry-verified learning modules with visual SOP checklists</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {SKILL_TRACKS.map(track => {
            const trackProg = getUserTrackProgress(user, track.id);
            return (
              <div
                key={track.id}
                onClick={() => onSelectTrack(track)}
                className="group relative cursor-pointer flex flex-col justify-between p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shadow-sm"
                      style={{ backgroundColor: track.bg, color: track.color }}
                    >
                      <span className="mat-icon text-2xl">{track.icon}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeak(`${track.title}. ${track.modules} modules. ${track.duration}.`);
                        }}
                        className="w-8 h-8 rounded-full bg-slate-100 hover:bg-brand-verified/20 text-slate-400 hover:text-brand-verified flex items-center justify-center transition-colors"
                        title="Read aloud"
                      >
                        <span className="mat-icon text-base">volume_up</span>
                      </button>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                        {trackProg}%
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-verified">
                    {track.tag}
                  </span>

                  <h4 className="font-headline font-bold text-base text-slate-900 dark:text-white mt-0.5 group-hover:text-brand-primary-light transition-colors line-clamp-1">
                    {track.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                    {track.titleHi}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="mt-4 pt-2.5 border-t border-slate-200 dark:border-white/5">
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-2">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${trackProg}%`, backgroundColor: track.color }}
                    ></div>
                  </div>
                  
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span>{track.modules} Modules • {track.duration}</span>
                    <span className="text-brand-gold font-bold">+{track.xp} XP</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Incentive & Skill Bonus Banner */}
      <div className="rounded-xl p-4 bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <span className="mat-icon text-xl">redeem</span>
          </div>
          <div>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {t.bonusTitle}
            </span>
            <p className="font-headline font-semibold text-sm text-slate-900 dark:text-white mt-0.5">
              {t.bonusDesc}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenWallet}
          className="shrink-0 px-3.5 py-2 rounded-lg bg-brand-verified hover:opacity-90 text-white font-medium text-xs transition-opacity"
        >
          Claim Now
        </button>
      </div>

    </div>
  );
};
