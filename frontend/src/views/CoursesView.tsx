import React from 'react';
import { UserProfile, SkillTrack } from '../types';
import { SKILL_TRACKS } from '../data/skillTracks';
import { getUserTrackProgress } from '../hooks/useAuth';

interface CoursesViewProps {
  user: UserProfile;
  onSelectTrack: (track: SkillTrack) => void;
  onSpeak: (text: string) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({ user, onSelectTrack, onSpeak }) => {
  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="font-headline font-bold text-xl text-slate-900 dark:text-white">Skill Tracks Catalog</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Complete curriculum for NSQF Level 3 & 4 certification</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-brand-verified/20 text-brand-verified text-xs font-bold">
          {SKILL_TRACKS.length} Tracks Available
        </span>
      </div>

      <div className="space-y-3">
        {SKILL_TRACKS.map(track => {
          const trackProg = getUserTrackProgress(user, track.id);
          return (
            <div
              key={track.id}
              onClick={() => onSelectTrack(track)}
              className="group cursor-pointer p-4 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 hover:border-brand-primary/50 shadow-md transition-all active:scale-[0.99] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md p-2"
                  style={{ backgroundColor: track.bg, color: track.color }}
                >
                  <span className="mat-icon text-3xl">{track.icon}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-verified">{track.tag}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">{track.badge}</span>
                  </div>
                  <h3 className="font-headline font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-primary-light transition-colors">
                    {track.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{track.titleHi}</p>
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-4 self-stretch sm:self-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-white/5">
                <div className="text-left sm:text-right">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">{trackProg}% Done</span>
                  <span className="text-[11px] text-amber-500 font-medium">+{track.xp} XP</span>
                </div>
                <button className="px-3.5 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-neon-purple group-hover:brightness-110 flex items-center gap-1">
                  <span>Open SOP</span>
                  <span className="mat-icon text-sm">arrow_forward</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
