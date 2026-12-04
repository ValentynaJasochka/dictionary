import { useCallback, useState } from 'react';
import { canonicalGroupKey } from '../data/topicNames';
import { learnedWordKey } from './useLearnedWords';

const STORAGE_KEY = 'dictionary.hidden-words.v1';

const readHiddenWords = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return new Set();
    const keys = new Set();
    for (const key of stored) {
      try {
        const [group, identity] = JSON.parse(key);
        if (typeof group === 'string' && identity) {
          keys.add(JSON.stringify([canonicalGroupKey(group), identity]));
        }
      } catch {
        // Ignore invalid entries while preserving valid deletions.
      }
    }
    return keys;
  } catch {
    return new Set();
  }
};

export const useHiddenWords = () => {
  const [hiddenWords, setHiddenWords] = useState(readHiddenWords);
  const isWordHidden = useCallback((groupKey, entry) =>
    hiddenWords.size > 0 && hiddenWords.has(learnedWordKey(groupKey, entry)), [hiddenWords]);

  const hideWord = (groupKey, entry) => {
    const next = new Set(hiddenWords);
    next.add(learnedWordKey(groupKey, entry));
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    setHiddenWords(next);
  };
  return { isWordHidden, hideWord };
};
