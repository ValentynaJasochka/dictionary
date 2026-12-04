import { useState } from 'react';
import { canonicalGroupKey, canonicalTopicName } from '../data/topicNames';

export const CUSTOM_WORDS_KEY = 'dictionary.custom-words.v1';
export const wordGroupKey = (language, topic, folder) => JSON.stringify([language, canonicalTopicName(topic), folder]);

const readWords = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(CUSTOM_WORDS_KEY) || '{}');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
    const valid = Object.entries(stored).filter(([, entries]) =>
      Array.isArray(entries) && entries.every(entry => entry &&
        typeof entry.id === 'string' && typeof entry.word === 'string' && entry.word.trim() &&
        typeof entry.translate === 'string' && entry.translate.trim() &&
        (!entry.sentence || typeof entry.sentence === 'string') &&
        (!entry.sentence_translate || typeof entry.sentence_translate === 'string'))
    );
    const result = {};
    for (const [key, entries] of valid) {
      const currentKey = canonicalGroupKey(key);
      const existing = result[currentKey] || [];
      const ids = new Set(existing.map(entry => entry.id));
      result[currentKey] = [...existing, ...entries.filter(entry => {
        if (ids.has(entry.id)) return false;
        ids.add(entry.id); return true;
      })];
    }
    return result;
  } catch { return {}; }
};

export const useCustomWords = () => {
  const [customWords, setCustomWords] = useState(readWords);
  const addWord = (groupKey, fields) => {
    const word = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
    if (!word.word || !word.translate) throw new Error('Enter a word and a translation.');
    const entry = { ...word, id: window.crypto?.randomUUID?.() || `custom-${Date.now()}-${Math.random().toString(36).slice(2)}` };
    const next = { ...customWords, [groupKey]: [...(customWords[groupKey] || []), entry] };
    // Persist before closing the editor so a storage failure cannot look like success.
    localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(next));
    setCustomWords(next);
    return entry.id;
  };
  const removeWord = (groupKey, id) => {
    const entries = customWords[groupKey] || [];
    const remaining = entries.filter(entry => entry.id !== id);
    if (remaining.length === entries.length) return;
    const next = { ...customWords, [groupKey]: remaining };
    if (!remaining.length) delete next[groupKey];
    localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(next));
    setCustomWords(next);
  };
  return { customWords, addWord, removeWord };
};
