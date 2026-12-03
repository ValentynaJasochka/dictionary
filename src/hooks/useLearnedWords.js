import { useCallback, useState } from 'react';
import { canonicalGroupKey } from '../data/topicNames';

export const LEARNED_WORDS_KEY = 'dictionary.learned-words.v1';

// Source entries have no IDs. Use their meaning, not their position in an array;
// examples may change without resetting progress. Custom words already have IDs.
export const learnedWordKey = (groupKey, entry) => JSON.stringify([
  canonicalGroupKey(groupKey),
  entry.id || [entry.word, entry.translate, entry.partOfSpeech || ''].map(value =>
    String(value || '').normalize('NFC').trim()),
]);

const readProgress = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(LEARNED_WORDS_KEY) || '{}');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
    const result = {};
    for (const [key, value] of Object.entries(stored)) {
      if (value !== true) continue;
      try {
        const identity = JSON.parse(key);
        if (Array.isArray(identity) && identity.length === 2 && typeof identity[0] === 'string') {
          result[JSON.stringify([canonicalGroupKey(identity[0]), identity[1]])] = true;
        } else result[key] = true;
      } catch { result[key] = true; }
    }
    return result;
  } catch { return {}; }
};

export const useLearnedWords = () => {
  const [learnedWords, setLearnedWords] = useState(readProgress);
  const isWordLearned = useCallback((groupKey, word) =>
    learnedWords[learnedWordKey(groupKey, word)] === true, [learnedWords]);

  const setWordLearned = (groupKey, word, learned) => {
    const next = { ...learnedWords };
    const key = learnedWordKey(groupKey, word);
    if (learned) next[key] = true;
    else delete next[key];
    // Keep the visible status unchanged if persistent storage is unavailable.
    localStorage.setItem(LEARNED_WORDS_KEY, JSON.stringify(next));
    setLearnedWords(next);
  };
  return { isWordLearned, setWordLearned };
};
