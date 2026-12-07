import React, { useState, useEffect, useRef } from 'react';
import jsQR from 'jsqr';
import { api } from '../../services/api';
import { triggerHaptic } from '../../services/native';

interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast: (msg: string) => void;
}

export const CameraScannerModal: React.FC<CameraScannerModalProps> = ({
  isOpen,
  onClose,
  showToast
}) => {
  const [manualCode, setManualCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setVerificationResult(null);
      setManualCode('');
      setCameraError(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    startCamera();
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      stopCamera();
    };
  }, [isOpen, onClose]);

  const extractPayload = (rawText: string): { id: string; token?: string } => {
    const trimmed = rawText.trim();
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && (parsed.id || parsed.token)) {
        return { id: String(parsed.id || ''), token: parsed.token };
      }
    } catch {}
    const match = trimmed.match(/#?LMS-IND-\d+/i);
    if (match) {
      return { id: match[0].startsWith('#') ? match[0] : `#${match[0]}` };
    }
    if (trimmed.includes('verify=')) {
      const seg = trimmed.split('verify=').pop()?.split('&')[0] || '';
      return { id: decodeURIComponent(seg) };
    }
    if (trimmed.includes('/verify/')) {
      const seg = trimmed.split('/verify/').pop() || '';
      return { id: decodeURIComponent(seg) };
    }
    return { id: trimmed };
  };

  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert'
        });

        if (code && code.data) {
          const decoded = extractPayload(code.data);
          setManualCode(decoded.id || 'SIGNED_QR');
          stopCamera();
          handleVerify(decoded.id, decoded.token);
          return;
        }
      }
    }
    rafRef.current = requestAnimationFrame(scanFrame);
  };

  const startCamera = async () => {
    try {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API not supported on this browser/device');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err: any) {
      console.warn('Camera access unavailable:', err);
      setCameraError('Camera permission not granted or device has no camera. You can type ID below to verify.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleVerify = async (codeToVerify: string, signedToken?: string) => {
    const cleanId = (codeToVerify || manualCode).trim();
    if (!cleanId && !signedToken) {
      showToast('⚠️ Please enter or scan a valid worker ID');
      return;
    }

    setVerifying(true);
    try {
      const res = signedToken
        ? await api.verifyPassportToken(signedToken)
        : await api.verifyPassport(cleanId);
      setVerifying(false);

      if (res.data?.valid) {
        triggerHaptic('success');
        setVerificationResult(res.data);
        showToast(`✅ Verified Skill Passport for ${res.data.name}!`);
        return;
      }

      if (!res.isOffline) {
        triggerHaptic('error');
        setVerificationResult({
          valid: false,
          error: res.data?.error || `No verified credential found for ${cleanId}`
        });
        return;
      }
    } catch {
      setVerifying(false);
    }

    // Offline local fallback for demo credentials
    if (cleanId.includes('88219') || cleanId.toLowerCase().includes('rahul')) {
      triggerHaptic('success');
      setVerificationResult({
        valid: true,
        idNumber: '#LMS-IND-88219',
        name: 'Rahul Sharma',
        trade: 'Electrician',
        level: 'NSQF L4 Certified',
        safetyScore: 98,
        issuer: 'Skill India Digital & NSQF Mission'
      });
      showToast('✅ Verified Credential (Offline Mode)');
    } else if (cleanId.includes('54120') || cleanId.toLowerCase().includes('priya')) {
      triggerHaptic('success');
      setVerificationResult({
        valid: true,
        idNumber: '#LMS-IND-54120',
        name: 'Priya Das',
        trade: 'Plumber',
        level: 'NSQF L2 Certified',
        safetyScore: 95,
        issuer: 'Skill India Digital & NSQF Mission'
      });
      showToast('✅ Verified Credential (Offline Mode)');
    } else {
      triggerHaptic('error');
      setVerificationResult({
        valid: false,
        error: `No credential registered for ${cleanId}`
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QR Passport Scanner"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#161724] border border-slate-200 dark:border-white/15 p-5 sm:p-6 text-slate-900 dark:text-white shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-2">
            <span className="mat-icon text-brand-verified text-xl">qr_code_scanner</span>
            <div>
              <h3 className="font-headline font-bold text-base text-slate-900 dark:text-white">QR Passport Scanner</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Live camera QR decoder & on-site verification</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close QR scanner"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <span className="mat-icon text-base">close</span>
          </button>
        </div>

        {/* Hidden canvas for jsQR frame decoding */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Camera Viewport or Viewfinder */}
        <div className="relative w-full h-56 rounded-2xl bg-black overflow-hidden border border-slate-800 flex items-center justify-center">
          {cameraActive ? (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute inset-8 border-2 border-brand-verified/70 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                <div className="flex justify-between text-brand-verified text-xs">
                  <span>┌</span>
                  <span>┐</span>
                </div>
                <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-brand-verified to-transparent animate-pulse" />
                <div className="flex justify-between text-brand-verified text-xs">
                  <span>└</span>
                  <span>┘</span>
                </div>
              </div>
              <span className="absolute bottom-2 px-2.5 py-0.5 rounded-full bg-black/70 text-[10px] font-bold text-brand-verified">
                Scanning for QR Code...
              </span>
            </>
          ) : (
            <div className="text-center p-4 text-slate-400 space-y-2">
              <span className="mat-icon text-4xl text-slate-500">videocam_off</span>
              <p className="text-xs">{cameraError || 'Camera paused. Enter ID below or restart scanner.'}</p>
              <button
                type="button"
                onClick={() => { setVerificationResult(null); startCamera(); }}
                className="px-3 py-1.5 rounded-lg bg-brand-primary/20 text-brand-primary-light text-[11px] font-bold"
              >
                Restart Camera Scan
              </button>
            </div>
          )}
        </div>

        {/* Verification Result Card */}
        {verificationResult && (
          <div className={`p-4 rounded-2xl border transition-all animate-fadeIn ${
            verificationResult.valid
              ? 'bg-brand-verified/10 border-brand-verified/40 text-slate-900 dark:text-white'
              : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
          }`}>
            {verificationResult.valid ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-brand-verified text-black text-[10px] font-black uppercase">
                    GENUINE CREDENTIAL
                  </span>
                  <span className="font-mono text-xs font-bold text-brand-verified">{verificationResult.idNumber}</span>
                </div>
                <div>
                  <h4 className="font-headline font-bold text-lg">{verificationResult.name}</h4>
                  <p className="text-xs text-brand-primary-light font-semibold">{verificationResult.trade} • {verificationResult.level}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    🛡️ Safety Compliance: {verificationResult.safetyScore || 98}% • Verified by {verificationResult.issuer || 'Skill India'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="mat-icon text-lg shrink-0">error</span>
                <span>{verificationResult.error}</span>
              </div>
            )}
          </div>
        )}

        {/* Manual ID Input */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Or Type Worker ID Number
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="e.g. #LMS-IND-88219"
              className="flex-1 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-brand-primary"
            />
            <button
              onClick={() => handleVerify(manualCode)}
              disabled={verifying}
              className="px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white font-bold text-xs shrink-0 active:scale-95 transition-all"
            >
              {verifying ? 'Checking...' : 'Verify'}
            </button>
          </div>
        </div>

        {/* Quick Demo Pre-fills */}
        <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
          <span className="text-[10px] text-slate-400">Quick Test IDs:</span>
          <div className="flex gap-1.5">
            <button
              onClick={() => { setManualCode('#LMS-IND-88219'); handleVerify('#LMS-IND-88219'); }}
              className="px-2 py-1 rounded bg-slate-100 dark:bg-white/10 text-[10px] font-mono hover:text-brand-primary"
            >
              Rahul (#88219)
            </button>
            <button
              onClick={() => { setManualCode('#LMS-IND-54120'); handleVerify('#LMS-IND-54120'); }}
              className="px-2 py-1 rounded bg-slate-100 dark:bg-white/10 text-[10px] font-mono hover:text-brand-primary"
            >
              Priya (#54120)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
