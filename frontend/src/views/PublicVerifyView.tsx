import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

interface PublicVerifyViewProps {
  idNumber: string;
  onGoToLogin: () => void;
}

export const PublicVerifyView: React.FC<PublicVerifyViewProps> = ({ idNumber, onGoToLogin }) => {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api.verifyPassport(idNumber)
      .then(res => {
        if (res.data?.valid) {
          setResult(res.data);
          setError(null);
        } else {
          setError(res.error || res.data?.error || `No verified Skill Passport found for ${idNumber}`);
        }
      })
      .catch(() => {
        setError('Unable to reach verification server. Please check connection.');
      })
      .finally(() => setLoading(false));
  }, [idNumber]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-surface-dark-base text-slate-900 dark:text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#161724] border border-slate-200 dark:border-white/15 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="mat-icon text-brand-verified text-2xl">verified_user</span>
            <div>
              <h1 className="font-headline font-black text-base">Skill Passport Verification</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Zero-Login Employer & Site Gate Check</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-brand-primary/15 text-brand-primary font-bold text-[10px]">
            LMS PUBLIC
          </span>
        </div>

        {loading && (
          <div className="py-10 text-center space-y-2 text-slate-500 text-xs">
            <span className="mat-icon text-3xl animate-spin text-brand-primary">sync</span>
            <p>Verifying cryptographic credential for {idNumber}...</p>
          </div>
        )}

        {!loading && error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <span className="mat-icon text-lg">gpp_bad</span>
              <span>Verification Failed</span>
            </div>
            <p>{error}</p>
          </div>
        )}

        {!loading && result && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-indigo-950 text-white border border-brand-verified/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-md bg-brand-verified text-black text-[10px] font-black uppercase">
                  GENUINE • {result.cryptographicallySigned ? 'SIGNED JWS' : 'VERIFIED'}
                </span>
                <span className="font-mono text-xs text-brand-verified">{result.idNumber}</span>
              </div>

              <div>
                <h2 className="font-headline font-black text-2xl">{result.name}</h2>
                <p className="text-xs text-indigo-300 font-semibold mt-0.5">
                  {result.trade} • {result.level || 'NSQF Certified'}
                </p>
                {result.city && <p className="text-[11px] text-slate-400 mt-0.5">📍 {result.city}</p>}
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block">Safety</span>
                  <span className="font-bold text-sm text-brand-verified">{result.safetyScore}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">XP</span>
                  <span className="font-bold text-sm">{result.xp}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">e-Shram KYC</span>
                  <span className="font-bold text-sm">{result.kycVerified ? '✓ Linked' : 'Pending'}</span>
                </div>
              </div>
            </div>

            {Array.isArray(result.certifiedBadges) && result.certifiedBadges.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Certified Badges ({result.certifiedBadges.length})
                </h3>
                <div className="space-y-1.5">
                  {result.certifiedBadges.map((b: any, i: number) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs"
                    >
                      <span className="font-bold">{b.name}</span>
                      <span className="text-[10px] font-mono text-brand-verified">{b.level} • {b.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              Issued by {result.issuer}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onGoToLogin}
          className="w-full py-3 rounded-2xl bg-brand-primary text-white font-headline font-bold text-xs shadow-neon-purple"
        >
          Open LMS Worker Portal →
        </button>
      </div>
    </div>
  );
};
