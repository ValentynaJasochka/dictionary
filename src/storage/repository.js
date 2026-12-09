import { canonicalGroupKey } from '../data/topicNames';
import { CUSTOM_WORDS_KEY, LEARNED_WORDS_KEY, HIDDEN_WORDS_KEY } from './identity';
import { emptyData, normalizeData, mergeData, serializeBackup, parseBackup } from './schema';

function readLegacy(storage) {
  const data = emptyData();
  for (const [key, field] of [[CUSTOM_WORDS_KEY, 'customWords'], [LEARNED_WORDS_KEY, 'learnedWords'], [HIDDEN_WORDS_KEY, 'hiddenWords']]) {
    const raw = storage.getItem(key);
    if (!raw) continue;
    try { data[field] = JSON.parse(raw); }
    catch { throw new Error(`Could not read ${key}. Your original browser data has been retained.`); }
  }
  // Old topic aliases can contain the same custom card twice. Preserve its ID only once.
  if (data.customWords && typeof data.customWords === 'object' && !Array.isArray(data.customWords)) {
    const groups = {};
    const ids = new Map();
    for (const [group, entries] of Object.entries(data.customWords)) {
      if (!Array.isArray(entries)) throw new Error('Invalid saved cards. Your original browser data has been retained.');
      for (const entry of entries) {
        const key = canonicalGroupKey(group);
        const previous = ids.get(entry?.id);
        if (previous) {
          if (previous.group !== key || JSON.stringify(previous.entry) !== JSON.stringify(entry)) throw new Error('Conflicting saved card IDs. Your original browser data has been retained.');
          continue;
        }
        ids.set(entry?.id, { group: key, entry });
        groups[key] = [...(groups[key] || []), entry];
      }
    }
    data.customWords = groups;
  }
  return data;
}

export function createRepository(adapter, topics, legacyStorage) {
  let current;
  let initializing;
  let queue = Promise.resolve();
  const listeners = new Set();
  const notify = () => listeners.forEach(listener => listener());
  const initialize = () => initializing || (initializing = (async () => {
    const stored = await adapter.read();
    let data;
    if (stored === undefined) {
      data = normalizeData(readLegacy(legacyStorage || window.localStorage), topics);
    } else data = normalizeData(stored, topics);
    if (stored === undefined || JSON.stringify(data) !== JSON.stringify(stored)) await adapter.write(data, { expected: stored });
    // Legacy values are intentionally retained. Migration is marked by the committed database row.
    current = data;
    notify();
    return data;
  })().catch(error => { initializing = null; throw error; }));

  const update = transform => {
    const operation = queue.then(async () => {
      await initialize();
      const stored = await adapter.read();
      const latest = normalizeData(stored, topics);
      const next = normalizeData(transform(latest), topics);
      for (const field of ['customWords', 'learnedWords', 'hiddenWords']) {
        if (JSON.stringify(next[field]) === JSON.stringify(current[field])) next[field] = current[field];
      }
      await adapter.write(next, { expected: stored });
      current = next;
      notify();
      return next;
    });
    queue = operation.catch(() => {});
    return operation;
  };
  return {
    kind: adapter.kind, initialize, update, whenIdle: () => queue,
    getSnapshot: () => current,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    async exportBackup() { await queue; await initialize(); return serializeBackup(normalizeData(await adapter.read(), topics)); },
    previewBackup(raw) {
      const incoming = parseBackup(raw, topics);
      mergeData(current, incoming);
      return incoming;
    },
    importBackup: incoming => update(data => mergeData(data, incoming)),
  };
}
