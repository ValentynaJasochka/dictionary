import catalog from './topicCatalog.json';

const names = new Map(catalog.flatMap(topic => [topic.name, ...topic.aliases].map(name => [name, topic.name])));
export const canonicalTopicName = name => names.get(name) || name;
export const topicDescription = name => catalog.find(topic => topic.name === canonicalTopicName(name))?.description || '';

// Old names remain readable in stored custom vocabulary and learned-word keys.
export const canonicalGroupKey = key => {
  try {
    const group = JSON.parse(key);
    if (!Array.isArray(group) || group.length !== 3) return key;
    return JSON.stringify([group[0], canonicalTopicName(group[1]), group[2]]);
  } catch { return key; }
};
