import { canonicalGroupKey, canonicalTopicName } from '../data/topicNames';

export const CUSTOM_WORDS_KEY = 'dictionary.custom-words.v1';
export const LEARNED_WORDS_KEY = 'dictionary.learned-words.v1';
export const HIDDEN_WORDS_KEY = 'dictionary.hidden-words.v1';
export const wordGroupKey = (language, topic, folder) => JSON.stringify([language, canonicalTopicName(topic), folder]);
export const legacyWordKey = (group, entry) => JSON.stringify([canonicalGroupKey(group),
  entry.id || [entry.word, entry.translate, entry.partOfSpeech || ''].map(value => String(value || '').normalize('NFC').trim())]);
export const learnedWordKey = (group, entry) => entry.id ? `card:${entry.id}` : legacyWordKey(group, entry);

export function createIdentityResolver(topics, customWords) {
  const aliases = new Map();
  const add = (group, entry) => {
    const key = learnedWordKey(group, entry);
    aliases.set(legacyWordKey(group, entry), key);
    if (entry.id) aliases.set(legacyWordKey(group, { ...entry, id: undefined }), key);
  };
  topics.forEach(topic => topic.folders.forEach(folder => folder.words.forEach(entry =>
    add(wordGroupKey('en', topic.name, folder.name), entry))));
  Object.entries(customWords).forEach(([group, entries]) => entries.forEach(entry => add(group, entry)));
  return key => {
    if (key.startsWith('card:')) return key;
    try {
      const [group, identity] = JSON.parse(key);
      const canonical = JSON.stringify([canonicalGroupKey(group), identity]);
      return aliases.get(canonical) || canonical;
    } catch { return key; }
  };
}
