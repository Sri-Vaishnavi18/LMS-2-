import React, { useState, useEffect } from 'react';
import { JobOpportunity, UserProfile } from '../types';
import { JOBS_DATA } from '../data/jobs';
import { api } from '../services/api';
import { enqueueSyncAction } from '../services/syncQueue';
import { triggerHaptic } from '../services/native';

interface JobsViewProps {
  user?: UserProfile;
  onAwardXP: (amount: number) => void;
  showToast: (msg: string) => void;
}

export const JobsView: React.FC<JobsViewProps> = ({ user, showToast }) => {
  const storageKey = `LMS_APPLIED_JOBS_V1_${user?.phone || 'guest'}`;
  const [jobs, setJobs] = useState<JobOpportunity[]>(JOBS_DATA);
  const [filterMode, setFilterMode] = useState<'matched' | 'all'>('matched');
  const [appliedJobs, setAppliedJobs] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setAppliedJobs(raw ? JSON.parse(raw) : {});
    } catch {
      setAppliedJobs({});
    }
  }, [storageKey]);

  useEffect(() => {
    // Load dynamic trade-matched jobs from backend, fallback to local JOBS_DATA
    api.getJobs(user?.tradeId, user?.city).then(res => {
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setJobs(res.data);
      } else {
        // Local trade matching fallback
        const localScored = JOBS_DATA.map(j => ({
          ...j,
          isTradeMatch: !user?.tradeId || j.tradeId === user.tradeId || j.tradeId === 'all'
        })).sort((a, b) => Number(b.isTradeMatch) - Number(a.isTradeMatch) || b.verifiedMatch - a.verifiedMatch);
        setJobs(localScored);
      }
    }).catch(() => {});

    // Load persisted job applications
    api.getMyApplications().then(res => {
      if (res.data && Array.isArray(res.data)) {
        const mapped: Record<string, string> = {};
        for (const app of res.data) {
          mapped[app.jobId] = app.status || 'Applied';
        }
        setAppliedJobs(prev => {
          const merged = { ...prev, ...mapped };
          localStorage.setItem(storageKey, JSON.stringify(merged));
          return merged;
        });
      }
    }).catch(() => {});
  }, [user?.tradeId, user?.city, storageKey]);

  const handleApply = async (jobId: string, company: string) => {
    triggerHaptic('success');
    setAppliedJobs(prev => {
      const updated = { ...prev, [jobId]: 'Applied' };
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });

    try {
      const res = await api.applyJob(jobId);
      if (res.data?.success) {
        api.trackEvent('job_applied_verified', { jobId, company });
        showToast(res.data.message || `🎉 Application saved for ${company}!`);
        return;
      }
      if (res.isOffline) {
        enqueueSyncAction('jobApply', { jobId });
        showToast(`📦 Application to ${company} saved offline — will sync when online!`);
        return;
      }
    } catch {
      enqueueSyncAction('jobApply', { jobId });
    }

    showToast(`🎉 Application saved for ${company} with verified Skill Passport!`);
  };

  const displayedJobs = filterMode === 'matched' && user?.tradeId
    ? jobs.filter(j => j.tradeId === user.tradeId || j.tradeId === 'all' || j.isTradeMatch)
    : jobs;

  const finalJobs = displayedJobs.length > 0 ? displayedJobs : jobs;

  return (
    <div className="space-y-4 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <h2 className="font-headline font-bold text-xl text-slate-900 dark:text-white">Verified Worker Jobs</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Exclusive +35% wage boost openings matched for {user?.trade || 'Certified Workers'}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-brand-gold/20 text-brand-gold text-xs font-bold self-start sm:self-auto">
          +35% Wage Boost
        </span>
      </div>

      {/* Trade Filter Tabs */}
      <div className="flex gap-2 px-1">
        <button
          onClick={() => setFilterMode('matched')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            filterMode === 'matched'
              ? 'bg-brand-primary text-white'
              : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300'
          }`}
        >
          Matched for {user?.trade || 'My Trade'}
        </button>
        <button
          onClick={() => setFilterMode('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            filterMode === 'all'
              ? 'bg-brand-primary text-white'
              : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300'
          }`}
        >
          All Verified Jobs ({jobs.length})
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {finalJobs.map(job => {
          const status = appliedJobs[job.id];
          return (
            <div
              key={job.id}
              className="p-4 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 shadow-sm hover:border-brand-primary/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-verified/15 text-brand-verified">
                    {job.verifiedMatch}% Skill Match
                  </span>
                  {job.isTradeMatch && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-primary/15 text-brand-primary">
                      Trade Match
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-slate-400">{job.openings}</span>
                </div>
                <h3 className="font-headline font-bold text-base text-slate-900 dark:text-white">{job.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  🏢 {job.company} • 📍 {job.location}
                </p>
                <div className="flex items-center gap-2 text-xs font-semibold text-brand-gold">
                  <span>💰 {job.salary}</span>
                  <span>•</span>
                  <span className="text-slate-400">{job.type}</span>
                </div>
              </div>

              <button
                onClick={() => handleApply(job.id, job.company)}
                disabled={!!status}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 transition-all ${
                  status
                    ? 'bg-brand-verified/20 text-brand-verified border border-brand-verified/40 cursor-default'
                    : 'bg-brand-primary hover:bg-brand-primary-light text-white active:scale-95'
                }`}
              >
                <span>{status ? `${status} ✓` : '1-Tap Apply'}</span>
                {!status && <span className="mat-icon text-sm">send</span>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
