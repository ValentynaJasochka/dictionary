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

// Presentation labels only: persisted topic identifiers stay unchanged.
const englishTopicNames = {
  "Географія": "Geography",
  "Граматика": "Grammar",
  "Дії": "Actions",
  "Дім": "Home",
  "Дозвілля": "Leisure",
  "Економіка": "Economics",
  "Здоров’я": "Health",
  "Їжа": "Food",
  "Людина": "People",
  "Місто": "City",
  "Медіа": "Media",
  "Мислення": "Thinking",
  "Культура": "Culture",
  "Освіта": "Education",
  "Технології": "Technology",
  "Одяг": "Clothes",
  "Властивості": "Properties",
  "Погода": "Weather",
  "Подорожі": "Travel",
  "Робота": "Work",
  "Спілкування": "Communication",
  "Щоденні справи": "Daily routines",
  "Орієнтування": "Directions",
  "Природа": "Nature",
  "Стосунки": "Relationships",
  "Спорт": "Sport",
  "Тварини": "Animals",
  "Транспорт": "Transport",
  "Час": "Time",
  "Покупки": "Shopping",
  "Числа": "Numbers",
  "Суспільство": "Society",
  "Особистість": "Personality"
};
export const topicLabel = name => englishTopicNames[canonicalTopicName(name)] || name;
