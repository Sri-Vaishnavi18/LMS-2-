import React from 'react';
import { UserProfile } from '../../types';
import { TRADES } from '../../data/trades';
import { saveUserToDB } from '../../hooks/useAuth';
import { api } from '../../services/api';
import { enqueueSyncAction } from '../../services/syncQueue';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: string;
  setLang: (lang: string) => void;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  showToast: (msg: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  user,
  setUser,
  showToast
}) => {
  if (!isOpen) return null;

  const handleSelectTrade = (tradeId: string) => {
    const tradeObj = TRADES.find(t => t.id === tradeId);
    if (tradeObj) {
      setUser(prev => {
        const updated = {
          ...prev,
          trade: tradeObj.name,
          tradeId: tradeObj.id
        };
        saveUserToDB(updated);
        return updated;
      });

      api.updateProfile({ trade: tradeObj.name, tradeId: tradeObj.id }).then(res => {
        if (res.isOffline) {
          enqueueSyncAction('profileUpdate', { trade: tradeObj.name, tradeId: tradeObj.id });
        }
      }).catch(() => {
        enqueueSyncAction('profileUpdate', { trade: tradeObj.name, tradeId: tradeObj.id });
      });

      showToast(`Selected trade: ${tradeObj.name}`);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select Primary Trade"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 dark:bg-black/85 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#161724] border border-slate-200 dark:border-white/15 p-5 sm:p-6 text-slate-900 dark:text-white shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar space-y-4">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary">Profile Preferences</span>
            <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-white">Select Primary Trade</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300">
            <span className="mat-icon text-base">close</span>
          </button>
        </div>

        <div className="space-y-2">
          {TRADES.map(tr => (
            <div
              key={tr.id}
              onClick={() => handleSelectTrade(tr.id)}
              className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                user.tradeId === tr.id
                  ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-bold'
                  : 'bg-slate-50 dark:bg-surface-dark-card border-slate-200 dark:border-white/10 text-slate-800 dark:text-white hover:border-brand-primary/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: tr.bg, color: tr.color }}
                >
                  <span className="mat-icon text-2xl">{tr.icon}</span>
                </div>
                <div>
                  <h4 className="font-headline font-bold text-sm">{tr.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tr.native}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-brand-verified">{tr.jobs}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
