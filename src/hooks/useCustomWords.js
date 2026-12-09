import { useUserData } from '../storage/UserDataProvider';
export { CUSTOM_WORDS_KEY, wordGroupKey } from '../storage/identity';

export const useCustomWords = () => {
  const { data, repository } = useUserData();
  const addWord = async (groupKey, fields) => {
    const word = Object.fromEntries(['word', 'translate', 'sentence', 'sentence_translate'].map(key => [key, String(fields[key] || '').trim()]));
    if (!word.word || !word.translate) throw new Error('Enter a word and a translation.');
    const entry = { ...word, id: window.crypto?.randomUUID?.() || `custom-${Date.now()}-${Math.random().toString(36).slice(2)}` };
    await repository.update(current => ({ ...current, customWords: { ...current.customWords,
      [groupKey]: [...(current.customWords[groupKey] || []), entry] } }));
    return entry.id;
  };
  const removeWord = (groupKey, id) => repository.update(current => {
    const customWords = { ...current.customWords };
    const remaining = (customWords[groupKey] || []).filter(entry => entry.id !== id);
    if (remaining.length) customWords[groupKey] = remaining;
    else delete customWords[groupKey];
    const learnedWords = { ...current.learnedWords };
    delete learnedWords[`card:${id}`];
    return { ...current, customWords, learnedWords, hiddenWords: current.hiddenWords.filter(key => key !== `card:${id}`) };
  });
  return { customWords: data.customWords, addWord, removeWord };
};
