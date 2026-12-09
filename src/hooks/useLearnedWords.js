import { useCallback } from 'react';
import { useUserData } from '../storage/UserDataProvider';
import { learnedWordKey } from '../storage/identity';
export { LEARNED_WORDS_KEY, learnedWordKey } from '../storage/identity';

export const useLearnedWords = () => {
  const { data, repository } = useUserData();
  const learnedWords = data.learnedWords;
  const isWordLearned = useCallback((group, word) => learnedWords[learnedWordKey(group, word)] === true, [learnedWords]);
  const setWordLearned = (group, word, learned) => repository.update(current => {
    const learnedWords = { ...current.learnedWords };
    const key = learnedWordKey(group, word);
    if (learned) learnedWords[key] = true;
    else delete learnedWords[key];
    return { ...current, learnedWords };
  });
  return { isWordLearned, setWordLearned };
};
