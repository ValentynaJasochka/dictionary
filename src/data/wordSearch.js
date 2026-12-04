const normalize = value => String(value ?? '')
  .normalize('NFKC').toLowerCase().replace(/[’‘ʼ]/g, "'").trim().replace(/\s+/g, ' ');

export const createWordSearch = (topics, wordsInFolder) => {
  const entries = [];
  const byWord = new Map();
  for (const topic of topics) {
    for (const folder of topic.folders) {
      for (const entry of wordsInFolder(topic, folder)) {
        if (entry.kind === 'grammar') continue;
        const word = normalize(entry.word);
        if (!word) continue;
        const match = { entry, topic, folder, word, translation: normalize(entry.translate) };
        entries.push(match);
        if (!byWord.has(word)) byWord.set(word, []);
        byWord.get(word).push(match);
      }
    }
  }
  return (value, { exact = false } = {}) => {
    const query = normalize(value);
    if (!query) return [];
    const exactMatches = byWord.get(query) || [];
    if (exact) return exactMatches;
    return [...exactMatches, ...entries.filter(match => match.word !== query &&
      (match.word.includes(query) || match.translation.includes(query)))];
  };
};
