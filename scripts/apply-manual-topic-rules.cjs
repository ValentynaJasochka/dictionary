const { createIdAssigner } = require('./stable-card-ids.cjs');
const fs = require('fs');
const path = require('path');
const { rules, curateEntry, isManagedEntry } = require('./manual-topic-rules.cjs');
const customVocabulary = [...require('./custom-vocabulary.json'), require('./grammar-lessons.cjs')];
const topicGroups = require('./english-topic-groups.json');
const output = path.resolve(__dirname, '../src/data/english-topics');
const filenameFor = name => `${name.toLocaleLowerCase('uk').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')}.json`;
const originals = fs.readdirSync(output).filter(file => file.endsWith('.json')).map(file => ({
  file, topic: JSON.parse(fs.readFileSync(path.join(output, file), 'utf8')),
}));
const affected = originals.filter(({ topic }) => topic.folders.some(folder => folder.words.some(isManagedEntry)));
const entries = new Map();
for (const { topic } of affected) {
  for (const entry of topic.folders.flatMap(folder => folder.words)) {
    const curated = curateEntry(entry);
    if (!curated) continue;
    for (const destination of [curated.topic, ...curated.additionalTopics]) {
      const key = JSON.stringify([destination, curated.entry['рівень'], curated.entry.word]);
      if (!entries.has(key)) entries.set(key, curated.entry);
    }
  }
}
for (const { topic, words } of customVocabulary) {
  for (const entry of words) {
    const key = JSON.stringify([topic, entry['рівень'], entry.word]);
    entries.set(key, entry);
  }
}
// Validate the full result before replacing any existing files.
const levelOrder = ['A1', 'A2', 'B1'];
const metadata = (name, folders) => ({
  name,
  sourceTopics: [...new Set([...(topicGroups[name] || []), ...folders.flatMap(folder => folder.words.map(entry => entry['тема']))])],
  folders,
});
const additional = (name, level) => [...entries].filter(([key]) => {
  const [topic, entryLevel] = JSON.parse(key);
  return topic === name && entryLevel === level;
}).map(([, entry]) => entry);
const topics = Object.entries(rules.topics).map(([name, levels]) => {
  const folders = Object.entries(levels).map(([level, words]) => ({
    name: level,
    words: [...words.map(word => {
      const entry = entries.get(JSON.stringify([name, level, word]));
      if (!entry) throw new Error(`Missing entry: ${name} / ${level} / ${word}`);
      return entry;
    }), ...additional(name, level).filter(entry => !words.includes(entry.word))],
  })).filter(folder => folder.words.length);
  return metadata(name, folders);
});
const extraDestinations = new Set(rules.scopes.flatMap(scope => Object.keys(scope.relocations || {})));
for (const name of extraDestinations) {
  if (rules.topics[name]) continue;
  const original = originals.find(item => item.topic.name === name)?.topic;
  if (!original) throw new Error(`Missing destination topic: ${name}`);
  // Keep unrelated manually edited entries in destination topics intact.
  let retained = original.folders.flatMap(folder => folder.words).filter(entry => !isManagedEntry(entry));
  for (const incoming of levelOrder.flatMap(level => additional(name, level))) {
    const sameWord = entry => entry.word.toLowerCase() === incoming.word.toLowerCase();
    const rank = levelOrder.indexOf(incoming['рівень']);
    if (retained.some(entry => sameWord(entry) && levelOrder.indexOf(entry['рівень']) <= rank)) continue;
    retained = retained.filter(entry => !sameWord(entry));
    retained.push(incoming);
  }
  const folders = levelOrder.map(level => ({ name: level, words: retained.filter(entry => entry['рівень'] === level) }))
    .filter(folder => folder.words.length);
  topics.push(metadata(name, folders));
}
const filenames = new Set(topics.map(topic => filenameFor(topic.name)));
for (const { file, topic } of affected) {
  if (!filenames.has(file) && topic.folders.some(folder => folder.words.some(entry => !isManagedEntry(entry)))) {
    throw new Error(`Cannot remove a topic with unmanaged entries: ${topic.name}`);
  }
}
const assignIds = createIdAssigner(output);
for (const topic of topics) {
  assignIds(topic);
  fs.writeFileSync(path.join(output, filenameFor(topic.name)), JSON.stringify(topic, null, 2) + '\n');
}
for (const { file } of affected) {
  if (!filenames.has(file)) fs.unlinkSync(path.join(output, file));
}
const files = fs.readdirSync(output).filter(file => file.endsWith('.json')).sort((a, b) => a.localeCompare(b, 'uk'));
fs.writeFileSync(path.join(output, 'index.js'), files.map((file, index) => `import topic${index} from ${JSON.stringify(`./${file}`)};`).join('\n') +
  `\n\nexport const ENGLISH_TOPICS = [${files.map((_, index) => `topic${index}`).join(', ')}];\n`);
const counts = { A1: 0, A2: 0, B1: 0 };
for (const file of files) {
  const topic = JSON.parse(fs.readFileSync(path.join(output, file), 'utf8'));
  topic.folders.forEach(folder => { counts[folder.name] += folder.words.length; });
}
console.log({ topics: files.length, counts, total: Object.values(counts).reduce((sum, count) => sum + count, 0) });
