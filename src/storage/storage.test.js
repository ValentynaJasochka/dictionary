import { createIndexedDBAdapter, createSQLiteAdapter } from './adapters';
import { createRepository } from './repository';
import { emptyData, parseBackup, serializeBackup, mergeData } from './schema';
import { CUSTOM_WORDS_KEY, LEARNED_WORDS_KEY, HIDDEN_WORDS_KEY, learnedWordKey, legacyWordKey, wordGroupKey } from './identity';

const group = wordGroupKey('en', 'Їжа', 'A1');
const builtIn = { id: 'builtin:apple', word: 'apple', translate: 'яблуко', sentence: 'An apple.' };
const custom = { id: 'custom:tea', word: 'herbal tea', translate: 'трав’яний чай', sentence: '', sentence_translate: '' };
const topics = [{ name: 'Їжа', folders: [{ name: 'A1', words: [builtIn] }] }];
const sample = () => ({ ...emptyData(), customWords: { [group]: [custom] },
  learnedWords: { [learnedWordKey(group, custom)]: true, [learnedWordKey(group, builtIn)]: true },
  hiddenWords: [learnedWordKey(group, builtIn)] });
beforeEach(() => localStorage.clear());

test('migrates cards, meaning-based progress and hidden cards once; preserves IDs and original storage', async () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify({ [group]: [custom] }));
  localStorage.setItem(LEARNED_WORDS_KEY, JSON.stringify({ [legacyWordKey(group, { ...builtIn, id: undefined })]: true,
    [legacyWordKey(group, custom)]: true }));
  localStorage.setItem(HIDDEN_WORDS_KEY, JSON.stringify([legacyWordKey(group, { ...builtIn, id: undefined })]));
  const adapter = createIndexedDBAdapter();
  const repository = createRepository(adapter, topics);
  expect(await repository.initialize()).toEqual(sample());
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toContain(custom.id);
  await repository.update(data => ({ ...data, learnedWords: {} }));
  const reopened = createRepository(createIndexedDBAdapter(), topics);
  expect((await reopened.initialize()).learnedWords).toEqual({});
  expect((await reopened.initialize()).customWords[group][0].id).toBe(custom.id);
});

test('migration failure commits no marker and retries the original data', async () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify({ [group]: [custom] }));
  const adapter = createIndexedDBAdapter();
  const write = jest.spyOn(adapter, 'write').mockRejectedValueOnce(new Error('disk full'));
  const repository = createRepository(adapter, topics);
  await expect(repository.initialize()).rejects.toThrow('disk full');
  expect(await adapter.read()).toBeUndefined();
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toContain(custom.id);
  expect((await repository.initialize()).customWords[group][0]).toEqual(custom);
  expect(write).toHaveBeenCalledTimes(2);
});

test('corrupt legacy data and newer database versions are never overwritten', async () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, '{broken');
  const adapter = createIndexedDBAdapter();
  const repository = createRepository(adapter, topics);
  await expect(repository.initialize()).rejects.toThrow('original browser data');
  expect(await adapter.read()).toBeUndefined();
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toBe('{broken');
  await adapter.write({ ...emptyData(), schemaVersion: 999 });
  await expect(repository.initialize()).rejects.toThrow('Unsupported data version');
  expect((await adapter.read()).schemaVersion).toBe(999);
});

test('export and restore round-trip all user data; repeated imports do not duplicate cards', async () => {
  const repository = createRepository(createIndexedDBAdapter(), topics);
  await repository.initialize();
  await repository.update(() => sample());
  const backup = await repository.exportBackup();
  const incoming = parseBackup(backup, topics);
  expect(incoming).toEqual(sample());
  expect(mergeData(mergeData(emptyData(), incoming), incoming)).toEqual(sample());
  await repository.importBackup(incoming);
  await repository.importBackup(incoming);
  expect((await createRepository(createIndexedDBAdapter(), topics).initialize())).toEqual(sample());
});

