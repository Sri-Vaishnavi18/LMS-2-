import React, { useEffect, useState } from 'react';
import { UserProfile, SkillTrack } from '../types';
import { SKILL_TRACKS } from '../data/skillTracks';
import { getUserTrackProgress } from '../hooks/useAuth';
import { api } from '../services/api';
import { cacheGet, cacheSet } from '../services/offlineCache';

interface CoursesViewProps {
  user: UserProfile;
  onSelectTrack: (track: SkillTrack) => void;
  onSpeak: (text: string) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({ user, onSelectTrack }) => {
  const [tracks, setTracks] = useState<SkillTrack[]>(SKILL_TRACKS);

  useEffect(() => {
    cacheGet<SkillTrack[]>('offline_tracks').then(cached => {
      if (cached && cached.length > 0) {
        const roleFiltered = cached.filter(
          tr => !tr.tradeId || tr.tradeId === 'all' || tr.tradeId === user.tradeId || user.role === 'admin'
        );
        setTracks(roleFiltered.length > 0 ? roleFiltered : cached);
      }
    });

    api.getTracks().then(res => {
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        cacheSet('offline_tracks', res.data);
        // Filter/prioritize tracks matching user's trade or universal ('all')
        const roleFiltered = res.data.filter(
          tr => !tr.tradeId || tr.tradeId === 'all' || tr.tradeId === user.tradeId || user.role === 'admin'
        );
        setTracks(roleFiltered.length > 0 ? roleFiltered : res.data);
      }
    }).catch(() => {});
  }, [user.tradeId, user.role]);

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="font-headline font-bold text-xl text-slate-900 dark:text-white">Skill Tracks Catalog</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Curriculum for {user.trade} • NSQF Level 3 & 4 certification
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-brand-verified/20 text-brand-verified text-xs font-bold tabular-nums">
          {tracks.length} Tracks Available
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {tracks.map(track => {
          const trackProg = getUserTrackProgress(user, track.id);
          return (
            <div
              key={track.id}
              onClick={() => onSelectTrack(track)}
              className="group cursor-pointer p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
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
                <button className="px-3.5 py-2 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white text-xs font-medium transition-colors flex items-center gap-1">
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
