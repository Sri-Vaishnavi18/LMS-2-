import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ShortVideo } from '../types';
import { SHORTS_DATA } from '../data/shorts';
import { api } from '../services/api';
import { cacheGet, cacheSet } from '../services/offlineCache';

interface ShortsViewProps {
  onAwardXP: (amount: number) => void;
  showToast: (msg: string) => void;
}

export const ShortsView: React.FC<ShortsViewProps> = ({ onAwardXP, showToast }) => {
  const [shortsList, setShortsList] = useState<ShortVideo[]>(SHORTS_DATA);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likes, setLikes] = useState<Record<number, number>>({});
  const [hasLiked, setHasLiked] = useState<Record<number, boolean>>({});
  const [quizOpen, setQuizOpen] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [lowDataMode, setLowDataMode] = useState(false);
  const [savedOffline, setSavedOffline] = useState<Record<number, boolean>>(() => {
    try {
      const raw = localStorage.getItem('LMS_SAVED_SHORTS_V1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    cacheGet<ShortVideo[]>('offline_shorts').then(cached => {
      if (cached && cached.length > 0) {
        setShortsList(cached);
      }
    });

    api.getShorts().then(res => {
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        cacheSet('offline_shorts', res.data);
        setShortsList(res.data);
      }
    }).catch(() => {});
  }, []);

  const currentShort = shortsList[currentIndex] || shortsList[0];

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % shortsList.length);
    setQuizOpen(false);
    setSelectedAnswer(null);
    setQuizSubmitted(false);
  };

  const handlePrev = () => {
    setCurrentIndex(prev => (prev - 1 + shortsList.length) % shortsList.length);
    setQuizOpen(false);
    setSelectedAnswer(null);
    setQuizSubmitted(false);
  };

  const handleToggleLike = (id: number) => {
    setHasLiked(prev => {
      const liked = !prev[id];
      setLikes(l => ({ ...l, [id]: (l[id] || currentShort.likes) + (liked ? 1 : -1) }));
      return { ...prev, [id]: liked };
    });
  };

  const handleAnswerSubmit = (index: number) => {
    if (quizSubmitted) return;
    setSelectedAnswer(index);
    setQuizSubmitted(true);
    if (index === currentShort.quiz.correct) {
      onAwardXP(currentShort.xpReward);
      showToast(`🎯 Shandaar! Correct Answer! +${currentShort.xpReward} XP Added!`);
      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      } catch {}
    } else {
      showToast('⚠️ Galt jawab! Check explanation below.');
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-3 pb-24">
      {/* 9:16 Video Player Container */}
      <div className={`relative aspect-[9/16] w-full rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-b ${currentShort.videoBgGradient} border border-white/10 flex flex-col justify-between p-4`}>
        
        {/* Top Badges */}
        <div className="flex items-center justify-between text-white z-10">
          <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-bold" style={{ color: currentShort.categoryColor }}>
            ● {currentShort.category}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-red-500/80 text-[10px] font-extrabold uppercase tracking-wider">
            {currentShort.views}
          </span>
        </div>

        {/* Center Animated Micro Lesson or Low-Data Audio Card */}
        <div className="my-auto flex flex-col items-center justify-center text-center p-4">
          <button
            type="button"
            onClick={() => {
              setLowDataMode(prev => !prev);
              showToast(!lowDataMode ? '📶 Low-Data / Audio-Only Mode enabled (saves 85% data)' : '🎥 Standard Video Demo Mode');
            }}
            className="mb-3 px-3 py-1 rounded-full bg-black/50 border border-white/20 text-[10px] font-bold text-white flex items-center gap-1.5 backdrop-blur-md"
          >
            <span className="mat-icon text-xs text-brand-verified">{lowDataMode ? 'data_saver_on' : 'hd'}</span>
            <span>{lowDataMode ? 'Low-Data Audio Mode ON' : 'Switch to Low-Data Mode'}</span>
          </button>

          {currentShort.videoUrl && !lowDataMode ? (
            <video
              src={currentShort.videoUrl}
              controls
              playsInline
              className="w-full max-h-[300px] rounded-xl bg-black/80 border border-white/15 mb-2"
            />
          ) : (
            <>
              <div className="w-20 h-20 rounded-full bg-brand-primary/30 border border-brand-primary flex items-center justify-center mb-3">
                <span className="mat-icon text-4xl text-white">{lowDataMode ? 'graphic_eq' : 'play_arrow'}</span>
              </div>
              <span className="text-xs font-bold text-white/90 bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">
                {lowDataMode ? 'Audio-Only Lesson (120 KB)' : '60s Micro-Skill Demo'}
              </span>
            </>
          )}
        </div>

        {/* Floating Right Interaction Rail */}
        <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4 text-white z-20">
          <button
            onClick={() => handleToggleLike(currentShort.id)}
            className="flex flex-col items-center gap-1 text-xs"
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
              hasLiked[currentShort.id] ? 'bg-red-500 text-white' : 'bg-black/50 hover:bg-black/70'
            }`}>
              <span className="mat-icon text-xl">favorite</span>
            </div>
            <span className="text-[10px] font-bold">{likes[currentShort.id] || currentShort.likes}</span>
          </button>

          <button
            onClick={() => setQuizOpen(true)}
            className="flex flex-col items-center gap-1 text-xs"
          >
            <div className="w-11 h-11 rounded-full bg-brand-primary flex items-center justify-center">
              <span className="mat-icon text-xl text-white">quiz</span>
            </div>
            <span className="text-[10px] font-bold">Quiz</span>
          </button>

          <button
            onClick={() => {
              setSavedOffline(prev => {
                const next = !prev[currentShort.id];
                const updated = { ...prev, [currentShort.id]: next };
                try {
                  localStorage.setItem('LMS_SAVED_SHORTS_V1', JSON.stringify(updated));
                } catch {}
                showToast(next ? '📥 Saved to Offline Cache!' : 'Removed from Offline Cache');
                return updated;
              });
            }}
            className="flex flex-col items-center gap-1 text-xs"
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center ${
              savedOffline[currentShort.id] ? 'bg-brand-verified text-black' : 'bg-black/50 hover:bg-black/70'
            }`}>
              <span className="mat-icon text-xl">{savedOffline[currentShort.id] ? 'offline_pin' : 'download_for_offline'}</span>
            </div>
            <span className="text-[10px] font-bold">{savedOffline[currentShort.id] ? 'Saved' : 'Offline'}</span>
          </button>

          <button
            onClick={() => {
              showToast('🔗 Video link copied!');
            }}
            className="flex flex-col items-center gap-1 text-xs"
          >
            <div className="w-11 h-11 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center">
              <span className="mat-icon text-xl">share</span>
            </div>
            <span className="text-[10px] font-bold">Share</span>
          </button>
        </div>

        {/* Bottom Metadata & Controls */}
        <div className="text-white space-y-2 z-10">
          <div>
            <h4 className="font-headline font-bold text-sm sm:text-base leading-snug drop-shadow-md">
              {currentShort.title}
            </h4>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              👤 {currentShort.trainer} • {currentShort.org}
            </p>
          </div>

          {/* Up/Down Navigation Buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handlePrev}
              className="flex-1 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-xs font-bold flex items-center justify-center gap-1"
            >
              <span className="mat-icon text-sm">arrow_upward</span>
              <span>Previous</span>
            </button>
            <button
              onClick={handleNext}
              className="flex-1 py-2 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white text-xs font-bold flex items-center justify-center gap-1"
            >
              <span>Next Skill</span>
              <span className="mat-icon text-sm">arrow_downward</span>
            </button>
          </div>
        </div>

      </div>

      {/* In-feed Quiz Modal */}
      {quizOpen && (
        <div className="p-4 rounded-3xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 shadow-2xl space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">Micro-Assessment (+20 XP)</span>
            <button onClick={() => setQuizOpen(false)} className="text-slate-400 hover:text-white">
              <span className="mat-icon text-sm">close</span>
            </button>
          </div>

          <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-white">
            {currentShort.quiz.question}
          </h4>

          <div className="space-y-2">
            {currentShort.quiz.options.map((opt, i) => {
              let optClass = "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-slate-200";
              if (quizSubmitted) {
                if (i === currentShort.quiz.correct) optClass = "border-brand-verified bg-brand-verified/20 text-brand-verified font-bold";
                else if (selectedAnswer === i) optClass = "border-red-500 bg-red-500/10 text-red-400";
              }

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAnswerSubmit(i)}
                  className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all ${optClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {quizSubmitted && (
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/5 p-2.5 rounded-xl">
              💡 {currentShort.quiz.explanation}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
