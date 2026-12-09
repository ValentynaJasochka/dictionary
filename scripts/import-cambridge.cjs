const { createIdAssigner } = require('./stable-card-ids.cjs');
const fs = require('fs');
const path = require('path');

const source = process.argv[2];
if (!source) throw new Error('Pass the directory containing the Cambridge JSON files.');
const names = ['перші_400_слів', 'слова_401–700', 'слова_1001–1100',
  'слова_1501-1700', 'слова_2001-2100', 'слова_2501-2600',
  'слова_3001-3100', 'слова_3501-3600', 'слова_4001-4100'];
const levels = ['A1', 'A2', 'B1'];
const topicGroups = require('./english-topic-groups.json');
const { rules: manualRules, curateEntry, deduplicateRelocatedWords } = require('./manual-topic-rules.cjs');
const customVocabulary = [...require('./custom-vocabulary.json'), require('./grammar-lessons.cjs')];
const topicMapping = new Map();
for (const [group, topics] of Object.entries(topicGroups)) {
  for (const topic of topics) {
    if (topicMapping.has(topic)) throw new Error(`Duplicate topic mapping: ${topic}`);
    topicMapping.set(topic, group);
  }
}
const groups = new Map();
const seen = new Set();
let total = 0;
for (const name of names) {
  const entries = JSON.parse(fs.readFileSync(path.join(source, `Cambridge_${name}.json`), 'utf8').replace(/^\uFEFF/, ''));
  for (const entry of entries) {
    total++;
    const sourceLevel = entry['рівень'];
    const level = sourceLevel === 'Pre A1' ? 'A1' : sourceLevel;
    if (!entry.word || !entry['тема'] || !levels.includes(level)) {
      throw new Error(`Invalid entry in ${name}: ${JSON.stringify(entry)}`);
    }
    const curated = curateEntry(entry);
    if (curated === null) continue;
    const word = curated?.entry || { ...entry, 'рівень': level };
    const destinations = curated ? [curated.topic, ...curated.additionalTopics] : [topicMapping.get(entry['тема'])];
    for (const topic of destinations) {
      const key = curated ? JSON.stringify([topic, level, word.word.toLocaleLowerCase('en')]) : JSON.stringify(word);
      if (seen.has(key)) continue;
      seen.add(key);
      if (!topic) throw new Error(`Topic has no group: ${entry['тема']}`);
      if (!groups.has(topic)) groups.set(topic, new Map());
      const folders = groups.get(topic);
      if (!folders.has(sourceLevel)) folders.set(sourceLevel, []);
      folders.get(sourceLevel).push(word);
    }
  }
}
for (const { topic, words } of customVocabulary) {
  for (const word of words) {
    const level = word['рівень'];
    if (!levels.includes(level)) throw new Error(`Invalid custom level: ${level}`);
    const key = JSON.stringify([topic, level, word.word.toLocaleLowerCase('en')]);
    if (seen.has(key)) continue;
    seen.add(key);
    if (!groups.has(topic)) groups.set(topic, new Map());
    if (!groups.get(topic).has(level)) groups.get(topic).set(level, []);
    groups.get(topic).get(level).push(word);
  }
}
const output = path.resolve(__dirname, '../src/data/english-topics');
fs.mkdirSync(output, { recursive: true });
const assignIds = createIdAssigner(output);
const imports = [];
const counts = {};
const filenames = new Set();
[...groups].sort(([a], [b]) => a.localeCompare(b, 'uk')).forEach(([name, folders], index) => {
  const filename = `${name.toLocaleLowerCase('uk').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')}.json`;
  filenames.add(filename);
  const topic = {
    name,
    sourceTopics: [...new Set([...topicGroups[name], ...[...folders.values()].flat().map(word => word['тема'])])],
    folders: levels.map(level => ({
      name: level,
      words: level === 'A1' ? [...(folders.get('Pre A1') || []), ...(folders.get(level) || [])] : folders.get(level),
    })).filter(folder => folder.words?.length),
  };
  if (manualRules.topics[name]) {
    topic.folders.forEach(folder => {
      const order = manualRules.topics[name][folder.name] || [];
      const rank = word => order.includes(word) ? order.indexOf(word) : order.length;
      folder.words.sort((a, b) => rank(a.word) - rank(b.word));
    });
  }
  deduplicateRelocatedWords(topic);
  topic.folders.forEach(folder => { counts[folder.name] = (counts[folder.name] || 0) + folder.words.length; });
  assignIds(topic);
  fs.writeFileSync(path.join(output, filename), JSON.stringify(topic, null, 2) + '\n');
  imports.push(`import topic${index} from "./${filename}";`);
});
// Remove obsolete topic files only in this fixed generated-data directory.
for (const filename of fs.readdirSync(output)) {
  if (filename.endsWith('.json') && !filenames.has(filename)) {
    fs.unlinkSync(path.join(output, filename));
  }
}
const uniqueEntries = Object.values(counts).reduce((sum, count) => sum + count, 0);
fs.writeFileSync(path.join(output, 'index.js'), imports.join('\n') + `\n\nexport const ENGLISH_TOPICS = [${imports.map((_, i) => `topic${i}`).join(', ')}];\n`);
fs.writeFileSync(path.join(output, 'README.md'), `# Англійська лексика\n\nОдин JSON на тему. Поле \`folders\` містить рівні A1, A2 і B1 та масиви \`words\`. Записи Pre A1 перенесено в A1. Повністю однакові записи після перенесення вилучаються під час імпорту.\n\nДжерела:\n${names.map(n => `- Cambridge_${n}.json`).join('\n')}\n\nВхідних записів: ${total}; після вилучення точних дублікатів: ${uniqueEntries}; тем: ${groups.size}.\n\nЗа рівнями: ${JSON.stringify(counts)}.\n\nПовторний імпорт: node scripts/import-cambridge.cjs <каталог-джерело>\n`);
fs.appendFileSync(path.join(output, 'README.md'), '\nПравила об’єднання: `scripts/english-topic-groups.json`. Поле `sourceTopics` перелічує початкові теми групи; поле `тема` у кожному слові зберігає початкову тему.\n\n' + Object.entries(topicGroups).map(([group, topics]) => `- **${group}**: ${topics.join('; ')}.`).join('\n') + '\n');
fs.appendFileSync(path.join(output, 'README.md'), '\nРучний поділ тем: `scripts/manual-topic-rules.json`. Він має пріоритет над загальним групуванням, містить переліки слів за рівнями та виправлення. У межах тематичного значення слово залишається лише на найнижчому рівні (A1 → A2 → B1); різні значення на кшталт банківської card та card-листівки не об’єднуються. Виняток: hotel в A2 навмисно збережено і в місті, і в подорожах.\n');
fs.appendFileSync(path.join(output, "README.md"), "\nАвторські доповнення з перекладами та прикладами: scripts/custom-vocabulary.json. Вони автоматично додаються під час імпорту.\n");
console.log({ total, unique: Object.values(counts).reduce((sum, count) => sum + count, 0), topics: groups.size, counts });