test('invalid backups, ID collisions, wrong types and future versions leave data untouched', async () => {
  const repository = createRepository(createIndexedDBAdapter(), topics);
  await repository.initialize();
  await repository.update(() => sample());
  const before = await repository.exportBackup();
  const conflicting = sample();
  conflicting.customWords[group][0] = { ...custom, translate: 'changed translation' };
  expect(() => repository.previewBackup(serializeBackup(conflicting))).toThrow('conflicting card ID');
  for (const raw of ['{broken', '{}', JSON.stringify({ app: 'Vocafold', backupVersion: 999, data: sample() }),
    JSON.stringify({ app: 'Vocafold', backupVersion: 1, data: { ...sample(), hiddenWords: [42] } })]) {
    expect(() => repository.previewBackup(raw)).toThrow();
  }
  expect(JSON.parse(await repository.exportBackup()).data).toEqual(JSON.parse(before).data);
});

test('failed import and failed card write preserve both visible and persisted data; queue recovers', async () => {
  const adapter = createIndexedDBAdapter();
  const repository = createRepository(adapter, topics);
  await repository.initialize();
  jest.spyOn(adapter, 'write').mockRejectedValueOnce(new Error('disk full'));
  await expect(repository.importBackup(sample())).rejects.toThrow('disk full');
  expect(repository.getSnapshot()).toEqual(emptyData());
  expect(await adapter.read()).toEqual(emptyData());
  await Promise.all([
    repository.update(data => ({ ...data, customWords: sample().customWords })),
    repository.update(data => ({ ...data, learnedWords: sample().learnedWords })),
  ]);
  expect(repository.getSnapshot().customWords[group]).toEqual([custom]);
  expect(repository.getSnapshot().learnedWords).toEqual(sample().learnedWords);
});

test('committed IDs keep progress when text, examples, order or group change', async () => {
  const adapter = createIndexedDBAdapter();
  const repository = createRepository(adapter, topics);
  await repository.initialize();
  await repository.update(() => sample());
  const revisedTopics = [{ name: 'Подорожі', folders: [{ name: 'B1', words: [{ ...builtIn, word: 'Apple', translate: 'new translation', sentence: 'Updated.' }] }] }];
  const afterUpgrade = await createRepository(createIndexedDBAdapter(), revisedTopics).initialize();
  expect(afterUpgrade.learnedWords[learnedWordKey('a changed group', builtIn)]).toBe(true);
  expect(afterUpgrade.hiddenWords).toContain(learnedWordKey('a changed group', builtIn));
});

test('a stale writer cannot overwrite a change from another window', async () => {
  const first = createIndexedDBAdapter();
  const second = createIndexedDBAdapter();
  await first.write(emptyData());
  const stale = await second.read();
  await first.write(sample(), { expected: stale });
  await expect(second.write(emptyData(), { expected: stale })).rejects.toThrow('another Vocafold window');
  expect(await first.read()).toEqual(sample());
});

test('all bundled cards have distinct committed IDs', () => {
  const { ENGLISH_TOPICS } = require('../data/english-topics');
  const words = ENGLISH_TOPICS.flatMap(topic => topic.folders.flatMap(folder => folder.words));
  expect(words.every(word => typeof word.id === 'string' && word.id.length > 0)).toBe(true);
  expect(new Set(words.map(word => word.id)).size).toBe(words.length);
});

test('SQLite uses a persistent table and parameterized atomic writes; rejects write errors', async () => {
  const db = { open: jest.fn(), execute: jest.fn(), query: jest.fn().mockResolvedValue({ values: [{ payload: JSON.stringify(sample()) }] }),
    run: jest.fn().mockResolvedValue({ changes: { changes: 1 } }) };
  const sqlite = { checkConnectionsConsistency: jest.fn(), isConnection: jest.fn().mockResolvedValue({ result: false }),
    createConnection: jest.fn().mockResolvedValue(db) };
  const adapter = createSQLiteAdapter(sqlite);
  expect(await adapter.read()).toEqual(sample());
  await adapter.write(sample());
  expect(db.execute).toHaveBeenCalledWith(expect.stringContaining('CREATE TABLE IF NOT EXISTS'));
  expect(db.run).toHaveBeenCalledWith(expect.stringContaining('VALUES (1, ?)'), [JSON.stringify(sample())], true);
  db.run.mockRejectedValueOnce(new Error('disk full'));
  await expect(adapter.write(emptyData())).rejects.toThrow('disk full');
  expect(sqlite.createConnection).toHaveBeenCalledTimes(1);
});
