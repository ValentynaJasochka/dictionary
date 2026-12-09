import { useCallback } from 'react';
import { useUserData } from '../storage/UserDataProvider';
import { learnedWordKey } from '../storage/identity';

export const useHiddenWords = () => {
  const { data, repository } = useUserData();
  const hiddenWords = data.hiddenWords;
  const isWordHidden = useCallback((group, entry) => hiddenWords.includes(learnedWordKey(group, entry)), [hiddenWords]);
  const hideWord = (group, entry) => repository.update(current => ({ ...current,
    hiddenWords: [...new Set([...current.hiddenWords, learnedWordKey(group, entry)])] }));
  return { isWordHidden, hideWord };
};
