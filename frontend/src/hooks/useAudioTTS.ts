import { useState } from 'react';

const LOCALE_MAP: Record<string, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  kn: 'kn-IN'
};

export function useAudioTTS(lang: string = 'en') {
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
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
    }
  };

  return { speak, speakingText };
}
