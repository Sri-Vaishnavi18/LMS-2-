import React, { useState } from 'react';
import { triggerHaptic } from '../../services/native';

interface WorkerToolkitModalProps {
  isOpen: boolean;
  onClose: () => void;
  t?: Record<string, string>;
}

export const WorkerToolkitModal: React.FC<WorkerToolkitModalProps> = ({ isOpen, onClose, t }) => {
  const [tab, setTab] = useState<'wage' | 'sos'>('wage');

  // Wage & Overtime Calculator State
  const [dailyWage, setDailyWage] = useState<number>(650);
  const [daysWorked, setDaysWorked] = useState<number>(26);
  const [overtimeHours, setOvertimeHours] = useState<number>(12);
  const [includePfEsic, setIncludePfEsic] = useState<boolean>(true);

  if (!isOpen) return null;

  const basePay = Math.round(dailyWage * daysWorked);
  const hourlyRate = dailyWage / 8;
  const overtimePay = Math.round(overtimeHours * hourlyRate * 2); // Indian Factory/Labour Act 2x OT rule
  const grossPay = basePay + overtimePay;

  const epfDeduction = includePfEsic ? Math.round(basePay * 0.12) : 0; // 12% Employee EPF
  const esicDeduction = includePfEsic && grossPay <= 21000 ? Math.round(grossPay * 0.0075) : 0; // 0.75% ESIC if <= ₹21,000
  const netPay = grossPay - epfDeduction - esicDeduction;

  const sosContacts = [
    {
      number: '108',
      title: 'Site Medical Ambulance',
      desc: 'Free 24x7 emergency medical ambulance across India',
      icon: 'ambulance',
      color: 'text-red-500 bg-red-500/15 border-red-500/30'
    },
    {
      number: '112',
      title: 'National Emergency (Police / Fire)',
      desc: 'Immediate rescue for electrical shock, fire, or site collapse',
      icon: 'emergency',
      color: 'text-orange-500 bg-orange-500/15 border-orange-500/30'
    },
    {
      number: '14434',
      title: 'Shramik / Labour Helpline (e-Shram)',
      desc: 'Report unpaid wages, PF issues, or unsafe site conditions',
      icon: 'gavel',
      color: 'text-brand-primary bg-brand-primary/15 border-brand-primary/30'
    },
    {
      number: '1930',
      title: 'UPI & Cyber Fraud Helpline',
      desc: 'Report fake job scams or OTP fraud immediately',
      icon: 'security',
      color: 'text-brand-verified bg-brand-verified/15 border-brand-verified/30'
    }
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Worker Utility Toolkit"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 dark:bg-black/85 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#161724] border border-slate-200 dark:border-white/15 p-5 sm:p-6 text-slate-900 dark:text-white shadow-2xl max-h-[92vh] overflow-y-auto no-scrollbar space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-verified">Worker Utility Toolkit</span>
            <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-white">
              {t?.toolkitBtn || 'Wage Calc & Site Safety SOS'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300"
          >
            <span className="mat-icon text-base">close</span>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
          <button
            onClick={() => { triggerHaptic('light'); setTab('wage'); }}
            className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
              tab === 'wage'
                ? 'bg-brand-primary text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">calculate</span>
            <span>{t?.wageCalcTitle || 'Wage & OT Calculator'}</span>
          </button>
          <button
            onClick={() => { triggerHaptic('light'); setTab('sos'); }}
            className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
              tab === 'sos'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">sos</span>
            <span>{t?.sosTitle || 'Site Safety SOS'}</span>
          </button>
        </div>

        {/* TAB 1: WAGE, 2X OT & PF/ESIC CALCULATOR */}
        {tab === 'wage' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Daily Wage (₹)</label>
                <input
                  type="number"
                  min={100}
                  max={5000}
                  value={dailyWage}
                  onChange={(e) => setDailyWage(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono font-bold focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Days Worked</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={daysWorked}
                  onChange={(e) => setDaysWorked(Math.min(31, Math.max(0, Number(e.target.value))))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono font-bold focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Overtime (Hrs)</label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={overtimeHours}
                  onChange={(e) => setOvertimeHours(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono font-bold focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={includePfEsic}
                onChange={(e) => setIncludePfEsic(e.target.checked)}
                className="w-4 h-4 accent-brand-primary rounded"
              />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Include Statutory EPF (12%) & ESIC (0.75% if ≤ ₹21,000)
              </span>
            </label>

            {/* Result Breakdown */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white border border-white/15 space-y-2.5">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Base Pay ({daysWorked} days × ₹{dailyWage})</span>
                <span className="font-mono font-bold">₹{basePay.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs text-brand-verified">
                <span>2× Overtime Pay ({overtimeHours} hrs @ ₹{Math.round(hourlyRate * 2)}/hr)</span>
                <span className="font-mono font-bold">+ ₹{overtimePay.toLocaleString('en-IN')}</span>
              </div>
              {includePfEsic && (
                <>
                  <div className="flex justify-between text-xs text-amber-300">
                    <span>EPF Employee Contribution (12%)</span>
                    <span className="font-mono">- ₹{epfDeduction.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-amber-300">
                    <span>ESIC Medical Insurance (0.75%)</span>
                    <span className="font-mono">- ₹{esicDeduction.toLocaleString('en-IN')}</span>
                  </div>
                </>
              )}
              <div className="pt-2.5 border-t border-white/15 flex items-center justify-between">
                <span className="font-headline font-bold text-sm">Expected Take-Home Pay</span>
                <span className="font-headline font-black text-2xl text-brand-verified">
                  ₹{netPay.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              ℹ️ Under Indian Labour Law, overtime beyond 8 hours/day must be paid at <strong>2× normal hourly rate</strong>.
            </p>
          </div>
        )}

        {/* TAB 2: SITE SAFETY SOS */}
        {tab === 'sos' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tap any helpline below to place an immediate emergency call from your mobile phone:
            </p>
            {sosContacts.map(item => (
              <a
                key={item.number}
                href={`tel:${item.number}`}
                onClick={() => triggerHaptic('heavy')}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all hover:scale-[1.01] ${item.color}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white/80 dark:bg-black/30 flex items-center justify-center shrink-0">
                    <span className="mat-icon text-2xl">{item.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-white">{item.title}</h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{item.desc}</p>
                  </div>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 font-mono font-black text-sm shrink-0 flex items-center gap-1">
                  <span className="mat-icon text-sm">call</span>
                  <span>{item.number}</span>
                </div>
              </a>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
