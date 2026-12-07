import React, { useEffect, useState } from 'react';
import { ProofSubmissionRecord } from '../types';
import { api } from '../services/api';
import { CameraScannerModal } from '../components/modals/CameraScannerModal';
import { triggerHaptic } from '../services/native';

interface SupervisorViewProps {
  showToast: (msg: string) => void;
}

export const SupervisorView: React.FC<SupervisorViewProps> = ({ showToast }) => {
  const [workers, setWorkers] = useState<any[]>([]);
  const [proofs, setProofs] = useState<ProofSubmissionRecord[]>([]);
  const [toolboxLogs, setToolboxLogs] = useState<any[]>([]);
  const [tab, setTab] = useState<'roster' | 'proofs' | 'toolbox'>('proofs');
  const [scannerOpen, setScannerOpen] = useState(false);

  // Morning Toolbox Talk state
  const [tbtTopic, setTbtTopic] = useState('5-Point PPE & Scaffolding Safety Check');
  const [tbtSite, setTbtSite] = useState('Metro Site Sector 4');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<Record<string, boolean>>({});
  const [tbtSubmitting, setTbtSubmitting] = useState(false);

  const loadData = () => {
    api.getSupervisorWorkers().then(res => {
      if (res.data) setWorkers(res.data);
    }).catch(() => {});

    api.getSupervisorProofs().then(res => {
      if (res.data) setProofs(res.data);
    }).catch(() => {});

    api.getToolboxTalks().then(res => {
      if (res.data) setToolboxLogs(res.data);
    }).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReview = async (proofId: string, status: 'Approved' | 'Rejected') => {
    triggerHaptic(status === 'Approved' ? 'success' : 'error');
    const res = await api.reviewProof(proofId, status);
    if (res.data?.success) {
      setProofs(prev => prev.map(p => (p.id === proofId ? { ...p, status } : p)));
      showToast(status === 'Approved' ? '✅ Proof approved & +75 XP awarded to worker!' : '❌ Proof marked rejected.');
    } else {
      showToast('⚠️ Backend offline — start backend server to review proofs.');
    }
  };

  const pendingCount = proofs.filter(p => p.status === 'Pending').length;

  return (
    <div className="space-y-5 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="mat-icon text-brand-primary text-xl">engineering</span>
            <h2 className="font-headline font-bold text-xl text-slate-900 dark:text-white">Supervisor & Contractor Portal</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Gate-pass verification, site PPE compliance & practical proof sign-off
          </p>
        </div>

        <button
          onClick={() => setScannerOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-brand-verified text-black font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 self-start sm:self-auto"
        >
          <span className="mat-icon text-base">qr_code_scanner</span>
          <span>Gate-Pass QR Scanner</span>
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Registered Workers</span>
          <span className="font-headline font-black text-xl text-slate-900 dark:text-white">{workers.length}</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Pending Site Proofs</span>
          <span className="font-headline font-black text-xl text-amber-500">{pendingCount}</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Avg Safety Score</span>
          <span className="font-headline font-black text-xl text-brand-verified">
            {workers.length > 0
              ? `${Math.round(workers.reduce((acc, w) => acc + (w.safetyScore || 95), 0) / workers.length)}%`
              : '96%'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('proofs')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'proofs'
              ? 'bg-brand-primary text-white shadow-neon-purple'
              : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          Site Photo Proofs ({proofs.length})
        </button>
        <button
          onClick={() => setTab('roster')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'roster'
              ? 'bg-brand-primary text-white shadow-neon-purple'
              : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          Worker Compliance Roster ({workers.length})
        </button>
        <button
          onClick={() => setTab('toolbox')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            tab === 'toolbox'
              ? 'bg-brand-verified text-black shadow-md'
              : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          Morning Toolbox Talk ({toolboxLogs.length})
        </button>
      </div>

      {/* Practical Proof Review Queue */}
      {tab === 'proofs' && (
        <div className="space-y-3">
          {proofs.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 text-center text-xs text-slate-500">
              No site proof submissions yet. Workers can upload photos inside any Skill Track’s <strong>Site Proof</strong> tab.
            </div>
          ) : (
            proofs.map(proof => (
              <div
                key={proof.id}
                className="p-4 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      proof.status === 'Approved'
                        ? 'bg-brand-verified/15 text-brand-verified'
                        : proof.status === 'Rejected'
                        ? 'bg-red-500/15 text-red-500'
                        : 'bg-amber-500/15 text-amber-500'
                    }`}>
                      {proof.status}
                    </span>
                    <h4 className="font-headline font-bold text-sm mt-1">{proof.trackTitle}</h4>
                    <p className="text-xs text-slate-500">
                      Worker: <strong>{proof.user?.name || 'Worker'}</strong> ({proof.user?.trade}) • {proof.user?.idNumber}
                    </p>
                    {proof.notes && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">“{proof.notes}”</p>}
                  </div>
                  {proof.imageData && (
                    <img
                      src={
                        proof.imageData.startsWith('/uploads')
                          ? `${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace('/api/v1', '')}${proof.imageData}`
                          : proof.imageData
                      }
                      alt="Site proof"
                      className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-white/10 shrink-0"
                    />
                  )}
                </div>

                {proof.status === 'Pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(proof.id, 'Approved')}
                      className="flex-1 py-2 rounded-xl bg-brand-verified text-black font-bold text-xs"
                    >
                      Approve (+75 XP)
                    </button>
                    <button
                      onClick={() => handleReview(proof.id, 'Rejected')}
                      className="py-2 px-4 rounded-xl bg-red-500/15 text-red-500 font-bold text-xs"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Worker Roster */}
      {tab === 'roster' && (
        <div className="space-y-2.5">
          {workers.map(w => (
            <div
              key={w.id}
              className="p-3.5 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/20 text-brand-primary font-bold text-xs flex items-center justify-center">
                  {w.initials}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-headline font-bold text-sm">{w.name}</h4>
                    {w.kycVerified && <span className="mat-icon text-xs text-brand-verified" title="e-Shram KYC Verified">verified</span>}
                  </div>
                  <p className="text-[11px] text-slate-500">{w.trade} • {w.idNumber} • {w.city}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-brand-verified block">{w.safetyScore}% Safe</span>
                <span className="text-[10px] text-slate-400">{w.xp} XP • {w.badgesCount} Badges</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Morning Toolbox Talk Batch Attendance */}
      {tab === 'toolbox' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 space-y-3">
            <h3 className="font-headline font-bold text-sm">Log 5-Minute Morning Toolbox Talk</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={tbtTopic}
                onChange={(e) => setTbtTopic(e.target.value)}
                placeholder="Safety Briefing Topic"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
              />
              <input
                type="text"
                value={tbtSite}
                onChange={(e) => setTbtSite(e.target.value)}
                placeholder="Site Location"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
              />
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              <span className="text-[11px] font-bold text-slate-500">Select Attending Crew Members:</span>
              {workers.map(w => (
                <label
                  key={w.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!selectedWorkerIds[w.idNumber]}
                      onChange={() =>
                        setSelectedWorkerIds(prev => ({ ...prev, [w.idNumber]: !prev[w.idNumber] }))
                      }
                      className="w-4 h-4 accent-brand-verified"
                    />
                    <span className="font-bold">{w.name}</span>
                    <span className="text-slate-400">({w.trade})</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">{w.idNumber}</span>
                </label>
              ))}
            </div>

            <button
              type="button"
              disabled={tbtSubmitting}
              onClick={async () => {
                const chosen = Object.keys(selectedWorkerIds).filter(k => selectedWorkerIds[k]);
                if (chosen.length === 0) {
                  showToast('⚠️ Select at least 1 worker to log Toolbox Talk attendance');
                  return;
                }
                setTbtSubmitting(true);
                const res = await api.logToolboxTalk({
                  topic: tbtTopic,
                  siteLocation: tbtSite,
                  workerIds: chosen
                });
                setTbtSubmitting(false);
                if (res.data?.success) {
                  triggerHaptic('success');
                  setToolboxLogs(prev => [res.data!.log, ...prev]);
                  setSelectedWorkerIds({});
                  showToast(`✅ Toolbox Talk logged for ${chosen.length} workers!`);
                } else {
                  showToast('⚠️ Backend offline — unable to save Toolbox Talk');
                }
              }}
              className="w-full py-2.5 rounded-xl bg-brand-verified text-black font-bold text-xs shadow-md"
            >
              {tbtSubmitting ? 'Logging...' : 'Log Crew Attendance ✓'}
            </button>
          </div>

          {toolboxLogs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recent Crew Briefings</h4>
              {toolboxLogs.map((log, i) => (
                <div
                  key={log.id || i}
                  className="p-3 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold block">{log.topic}</span>
                    <span className="text-[11px] text-slate-500">{log.siteLocation}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-brand-verified/15 text-brand-verified font-bold text-[11px]">
                    {log.workerCount} Workers
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <CameraScannerModal isOpen={scannerOpen} onClose={() => setScannerOpen(false)} showToast={showToast} />
    </div>
  );
};
