import { useState, useRef } from 'react';

const LOCALE_MAP: Record<string, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  kn: 'kn-IN',
  gu: 'gu-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  as: 'as-IN',
  ur: 'ur-IN'
};

export function useAudioTTS(lang: string = 'en') {
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const speakWithSynthesis = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const targetLocale = LOCALE_MAP[lang] || 'en-IN';
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLocale;
    const voices = window.speechSynthesis.getVoices();

    const matchVoice =
      voices.find(v => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
      voices.find(v => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
      voices.find(v => v.lang.includes('IN') || v.name.includes('India')) ||
      voices[0];

    if (matchVoice) utterance.voice = matchVoice;
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
    setSpeakingText(text);
    setTimeout(() => setSpeakingText(null), 4500);
  };

  /**
   * Plays a pre-recorded regional audio clip (/audio/<lang>/<clipKey>.mp3) if available,
   * automatically falling back to Web Speech Synthesis.
   */
  const speak = (text: string, clipKey?: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (clipKey) {
      const audio = new Audio(`/audio/${lang}/${clipKey}.mp3`);
      audioRef.current = audio;
      setSpeakingText(text);
      audio.onended = () => setSpeakingText(null);
      audio.onerror = () => {
        speakWithSynthesis(text);
      };
      audio.play().catch(() => {
        speakWithSynthesis(text);
      });
      return;
    }

    speakWithSynthesis(text);
  };

  return { speak, speakingText };
}
