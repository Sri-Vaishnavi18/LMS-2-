import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { UserProfile } from '../../types';
import { api } from '../../services/api';

interface QRModalProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  showToast: (msg: string) => void;
}

export const QRModal: React.FC<QRModalProps> = ({ user, isOpen, onClose, showToast }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isSigned, setIsSigned] = useState(false);

  const publicVerifyUrl = `${window.location.origin}/?verify=${encodeURIComponent(user.idNumber)}`;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    let active = true;
    (async () => {
      let qrPayload = publicVerifyUrl;
      try {
        const signRes = await api.signPassport(user.idNumber);
        if (signRes.data?.token && active) {
          setIsSigned(true);
          qrPayload = JSON.stringify({
            id: user.idNumber,
            token: signRes.data.token,
            verifyUrl: publicVerifyUrl
          });
        }
      } catch {
        setIsSigned(false);
      }

      if (!active) return;
      QRCode.toDataURL(qrPayload, {
        width: 240,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' }
      })
        .then(url => active && setQrDataUrl(url))
        .catch(() => active && setQrDataUrl(''));
    })();

    return () => {
      active = false;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, user.idNumber, publicVerifyUrl, onClose]);

  if (!isOpen) return null;

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(`${user.name} (${user.trade}) • ID: ${user.idNumber} • Verify: ${publicVerifyUrl}`);
    } catch {}
    api.trackEvent('qr_passport_shared', { channel: 'copy_link', idNumber: user.idNumber });
    showToast('📋 Public verification link copied to clipboard!');
  };

  const handleWhatsAppShare = () => {
    const msg = `✅ *Verified Skill Passport (LMS)*\nName: *${user.name}*\nTrade: *${user.trade}*\nLevel: *${user.level || 'NSQF Certified'}*\nSkill ID: *${user.idNumber}*\nSafety Score: *${user.safetyScore}%*\nVerify Online: ${publicVerifyUrl}`;
    api.trackEvent('qr_passport_shared', { channel: 'whatsapp', idNumber: user.idNumber });
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    showToast('📲 Opening WhatsApp to share Skill Passport!');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QR Code Skill Passport"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 dark:bg-black/85 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-sm rounded-3xl bg-white dark:bg-[#161724] border border-slate-200 dark:border-white/15 p-6 text-center text-slate-900 dark:text-white shadow-2xl space-y-4">
        
        <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-white/10">
          <div className="text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-verified">
              {isSigned ? 'Cryptographically Signed JWS' : 'Offline-Ready Credential'}
            </span>
            <h3 className="font-headline font-bold text-base text-slate-900 dark:text-white">QR Code Passport</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close QR Passport modal"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300"
          >
            <span className="mat-icon text-base">close</span>
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-inner flex flex-col items-center justify-center">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Verified Skill QR" className="w-48 h-48 object-contain" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-slate-400 text-xs">Generating QR...</div>
          )}
          <span className="font-mono text-xs font-bold text-slate-800 mt-2">{user.idNumber}</span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Generated offline on-device. Scan on-site by any contractor or safety engineer to verify your NSQF certification.
        </p>

        <div className="flex flex-col gap-2">
          <button
            onClick={handleWhatsAppShare}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md"
          >
            <span className="mat-icon text-base">share</span>
            <span>Share on WhatsApp</span>
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="flex-1 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-neon-purple"
            >
              Copy Link
            </button>
            <button
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
