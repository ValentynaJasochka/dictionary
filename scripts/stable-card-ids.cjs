const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Reuse committed IDs during vocabulary regeneration. The initial hash is an ID seed only;
// once saved in JSON, the ID must stay attached when text, translation or location changes.
function createIdAssigner(directory) {
  const previous = [];
  if (fs.existsSync(directory)) for (const file of fs.readdirSync(directory).filter(name => name.endsWith('.json'))) {
    const topic = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'));
    topic.folders.forEach(folder => folder.words.forEach(word => previous.push({ topic: topic.name, word })));
  }
  const claimed = new Set();
  return topic => topic.folders.forEach(folder => folder.words.forEach(word => {
    if (!word.id) {
      const matches = previous.filter(item => item.word.id && item.word.word === word.word &&
        item.word.translate === word.translate && item.word.partOfSpeech === word.partOfSpeech);
      const local = matches.filter(item => item.topic === topic.name);
      const sameWord = previous.filter(item => item.word.id && item.word.word === word.word && item.word.partOfSpeech === word.partOfSpeech);
      const sameTopicWord = sameWord.filter(item => item.topic === topic.name);
      const match = local.length === 1 ? local[0] : matches.length === 1 ? matches[0] :
        sameTopicWord.length === 1 ? sameTopicWord[0] : sameWord.length === 1 ? sameWord[0] : undefined;
      word.id = match?.word.id || `builtin:${crypto.createHash('sha256').update(JSON.stringify([
        topic.name, word.word, word.translate, word.partOfSpeech || '',
      ])).digest('hex').slice(0, 32)}`;
    }
    if (claimed.has(word.id)) throw new Error(`Duplicate built-in card ID: ${word.id}`);
    claimed.add(word.id);
  }));
}

module.exports = { createIdAssigner };
if (require.main === module) {
  const directory = path.resolve(__dirname, '../src/data/english-topics');
  const assign = createIdAssigner(directory);
  for (const file of fs.readdirSync(directory).filter(name => name.endsWith('.json'))) {
    const location = path.join(directory, file);
    const topic = JSON.parse(fs.readFileSync(location, 'utf8'));
    assign(topic);
    fs.writeFileSync(location, JSON.stringify(topic, null, 2) + '\n');
  }
}
