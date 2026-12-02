const rules = require('./manual-topic-rules.json');

const findOverride = entry => (rules.entryOverrides || []).find(rule =>
  rule.sourceTopics.includes(entry['тема']) && rule.words.includes(entry.word) &&
  (!rule.levels || rule.levels.includes(entry['рівень'])));
const isManagedEntry = entry => rules.sourceTopics.includes(entry['тема']) || !!findOverride(entry);

// null excludes an unlisted curated entry; undefined leaves other topics alone.
function curateEntry(entry) {
  const override = findOverride(entry);
  if (override) {
    if (!override.topic) return null;
    const level = entry['рівень'] === 'Pre A1' ? 'A1' : entry['рівень'];
    return { topic: override.topic, additionalTopics: [], entry: { ...entry, 'рівень': level, ...override.entry } };
  }
  if (!rules.sourceTopics.includes(entry['тема'])) return undefined;
  const scope = rules.scopes.find(scope => scope.sourceTopics.includes(entry['тема']));
  if (!scope) throw new Error(`Missing curation scope: ${entry['тема']}`);
  const destinations = {
    ...Object.fromEntries(scope.topicNames.map(topic => [topic, rules.topics[topic]])),
    ...scope.relocations,
  };
  const word = scope.aliases?.[entry.word] || rules.aliases[entry.word] || entry.word;
  const level = entry['рівень'] === 'Pre A1' ? 'A1' : entry['рівень'];
  const lowestLevel = ['A1', 'A2', 'B1'].find(candidate =>
    Object.values(destinations).some(levels => levels[candidate]?.includes(word)));
  if (level !== lowestLevel) return null;
  const topics = Object.entries(destinations)
    .filter(([, levels]) => levels[level]?.includes(word)).map(([topic]) => topic);
  if (!topics.length) return null;
  return {
    topic: topics[0], additionalTopics: topics.slice(1),
    entry: { ...entry, word, 'рівень': level, ...rules.edits[word], ...scope.edits?.[word] },
  };
}

// Reconcile moved words with existing entries in the same destination topic.
// Only relocated words are affected; unrelated senses and other vocabulary stay intact.
function deduplicateRelocatedWords(topic) {
  const movedWords = new Set([
    ...rules.scopes.flatMap(scope => Object.values(scope.relocations?.[topic.name] || {}).flat()),
    ...(rules.entryOverrides || []).filter(rule => rule.topic === topic.name && rule.entry?.word).map(rule => rule.entry.word),
  ].map(word => word.toLowerCase()));
  const seen = new Set();
  topic.folders.forEach(folder => {
    folder.words = folder.words.filter(entry => {
      const key = entry.word.toLowerCase();
      if (!movedWords.has(key)) return true;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });
  topic.folders = topic.folders.filter(folder => folder.words.length);
  return topic;
}

module.exports = { rules, curateEntry, deduplicateRelocatedWords, isManagedEntry };
