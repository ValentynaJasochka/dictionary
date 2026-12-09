import { canonicalGroupKey } from '../data/topicNames';
import { createIdentityResolver } from './identity';

export const DATA_VERSION = 1;
export const MAX_BACKUP_BYTES = 10 * 1024 * 1024;
export const emptyData = () => ({ schemaVersion: DATA_VERSION, customWords: {}, learnedWords: {}, hiddenWords: [] });
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = message => { throw new Error(message); };
const text = (value, max, required = false) => typeof value === 'string' && value.length <= max && (!required || value.trim().length > 0);
const safeKey = key => !['__proto__', 'constructor', 'prototype'].includes(key);
const validIdentity = key => {
  if (!text(key, 20000, true)) return false;
  if (key.startsWith('card:')) return key.length > 5;
  try {
    const parts = JSON.parse(key);
    return Array.isArray(parts) && parts.length === 2 && typeof parts[0] === 'string' &&
      (typeof parts[1] === 'string' || (Array.isArray(parts[1]) && parts[1].length === 3 && parts[1].every(v => typeof v === 'string')));
  } catch { return false; }
};

// Validate the whole document before making any change. Never silently drop a card on import.
export function validateData(input) {
  if (!object(input) || input.schemaVersion !== DATA_VERSION) fail('Unsupported data version. Update Vocafold before importing this file.');
  if (!object(input.customWords) || !object(input.learnedWords) || !Array.isArray(input.hiddenWords)) fail('Invalid backup data.');
  const result = emptyData();
  const ids = new Set();
  let count = 0;
  for (const [rawGroup, entries] of Object.entries(input.customWords)) {
    let group;
    try { group = JSON.parse(rawGroup); } catch { fail('Invalid card group.'); }
    if (!Array.isArray(group) || group.length !== 3 || !group.every(v => text(v, 200, true)) || !Array.isArray(entries)) fail('Invalid card group.');
    const key = canonicalGroupKey(rawGroup);
    if (!safeKey(key)) fail('Invalid card group.');
    const target = result.customWords[key] || [];
    for (const entry of entries) {
      if (++count > 50000 || !object(entry) || !text(entry.id, 200, true) || !safeKey(entry.id) ||
          !text(entry.word, 1000, true) || !text(entry.translate, 4000, true) ||
          (entry.sentence !== undefined && !text(entry.sentence, 10000)) ||
          (entry.sentence_translate !== undefined && !text(entry.sentence_translate, 10000))) fail('Invalid card in backup.');
      if (ids.has(entry.id)) fail('Duplicate card ID in backup.');
      ids.add(entry.id);
      target.push({ id: entry.id, word: entry.word, translate: entry.translate,
        sentence: entry.sentence || '', sentence_translate: entry.sentence_translate || '' });
    }
    if (target.length) result.customWords[key] = target;
  }
  if (Object.keys(input.learnedWords).length > 100000 || input.hiddenWords.length > 100000) fail('Backup is too large.');
  for (const [key, value] of Object.entries(input.learnedWords)) {
    if (!validIdentity(key) || !safeKey(key) || value !== true) fail('Invalid learning progress.');
    result.learnedWords[key] = true;
  }
  if (!input.hiddenWords.every(validIdentity)) fail('Invalid hidden cards.');
  result.hiddenWords = [...new Set(input.hiddenWords)];
  if (new Blob([JSON.stringify(result)]).size > MAX_BACKUP_BYTES - 1024) fail('Your saved data exceeds the 10 MB limit.');
  return result;
}

export function normalizeData(data, topics) {
  const valid = validateData(data);
  const resolve = createIdentityResolver(topics, valid.customWords);
  valid.learnedWords = Object.fromEntries(Object.keys(valid.learnedWords).map(key => [resolve(key), true]));
  valid.hiddenWords = [...new Set(valid.hiddenWords.map(resolve))];
  const builtinIds = new Set(topics.flatMap(t => t.folders.flatMap(f => f.words.map(w => w.id))));
  if (Object.values(valid.customWords).flat().some(w => builtinIds.has(w.id))) fail('A custom card ID conflicts with the built-in dictionary.');
  return valid;
}

export function parseBackup(raw, topics) {
  if (typeof raw !== 'string' || new Blob([raw]).size > MAX_BACKUP_BYTES) fail('Backup exceeds the 10 MB limit.');
  let file;
  try { file = JSON.parse(raw); } catch { fail('This is not a valid JSON backup.'); }
  if (!object(file) || file.app !== 'Vocafold' || file.backupVersion !== 1) fail('Select a supported Vocafold backup.');
  return normalizeData(file.data, topics);
}

export const serializeBackup = data => JSON.stringify({ app: 'Vocafold', backupVersion: 1,
  exportedAt: new Date().toISOString(), data: validateData(data) });

export function mergeData(current, incoming) {
  const merged = validateData(current);
  const existing = new Map(Object.entries(merged.customWords).flatMap(([group, words]) => words.map(w => [w.id, { group, word: w }])));
  for (const [group, words] of Object.entries(validateData(incoming).customWords)) {
    for (const word of words) {
      const saved = existing.get(word.id);
      if (saved) {
        if (saved.group !== group || JSON.stringify(saved.word) !== JSON.stringify(word)) fail('This backup has a conflicting card ID. Your current data has not been changed.');
      } else {
        merged.customWords[group] = [...(merged.customWords[group] || []), word];
        existing.set(word.id, { group, word });
      }
    }
  }
  merged.learnedWords = { ...merged.learnedWords, ...incoming.learnedWords };
  merged.hiddenWords = [...new Set([...merged.hiddenWords, ...incoming.hiddenWords])];
  return merged;
}

