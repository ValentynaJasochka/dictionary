import { isAndroidSpeech, speakAndroidWord, stopAndroidSpeech } from '../../mobile/offlineSpeech';
import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import styled from 'styled-components';
import { tokens as t } from '../../designTokens';

const Control = styled.div`
  position: absolute; top: 10px; right: 10px; z-index: 1;
  button {
    display: grid; place-items: center; width: 44px; height: 44px;
    border: 1px solid ${t.color.border}; border-radius: ${t.radius.pill};
    background: ${t.color.surface}; color: ${t.color.accent}; cursor: pointer;
  }
  button:hover, button:focus-visible { background: ${t.color.active}; }
  p {
    position: absolute; top: 44px; right: 0; width: min(250px, 70vw);
    padding: 12px; border: 1px solid ${t.color.border}; border-radius: 8px;
    background: ${t.color.surface}; color: ${t.color.text}; font-size: 13px;
    line-height: 1.5; box-shadow: ${t.shadow.card};
  }
`;

export const PronunciationButton = ({ text }) => {
  const [error, setError] = useState('');
  const utteranceRef = useRef(null);
  const generationRef = useRef(0);
  useEffect(() => {
    generationRef.current += 1;
    setError('');
    return () => {
      generationRef.current += 1;
      if (isAndroidSpeech()) stopAndroidSpeech().catch(() => {});
      if (utteranceRef.current) {
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
        window.speechSynthesis?.cancel();
        utteranceRef.current = null;
      }
    };
  }, [text]);

  const speak = async () => {
    setError('');
    const generation = ++generationRef.current;
    if (isAndroidSpeech()) {
      try { await speakAndroidWord(text); }
      catch (failure) { if (generation === generationRef.current) setError(failure.message || 'Could not play pronunciation.'); }
      return;
    }
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) {
      setError('Pronunciation is not supported in this browser.');
      return;
    }
    try {
      const voices = synth.getVoices();
      const voice = voices.find(item => item.localService && /^en(?:[-_]|$)/i.test(item.lang));
      if (!voice) {
        setError('No offline English voice is available. Install an English voice in your device settings, then try again.');
        return;
      }
      if (utteranceRef.current) utteranceRef.current.onerror = null;
      synth.cancel();
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.onerror = event => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          setError('Could not play pronunciation. Please try again.');
        }
      };
      utteranceRef.current = utterance;
      synth.speak(utterance);
    } catch {
      setError('Could not play pronunciation. Please try again.');
    }
  };

  return <Control data-learning-controls>
    <button type="button" aria-label={`Hear pronunciation of ${text}`} title="Listen to pronunciation"
      onClick={speak}><Volume2 size={20} aria-hidden="true" /></button>
    {error && <p role="status">{error}</p>}
  </Control>;
};

