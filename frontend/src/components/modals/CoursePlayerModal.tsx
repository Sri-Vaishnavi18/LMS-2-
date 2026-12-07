import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { SkillTrack } from '../../types';
import { triggerHaptic } from '../../services/native';
import { api } from '../../services/api';
import { enqueueSyncAction } from '../../services/syncQueue';
import { cacheGet, cacheSet } from '../../services/offlineCache';

interface CoursePlayerModalProps {
  track: SkillTrack | null;
  isOpen: boolean;
  onClose: () => void;
  onAwardXP: (amount: number) => void;
  onUpdateTrackProgress: (trackId: string, percent: number) => void;
  showToast: (msg: string) => void;
}

export const CoursePlayerModal: React.FC<CoursePlayerModalProps> = ({
  track,
  isOpen,
  onClose,
  onAwardXP,
  onUpdateTrackProgress,
  showToast
}) => {
  const [playerTab, setPlayerTab] = useState<'sop' | 'quiz' | 'checklist' | 'video' | 'proof'>('sop');
  const [checklist, setChecklist] = useState(track?.checklist || []);
  const [selectedVisualOpt, setSelectedVisualOpt] = useState<string | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [proofNotes, setProofNotes] = useState('');
  const [proofSubmitted, setProofSubmitted] = useState(false);
  const [proofSubmitting, setProofSubmitting] = useState(false);
  const [simPlaying, setSimPlaying] = useState(false);
  const [simStepIdx, setSimStepIdx] = useState(0);
  const [simCompleted, setSimCompleted] = useState(false);

  // Reset modal state & restore cached checklist whenever a different track is opened
  useEffect(() => {
    if (track) {
      setPlayerTab('sop');
      setChecklist(track.checklist || []);
      setSelectedVisualOpt(null);
      setQuizDone(false);
      setProofImage(null);
      setProofNotes('');
      setProofSubmitted(false);
      setProofSubmitting(false);
      setSimPlaying(false);
      setSimStepIdx(0);
      setSimCompleted(false);

      cacheGet<typeof track.checklist>(`checklist_${track.id}`).then(cached => {
        if (cached && Array.isArray(cached) && cached.length > 0) {
          setChecklist(cached);
        }
      });
    }
  }, [track?.id]);

  // Escape key closes modal for keyboard accessibility
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !track) return null;

  const toggleCheck = (id: string) => {
    triggerHaptic('light');
    setChecklist(prev => {
      const next = prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item);
      cacheSet(`checklist_${track.id}`, next);
      const checkedCount = next.filter(i => i.checked).length;
      const pct = Math.round((checkedCount / next.length) * 100);
      if (pct > 0) {
        onUpdateTrackProgress(track.id, pct);
      }
      if (pct === 100) {
        api.completeStepServer(track.id, 'checklist', 100).catch(() => {});
        api.trackEvent('sop_checklist_completed', { trackId: track.id });
      }
      return next;
    });
  };

  const handleVisualAnswer = (opt: { id: string; correct: boolean }) => {
    if (quizDone) return;
    setSelectedVisualOpt(opt.id);
    setQuizDone(true);
    if (opt.correct) {
      triggerHaptic('success');
      onAwardXP(50);
      onUpdateTrackProgress(track.id, 50);
      api.completeStepServer(track.id, 'quiz', 50).catch(() => {});
      showToast('🎯 Superb! Correct tool selected! +50 XP added to passport.');
      try {
        confetti({ particleCount: 60, spread: 55, origin: { y: 0.6 } });
      } catch {}
    } else {
      triggerHaptic('error');
      showToast('⚠️ Incorrect tool! High electrical hazard.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${track.title} Course Player`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 dark:bg-black/85 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#161724] border border-slate-200 dark:border-white/15 p-4 sm:p-6 text-slate-900 dark:text-white shadow-2xl max-h-[92vh] overflow-y-auto no-scrollbar space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
              style={{ backgroundColor: track.bg, color: track.color }}
            >
              <span className="mat-icon text-2xl">{track.icon}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-brand-verified uppercase tracking-wider">{track.tag}</span>
              <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 dark:text-white leading-tight">{track.title}</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors"
          >
            <span className="mat-icon text-base">close</span>
          </button>
        </div>

        {/* Sub-Tabs: Video Simulation / Illustrated SOP / Picture Quiz / Checklist */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setPlayerTab('sop')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              playerTab === 'sop' ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">description</span>
            <span>Illustrated SOP</span>
          </button>

          <button
            onClick={() => setPlayerTab('quiz')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              playerTab === 'quiz' ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">photo_library</span>
            <span>Picture Quiz</span>
          </button>

          <button
            onClick={() => setPlayerTab('checklist')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              playerTab === 'checklist' ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">fact_check</span>
            <span>Site Checklist</span>
          </button>

          <button
            onClick={() => setPlayerTab('video')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              playerTab === 'video' ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">smart_display</span>
            <span>Simulator</span>
          </button>

          <button
            onClick={() => setPlayerTab('proof')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              playerTab === 'proof' ? 'bg-brand-verified text-black shadow-md' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">add_a_photo</span>
            <span>Site Proof</span>
          </button>
        </div>

        {/* TAB 1: Illustrated SOP Cards */}
        {playerTab === 'sop' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span>Step-by-Step SOP Standard</span>
              <span className="text-amber-600 dark:text-brand-gold font-bold">OSHA & BIS Certified</span>
            </div>

            <div className="space-y-2.5">
              {track.sops.map((sop) => (
                <div key={sop.step} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-brand-primary/10 dark:bg-brand-primary/20 text-brand-primary dark:text-brand-primary-light font-headline font-bold text-sm flex items-center justify-center shrink-0 border border-brand-primary/30">
                    {sop.step}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-white">{sop.title}</h4>
                      <span className="mat-icon text-sm text-brand-verified">{sop.icon}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{sop.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Picture-Based Visual Assessment */}
        {playerTab === 'quiz' && (
          <div className="space-y-3.5">
            <div className="p-3 rounded-2xl bg-brand-primary/10 dark:bg-brand-primary/15 border border-brand-primary/30">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-brand-gold">Visual Low-Literacy Test</span>
              <p className="font-headline font-bold text-sm text-slate-900 dark:text-white mt-0.5">{track.visualQuiz.question}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {track.visualQuiz.options.map(opt => {
                let borderClass = "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-surface-dark-card text-slate-900 dark:text-white hover:border-brand-primary/40";
                if (quizDone) {
                  if (opt.correct) borderClass = "border-brand-verified bg-brand-verified/20 text-brand-verified font-bold";
                  else if (selectedVisualOpt === opt.id) borderClass = "border-rose-500 bg-rose-500/10 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300";
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleVisualAnswer(opt)}
                    className={`p-4 rounded-2xl border-2 text-left flex flex-col items-center justify-center text-center gap-2.5 transition-all ${borderClass}`}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-slate-200/60 dark:bg-white/10 text-slate-800 dark:text-white flex items-center justify-center">
                      <span className="mat-icon text-4xl">{opt.icon}</span>
                    </div>
                    <span className="font-headline font-bold text-xs">{opt.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-white font-bold">{opt.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Site Visual Checklist */}
        {playerTab === 'checklist' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-slate-500 dark:text-slate-400">Pre-Task Safety Verification</span>
              <span className="text-brand-verified font-bold">
                {checklist.filter(c => c.checked).length} of {checklist.length} Verified
              </span>
            </div>

            <div className="space-y-2">
              {checklist.map(item => (
                <div
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 flex items-center gap-3 cursor-pointer hover:border-brand-primary/40 transition-all select-none"
                >
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                    item.checked ? 'bg-brand-verified border-brand-verified text-black' : 'border-slate-300 dark:border-white/20 bg-white dark:bg-white/5'
                  }`}>
                    {item.checked && <span className="mat-icon text-sm font-bold">check</span>}
                  </div>
                  <span className={`text-xs flex-1 ${item.checked ? 'line-through text-slate-400 dark:text-slate-500 font-medium' : 'text-slate-700 dark:text-slate-200'}`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => showToast('📄 Printable Site SOP Checklist downloaded to device!')}
              className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors"
            >
              <span className="mat-icon text-base">download</span>
              <span>Download Visual Checklist PDF</span>
            </button>
          </div>
        )}

        {/* TAB 4: Interactive Course Lesson Simulator */}
        {playerTab === 'video' && (
          <div className="space-y-3">
            {(() => {
              const steps = track.sops || [];
              const currentSlide = steps[simStepIdx] || steps[0];
              const progressPct = steps.length > 0 ? Math.round(((simStepIdx + 1) / steps.length) * 100) : 100;

              return (
                <div className="space-y-3">
                  <div className="relative min-h-[210px] w-full rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border border-white/15 p-5 flex flex-col justify-between overflow-hidden text-white">
                    <div className="flex items-center justify-between text-[11px] text-slate-300">
                      <span className="px-2 py-0.5 rounded-full bg-brand-primary/30 text-brand-primary-light font-bold">
                        Lesson {simStepIdx + 1} of {steps.length || 1}
                      </span>
                      <span className="font-mono">{track.duration} • Interactive SOP</span>
                    </div>

                    {currentSlide ? (
                      <div className="my-4 text-center space-y-2 animate-fadeIn">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-verified/20 text-brand-verified flex items-center justify-center">
                          <span className="mat-icon text-3xl">{currentSlide.icon}</span>
                        </div>
                        <h4 className="font-headline font-bold text-base sm:text-lg">{currentSlide.title}</h4>
                        <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">{currentSlide.desc}</p>
                      </div>
                    ) : (
                      <div className="my-4 text-center text-xs text-slate-300">{track.activeLesson}</div>
                    )}

                    {/* Progress bar + Controls */}
                    <div className="space-y-2">
                      <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div
                          className="h-full bg-brand-verified transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSimStepIdx(prev => Math.max(0, prev - 1))}
                          disabled={simStepIdx === 0}
                          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-bold"
                        >
                          ← Prev
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const nextPlaying = !simPlaying;
                            setSimPlaying(nextPlaying);
                            if (nextPlaying && currentSlide && 'speechSynthesis' in window) {
                              window.speechSynthesis.cancel();
                              window.speechSynthesis.speak(
                                new SpeechSynthesisUtterance(`${currentSlide.title}. ${currentSlide.desc}`)
                              );
                            } else if ('speechSynthesis' in window) {
                              window.speechSynthesis.cancel();
                            }
                          }}
                          className="px-4 py-1.5 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white text-xs font-bold flex items-center gap-1"
                        >
                          <span className="mat-icon text-base">{simPlaying ? 'pause' : 'volume_up'}</span>
                          <span>{simPlaying ? 'Stop Audio' : 'Play Lesson Audio'}</span>
                        </button>

                        {simStepIdx < steps.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('light');
                              setSimStepIdx(prev => Math.min(steps.length - 1, prev + 1));
                            }}
                            className="px-3 py-1.5 rounded-xl bg-brand-verified text-black text-xs font-bold"
                          >
                            Next →
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={simCompleted}
                            onClick={() => {
                              setSimCompleted(true);
                              triggerHaptic('success');
                              onAwardXP(30);
                              onUpdateTrackProgress(track.id, 60);
                              showToast('🎉 Course Lesson Completed! +30 XP awarded!');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-brand-verified text-black text-xs font-bold disabled:opacity-60"
                          >
                            {simCompleted ? 'Completed ✓' : 'Finish (+30 XP)'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 5: Practical Site Proof-of-Work */}
        {playerTab === 'proof' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-brand-verified/10 border border-brand-verified/30 text-xs text-slate-700 dark:text-slate-200">
              📸 Upload or snap a live site photo showing your practical work (e.g., PPE worn, MCB earthing, pipe joint) for supervisor sign-off (+75 XP on approval).
            </div>

            <label className="block cursor-pointer p-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-brand-primary text-center space-y-2 transition-all">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    setProofImage(String(reader.result));
                    setProofSubmitted(false);
                  };
                  reader.readAsDataURL(file);
                }}
              />
              {proofImage ? (
                <img src={proofImage} alt="Site proof preview" className="max-h-44 mx-auto rounded-xl object-contain" />
              ) : (
                <div className="py-4 text-slate-500 dark:text-slate-400">
                  <span className="mat-icon text-3xl block mb-1 text-brand-primary">photo_camera</span>
                  <span className="text-xs font-bold block">Tap to Take Site Photo or Choose Image</span>
                </div>
              )}
            </label>

            <input
              type="text"
              value={proofNotes}
              onChange={(e) => setProofNotes(e.target.value)}
              placeholder="Add short note (e.g. Earthing resistance tested < 2 Ohm)"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:border-brand-primary"
            />

            <button
              type="button"
              disabled={!proofImage || proofSubmitting || proofSubmitted}
              onClick={async () => {
                if (!proofImage) return;
                setProofSubmitting(true);
                const payload = {
                  trackId: track.id,
                  trackTitle: track.title,
                  imageData: proofImage,
                  notes: proofNotes
                };
                try {
                  const res = await api.submitProof(payload);
                  if (res.isOffline) {
                    enqueueSyncAction('proofSubmit', payload);
                    showToast('📦 Proof saved offline! Will sync to Supervisor when online.');
                  } else {
                    showToast('✅ Practical Site Proof submitted to Supervisor!');
                  }
                } catch {
                  enqueueSyncAction('proofSubmit', payload);
                  showToast('📦 Proof queued offline!');
                }
                setProofSubmitting(false);
                setProofSubmitted(true);
                triggerHaptic('success');
                onUpdateTrackProgress(track.id, 100);
              }}
              className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                proofSubmitted
                  ? 'bg-brand-verified/20 text-brand-verified border border-brand-verified/40'
                  : 'bg-brand-verified text-black hover:brightness-105 disabled:opacity-50'
              }`}
            >
              <span className="mat-icon text-base">{proofSubmitted ? 'check_circle' : 'upload'}</span>
              <span>{proofSubmitted ? 'Submitted for Supervisor Review ✓' : proofSubmitting ? 'Submitting...' : 'Submit Site Proof (+75 XP)'}</span>
            </button>
          </div>
        )}

        {/* Footer Close */}
        <div className="pt-2 flex gap-2">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-brand-primary text-white font-headline font-bold text-sm hover:brightness-110 active:scale-95 transition-all"
          >
            Close & Return to Dashboard
          </button>
        </div>

      </div>
    </div>
  );
};
