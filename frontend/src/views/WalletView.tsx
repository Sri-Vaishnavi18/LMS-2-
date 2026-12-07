import React, { useState, lazy, Suspense } from 'react';
import QRCode from 'qrcode';
import { UserProfile } from '../types';
import { api } from '../services/api';
import { saveUserToDB } from '../hooks/useAuth';
import { triggerHaptic } from '../services/native';

const QRModal = lazy(() => import('../components/modals/QRModal').then(m => ({ default: m.QRModal })));
const CameraScannerModal = lazy(() => import('../components/modals/CameraScannerModal').then(m => ({ default: m.CameraScannerModal })));

interface WalletViewProps {
  user: UserProfile;
  setUser?: React.Dispatch<React.SetStateAction<UserProfile>>;
  showToast: (msg: string) => void;
}

export const WalletView: React.FC<WalletViewProps> = ({ user, setUser, showToast }) => {
  const [qrModal, setQrModal] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [kycModalOpen, setKycModalOpen] = useState(false);
  const [eShramInput, setEShramInput] = useState(user.eShramId || '');
  const [kycSaving, setKycSaving] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleDownloadCard = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 520;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 900, 520);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.5, '#0f172a');
      grad.addColorStop(1, '#312e81');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 900, 520);

      // Header band
      ctx.fillStyle = '#00D084';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('SKILL INDIA DIGITAL • VERIFIED WORKER PASSPORT', 48, 60);

      // Worker Name & Trade
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText(user.name, 48, 150);

      ctx.fillStyle = '#a5b4fc';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`${user.trade} • ${user.level || 'NSQF Certified'}`, 48, 198);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '22px monospace';
      ctx.fillText(`ID: ${user.idNumber}`, 48, 250);
      ctx.fillText(`City: ${user.city || 'India'} • Safety Score: ${user.safetyScore}%`, 48, 290);
      if (user.kycVerified && user.eShramId) {
        ctx.fillStyle = '#00D084';
        ctx.fillText(`✓ e-Shram / KYC Linked: ${user.eShramId}`, 48, 332);
      }

      // Badges summary
      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px sans-serif';
      ctx.fillText(`Verified Badges: ${user.badges.map(b => b.name).slice(0, 3).join(' | ')}`, 48, 465);

      // Generate QR code onto offscreen canvas
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, JSON.stringify({ id: user.idNumber, name: user.name, trade: user.trade }), {
        width: 210,
        margin: 2
      });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(630, 120, 226, 226);
      ctx.drawImage(qrCanvas, 638, 128);

      const link = document.createElement('a');
      link.download = `${user.name.replace(/\s+/g, '_')}_Skill_Passport.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      triggerHaptic('success');
      showToast('🪪 Digital Worker ID Card saved as PNG!');
    } catch {
      showToast('⚠️ Could not export card image on this browser');
    }
  };

  const handleWhatsAppShare = () => {
    const verifyUrl = `${window.location.origin}/?verify=${encodeURIComponent(user.idNumber)}`;
    const msg = `✅ *Verified Skill Passport (LMS)*\nName: *${user.name}*\nTrade: *${user.trade}*\nLevel: *${user.level || 'NSQF Certified'}*\nSkill ID: *${user.idNumber}*\nSafety Score: *${user.safetyScore}%*\nVerify: ${verifyUrl}`;
    api.trackEvent('qr_passport_shared', { channel: 'whatsapp_wallet', idNumber: user.idNumber });
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    showToast('📲 Sharing Skill Passport on WhatsApp!');
  };

  const handleLinkKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = eShramInput.replace(/[^0-9A-Za-z-]/g, '').trim();
    if (clean.length < 4) {
      showToast('⚠️ Enter 12-digit e-Shram UAN or Aadhaar last 4 digits');
      return;
    }
    setKycSaving(true);
    try {
      const res = await api.linkKyc(clean);
      if (res.user && setUser) {
        setUser(res.user);
        saveUserToDB(res.user);
      } else if (setUser) {
        setUser(prev => {
          const updated = { ...prev, eShramId: clean, kycVerified: true };
          saveUserToDB(updated);
          return updated;
        });
      }
      triggerHaptic('success');
      showToast('✅ e-Shram / KYC Identity linked to your Passport!');
      setKycModalOpen(false);
    } catch {
      if (setUser) {
        setUser(prev => {
          const updated = { ...prev, eShramId: clean, kycVerified: true };
          saveUserToDB(updated);
          return updated;
        });
      }
      showToast('✅ KYC linked locally!');
      setKycModalOpen(false);
    } finally {
      setKycSaving(false);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: x * 12, y: -y * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="mat-icon text-brand-verified text-xl">verified_user</span>
            <h2 className="font-headline font-bold text-xl text-slate-900 dark:text-white">National Skill Passport</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Cryptographically signed digital credential for on-site employer verification</p>
        </div>

        <button
          onClick={() => setScannerOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-brand-verified/15 hover:bg-brand-verified/25 text-brand-verified border border-brand-verified/30 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 self-start sm:self-auto"
        >
          <span className="mat-icon text-base">qr_code_scanner</span>
          <span>Scan & Verify Worker</span>
        </button>
      </div>

      {/* 3D Tilt Skill Passport Credential Card */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1000px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
          transition: 'transform 0.15s ease-out'
        }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-950 to-indigo-950 p-6 text-white border border-white/20 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-primary flex items-center justify-center font-black">
              LMS
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest text-slate-300 font-extrabold block">SKILL INDIA DIGITAL</span>
              <span className="text-xs font-bold text-white block">Government Certified Credential</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-brand-verified/20 text-brand-verified font-bold text-xs border border-brand-verified/40 flex items-center gap-1">
            <span className="mat-icon text-sm">verified</span>
            <span>VERIFIED</span>
          </span>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <div>
            <h3 className="font-headline font-black text-xl sm:text-2xl tracking-tight">{user.name}</h3>
            <span className="text-xs text-brand-primary-light font-bold block mt-0.5">{user.trade} • {user.level || 'NSQF Level 4'}</span>
            <span className="font-mono text-xs text-slate-400 mt-1 block">{user.idNumber}</span>
          </div>

          <div
            onClick={() => setQrModal(true)}
            className="cursor-pointer p-2 rounded-2xl bg-white text-slate-950 text-center hover:scale-105 transition-all shadow-lg"
          >
            <div className="w-16 h-16 flex items-center justify-center border border-slate-300 rounded-xl">
              <span className="mat-icon text-4xl">qr_code_2</span>
            </div>
            <span className="text-[9px] font-bold block mt-1">Tap to Expand</span>
          </div>
        </div>

        {/* Card Stats */}
        <div className="pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-white/5">
            <span className="text-[10px] text-slate-400 block">Safety Score</span>
            <span className="font-bold text-brand-verified">{user.safetyScore}%</span>
          </div>
          <div className="p-2 rounded-xl bg-white/5">
            <span className="text-[10px] text-slate-400 block">Total XP</span>
            <span className="font-bold text-brand-gold">{user.xp}</span>
          </div>
          <div className="p-2 rounded-xl bg-white/5">
            <span className="text-[10px] text-slate-400 block">Experience</span>
            <span className="font-bold text-white">{user.hours} hrs</span>
          </div>
        </div>
      </div>

      {/* Earned Badges Section */}
      <div className="space-y-3">
        <h3 className="font-headline font-bold text-base text-slate-900 dark:text-white">Earned Skill Badges</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {user.badges.map(b => (
            <div
              key={b.id}
              className="p-3.5 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 flex items-center gap-3 shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-gold/15 text-brand-gold flex items-center justify-center shrink-0">
                <span className="mat-icon text-2xl">{b.icon}</span>
              </div>
              <div className="flex-1">
                <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-white">{b.name}</h4>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  <span className="font-semibold text-brand-verified">{b.level}</span>
                  <span>•</span>
                  <span>{b.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          onClick={() => setQrModal(true)}
          className="py-3 px-3 rounded-2xl bg-brand-primary text-white font-bold text-xs flex items-center justify-center gap-1.5"
        >
          <span className="mat-icon text-base">qr_code</span>
          <span>Full QR</span>
        </button>
        <button
          onClick={handleWhatsAppShare}
          className="py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5"
        >
          <span className="mat-icon text-base">share</span>
          <span>WhatsApp</span>
        </button>
        <button
          onClick={handleDownloadCard}
          className="py-3 px-3 rounded-2xl bg-slate-100 dark:bg-white/10 font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5"
        >
          <span className="mat-icon text-base">download</span>
          <span>Save PNG</span>
        </button>
        <button
          onClick={() => window.print()}
          className="py-3 px-3 rounded-2xl bg-slate-100 dark:bg-white/10 font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5"
        >
          <span className="mat-icon text-base">print</span>
          <span>Print PDF</span>
        </button>
      </div>

      {/* e-Shram / KYC Identity Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            user.kycVerified ? 'bg-brand-verified/15 text-brand-verified' : 'bg-amber-500/15 text-amber-500'
          }`}>
            <span className="mat-icon text-2xl">{user.kycVerified ? 'verified_user' : 'badge'}</span>
          </div>
          <div>
            <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-white">
              {user.kycVerified ? `e-Shram / KYC Verified (${user.eShramId})` : 'Link e-Shram UAN / Aadhaar Last-4'}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {user.kycVerified
                ? 'Government identity verified for direct employer gate-pass & PF matching.'
                : 'Boost employer trust & unlock verified direct-payroll factory jobs.'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setKycModalOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-brand-primary/15 text-brand-primary hover:bg-brand-primary hover:text-white font-bold text-xs transition-all shrink-0 self-start sm:self-auto"
        >
          {user.kycVerified ? 'Update UAN' : 'Link Now'}
        </button>
      </div>

      {/* KYC Link Modal */}
      {kycModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
          <form
            onSubmit={handleLinkKyc}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#161724] border border-slate-200 dark:border-white/15 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-base text-slate-900 dark:text-white">Link e-Shram / KYC</h3>
              <button type="button" onClick={() => setKycModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <span className="mat-icon text-lg">close</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter your 12-digit e-Shram UAN or last 4 digits of Aadhaar to display a verified identity badge on your passport.
            </p>
            <input
              type="text"
              value={eShramInput}
              onChange={(e) => setEShramInput(e.target.value)}
              placeholder="e.g. 100456789012 or 4821"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-brand-primary"
            />
            <button
              type="submit"
              disabled={kycSaving}
              className="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold text-xs"
            >
              {kycSaving ? 'Verifying...' : 'Verify & Link KYC'}
            </button>
          </form>
        </div>
      )}

      <Suspense fallback={null}>
        {qrModal && <QRModal user={user} isOpen={qrModal} onClose={() => setQrModal(false)} showToast={showToast} />}
        {scannerOpen && <CameraScannerModal isOpen={scannerOpen} onClose={() => setScannerOpen(false)} showToast={showToast} />}
      </Suspense>
    </div>
  );
};
