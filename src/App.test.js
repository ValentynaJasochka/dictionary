import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { ENGLISH_TOPICS } from './components/Dictionary/Cards/utils/enums';
import { Cards } from './components/Cards/Cards';

test('preserves source topics and groups words into A1, A2 and B1 without exact duplicates', () => {
  const countsByLevel = { A1: 0, A2: 0, B1: 0 };
  const entries = ENGLISH_TOPICS.flatMap(topic => topic.folders.flatMap(folder => {
    expect(Object.keys(countsByLevel)).toContain(folder.name);
    countsByLevel[folder.name] += folder.words.length;
    folder.words.forEach(entry => {
      expect(topic.sourceTopics).toContain(entry['тема']);
      expect(entry['рівень']).toBe(folder.name);
      ['word', 'translate', 'sentence', 'sentence_translate'].forEach(key => expect(entry[key].trim()).not.toBe(''));
    });
    return folder.words;
  }));
  expect(ENGLISH_TOPICS).toHaveLength(30);
  expect(entries).toHaveLength(3941);
  expect(countsByLevel).toEqual({ A1: 855, A2: 524, B1: 2562 });
  // hotel is intentionally shared between city vocabulary and travel at A2.
  expect(new Set(entries.map(entry => JSON.stringify(entry))).size).toBe(entries.length - 1);
  const leisure = ENGLISH_TOPICS.find(topic => topic.name === 'Дозвілля');
  expect(leisure.sourceTopics).toEqual(expect.arrayContaining([
    'Відпочинок', 'Зимові розваги', 'Дозвілля',
  ]));
  expect(ENGLISH_TOPICS.find(topic => topic.name === 'Подорожі').sourceTopics).toContain('Відпочинок і подорожі');
  expect([...new Set(entries.map(entry => entry['тема']))]).toHaveLength(144);
});

test('removes personal names and repeated forms from people vocabulary without changing body mouth to river mouth', () => {
  const topic = ENGLISH_TOPICS.find(topic => topic.name === 'Людина та зовнішність');
  const entries = topic.folders.flatMap(folder => folder.words);
  expect(entries).toHaveLength(97);
  expect(topic.sourceTopics).not.toContain('Імена');
  expect(entries.some(entry => entry['тема'] === 'Імена')).toBe(false);
  expect(new Set(entries.map(entry => entry.word.toLowerCase())).size).toBe(entries.length);
  const words = entries.map(entry => entry.word);
  expect(words).toEqual(expect.arrayContaining(['first name', 'surname', 'initial', 'mouth', 'child/ children', 'person/people']));
  expect(words).not.toEqual(expect.arrayContaining(['Alex']));
  expect(words).not.toContain('child');
  expect(words).not.toContain('person');
  expect(words).not.toContain('people');
  const moved = { queue: 'Подорожі', retirement: 'Робота та професії', roommate: 'Дім і побут', sex: 'Здоров’я та догляд за собою' };
  Object.entries(moved).forEach(([word, name]) => {
    expect(words).not.toContain(word);
    const target = ENGLISH_TOPICS.find(topic => topic.name === name);
    expect(target.folders.find(folder => folder.name === 'B1').words.some(entry => entry.word === word)).toBe(true);
  });
  const { curateEntry } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({ word: 'May', 'тема': 'Імена', 'рівень': 'A1' })).toBeNull();
  expect(curateEntry({ word: 'child', 'тема': 'Люди', 'рівень': 'B1' })).toBeNull();
  expect(curateEntry({ word: 'mouth', 'тема': 'Тіло людини', 'рівень': 'A1' }).entry.word).toBe('mouth');
  expect(curateEntry({ word: 'mouth', 'тема': 'Географія', 'рівень': 'B1' }).entry.word).toBe('mouth of a river');
});

test('separates daily routine from home objects and keeps words only at the lowest level', () => {
  const home = ENGLISH_TOPICS.find(topic => topic.name === 'Дім і побут');
  const routine = ENGLISH_TOPICS.find(topic => topic.name === 'Розпорядок дня та рутина');
  const routineWords = routine.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(routineWords).toHaveLength(35);
  expect(routineWords).toEqual(expect.arrayContaining(['get up', 'go to bed', 'get dressed', 'routine', 'housework', 'wash up', 'ironing']));
  const homeWords = home.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(homeWords).toHaveLength(132);
  expect(homeWords).toEqual(expect.arrayContaining(['bed', 'kitchen', 'armchair', 'washing machine']));
  const allWords = [...homeWords, ...routineWords];
  expect(new Set(allWords).size).toBe(allWords.length);
  expect(home.folders.find(folder => folder.name === 'A1').words.find(entry => entry.word === 'floor').translate).toBe('підлога; поверх');
  expect(home.folders.find(folder => folder.name === 'A1').words.some(entry => entry.word === 'stairs')).toBe(true);
  expect(routine.folders.find(folder => folder.name === 'A1').words.some(entry => entry.word === 'get up')).toBe(true);
  const { curateEntry } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({ word: 'get up', 'тема': 'Щоденні справи', 'рівень': 'B1' })).toBeNull();
  expect(curateEntry({ word: 'stair(s)', 'тема': 'Дім і меблі', 'рівень': 'A1' }).entry.word).toBe('stairs');
});

test('splits city and world vocabulary by the manually curated levels without repeated words', () => {
  const { topics, scopes } = require('../scripts/manual-topic-rules.json');
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Географія та місто')).toBe(false);
  Object.entries(topics).forEach(([name, levels]) => {
    const topic = ENGLISH_TOPICS.find(topic => topic.name === name);
    expect(topic).toBeDefined();
    topic.folders.forEach(folder => {
      const words = folder.words.map(entry => entry.word);
      const relocated = scopes.flatMap(scope => scope.relocations?.[name]?.[folder.name] || []);
      const coreWords = levels[folder.name] || [];
      expect(words.slice(0, coreWords.length)).toEqual(coreWords);
      expect(words.slice(coreWords.length).sort()).toEqual([...relocated].sort());
      expect(new Set(words).size).toBe(words.length);
    });
    const allWords = topic.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase()));
    expect(new Set(allWords).size).toBe(allWords.length);
  });
  const work = ENGLISH_TOPICS.find(topic => topic.name === 'Робота та професії');
  const workWords = work.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(workWords).toHaveLength(145);
  expect(workWords.filter(word => /doctor/i.test(word))).toEqual(['doctor / Dr']);
  const animals = ENGLISH_TOPICS.find(topic => topic.name === 'Тварини');
  expect(animals.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 48], ['A2', 16], ['B1', 11]]);
  const animalEntries = animals.folders.flatMap(folder => folder.words);
  expect(animalEntries.filter(entry => entry.word === 'cow').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(animalEntries.filter(entry => entry.word === 'butterfly').map(entry => entry['рівень'])).toEqual(['A2']);
  const clothing = ENGLISH_TOPICS.find(topic => topic.name === 'Одяг та аксесуари');
  const clothingWords = clothing.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(clothingWords).toHaveLength(70);
  expect(clothingWords).not.toContain('rucksack');
  expect(clothing.folders.find(folder => folder.name === 'A2').words.some(entry => entry.word === 'pyjamas / pajamas')).toBe(true);
  const health = ENGLISH_TOPICS.find(topic => topic.name === 'Здоров’я та догляд за собою');
  const healthEntries = health.folders.flatMap(folder => folder.words);
  expect(healthEntries).toHaveLength(89);
  expect(healthEntries.filter(entry => entry.word === 'toothache').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(healthEntries.filter(entry => entry.word === 'medicine').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(healthEntries.filter(entry => entry.word === 'stomach-ache').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(healthEntries.filter(entry => entry.word === 'wake up')).toHaveLength(1);
  const world = ENGLISH_TOPICS.find(topic => topic.name === 'Географія та ландшафти');
  const mouth = world.folders.find(folder => folder.name === 'B1').words.find(entry => entry.word === 'mouth of a river');
  expect(mouth.translate).toBe('гирло річки');
  expect(mouth.sentence).toContain('mouth of the river');
});

test('keeps geographical vocabulary separate from ecology without repeated sea entries', () => {
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Природа та довкілля')).toBe(false);
  const world = ENGLISH_TOPICS.find(topic => topic.name === 'Географія та ландшафти');
  const ecology = ENGLISH_TOPICS.find(topic => topic.name === 'Рослини та екологія');
  const worldEntries = world.folders.flatMap(folder => folder.words);
  const ecologyWords = ecology.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(worldEntries).toHaveLength(64);
  expect(ecologyWords).toHaveLength(55);
  expect(ecologyWords.filter(word => worldEntries.some(entry => entry.word === word))).toEqual([]);
  expect(worldEntries.map(entry => entry.word)).toEqual(expect.arrayContaining(['lake', 'forest', 'river', 'cave', 'landscape', 'river bank']));
  expect(worldEntries.filter(entry => entry.word === 'sea').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(ecologyWords).toEqual(expect.arrayContaining(['environment', 'climate change', 'pollution', 'recycle', 'wildlife', 'reduce']));
  const { curateEntry } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({ word: 'bank', 'тема': 'Природа', 'рівень': 'B1' }).entry.word).toBe('river bank');
  expect(curateEntry({ word: 'sea', 'тема': 'Географія', 'рівень': 'B1' })).toBeNull();
});

test('separates geography, weather and ecology and keeps shower only in home A1', () => {
  const names = ['Географія та ландшафти', 'Погода та клімат', 'Рослини та екологія'];
  const topics = ENGLISH_TOPICS.filter(topic => names.includes(topic.name));
  const words = topics.flatMap(topic => topic.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase())));
  expect(new Set(words).size).toBe(words.length);
  expect(ENGLISH_TOPICS.some(topic => ['Світ та географія', 'Довкілля та екологія', 'Погода та пори року'].includes(topic.name))).toBe(false);
  const showers = ENGLISH_TOPICS.flatMap(topic => topic.folders.flatMap(folder => folder.words.filter(entry => entry.word === 'shower').map(() => ({ topic: topic.name, level: folder.name }))));
  expect(showers).toEqual([{ topic: 'Дім і побут', level: 'A1' }]);
  const weather = ENGLISH_TOPICS.find(topic => topic.name === 'Погода та клімат');
  const weatherWords = weather.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(weatherWords).toHaveLength(47);
  expect(weatherWords).toEqual(expect.arrayContaining(['sun', 'sky', 'ice', 'climate', 'weather forecast', 'air temperature', 'weather warning']));
  const geography = ENGLISH_TOPICS.find(topic => topic.name === 'Географія та ландшафти');
  expect(geography.folders.flatMap(folder => folder.words).filter(entry => entry.word === 'moon').map(entry => entry['рівень'])).toEqual(['A1']);
  const ecology = ENGLISH_TOPICS.find(topic => topic.name === 'Рослини та екологія');
  expect(ecology.folders.flatMap(folder => folder.words.map(entry => entry.word))).toEqual(expect.arrayContaining(['soil', 'grow plants', 'eco-friendly']));
  const { curateEntry, deduplicateRelocatedWords } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({ word: 'wave', 'тема': 'Спілкування', 'рівень': 'Pre A1' }).entry['рівень']).toBe('A1');
  const art = deduplicateRelocatedWords({ name: 'Мистецтво та культура', folders: [
    { name: 'A1', words: [{ word: 'film star' }] },
    { name: 'B1', words: [{ word: 'film star' }] },
  ] });
  expect(art.folders).toEqual([{ name: 'A1', words: [{ word: 'film star' }] }]);
});

test('moves requested technology entries and removes repeated words without losing distinct senses', () => {
  const science = ENGLISH_TOPICS.find(topic => topic.name === 'Наука й технології');
  const entries = science.folders.flatMap(folder => folder.words);
  const words = entries.map(entry => entry.word.toLowerCase());
  expect(entries).toHaveLength(110);
  expect(new Set(words).size).toBe(words.length);
  const otherWords = new Set(ENGLISH_TOPICS.filter(topic => topic !== science).flatMap(topic => topic.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase()))));
  expect(words.filter(word => otherWords.has(word))).toEqual([]);
  const moves = [
    ['moon', 'Географія та ландшафти', 'A1'], ['star', 'Географія та ландшафти', 'A1'],
    ['turn off', 'Дії та рух', 'A2'], ['turn on', 'Дії та рух', 'A2'],
    ['delete', 'Дії та рух', 'B1'], ['dial', 'Дії та рух', 'B1'], ['dial up', 'Дії та рух', 'B1'],
    ['hairdryer', 'Здоров’я та догляд за собою', 'B1'],
  ];
  moves.forEach(([word, name, level]) => {
    expect(words).not.toContain(word);
    const target = ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
    expect(target.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual([level]);
  });
  expect(entries.filter(entry => entry.word === 'science').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(entries.filter(entry => entry.word === 'laptop').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(entries.map(entry => entry.word)).toEqual(expect.arrayContaining(['television / TV', 'disk', 'outer space', 'research study', 'enter a password', 'save a file']));
});

test('separates sport from leisure and keeps the lowest-level sports vocabulary', () => {
  const sport = ENGLISH_TOPICS.find(topic => topic.name === 'Спорт і змагання');
  const leisure = ENGLISH_TOPICS.find(topic => topic.name === 'Дозвілля');
  const sportEntries = sport.folders.flatMap(folder => folder.words);
  const leisureEntries = leisure.folders.flatMap(folder => folder.words);
  const sportWords = sportEntries.map(entry => entry.word.toLowerCase());
  const leisureWords = leisureEntries.map(entry => entry.word.toLowerCase());
  expect(sportEntries).toHaveLength(112);
  expect(leisureEntries).toHaveLength(86);
  expect(new Set(sportWords).size).toBe(sportWords.length);
  expect(new Set(leisureWords).size).toBe(leisureWords.length);
  expect(sportWords.filter(word => leisureWords.includes(word))).toEqual([]);
  const otherWords = new Set(ENGLISH_TOPICS.filter(topic => topic !== sport).flatMap(topic => topic.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase()))));
  expect(sportWords.filter(word => otherWords.has(word))).toEqual([]);
  Object.entries({ jump: 'A1', hop: 'A1', sledge: 'A2', kick: 'A1', swim: 'A1', score: 'A1', 'swimming pool': 'A1', 'horse-riding': 'B1' }).forEach(([word, level]) => {
    expect(sportEntries.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual([level]);
  });
  expect(leisureWords).toEqual(expect.arrayContaining(['game', 'walk', 'competition', 'enter a competition', 'prize', 'contest', 'competition judge', 'chess', 'fishing', 'dancing']));
  expect(sportWords).toEqual(expect.arrayContaining(['baseball bat', 'catch a ball', 'match', 'tennis court']));
  expect(sportWords).not.toContain('walking');
});

test('renames emotions and personality and removes repetitions while preserving different senses', () => {
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Характер, емоції та поведінка')).toBe(false);
  const topic = ENGLISH_TOPICS.find(topic => topic.name === 'Емоції та особистість');
  expect(topic.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 18], ['A2', 18], ['B1', 97]]);
  const entries = topic.folders.flatMap(folder => folder.words);
  const words = entries.map(entry => entry.word.toLowerCase());
  expect(new Set(words).size).toBe(words.length);
  const otherWords = new Set(ENGLISH_TOPICS.filter(other => other !== topic).flatMap(other => other.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase()))));
  expect(words.filter(word => otherWords.has(word))).toEqual([]);
  expect(entries.filter(entry => entry.word === 'angry').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(entries.filter(entry => entry.word === 'bored').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(words).not.toContain('sorry');
  expect(words).not.toContain('want');
  expect(words).toEqual(expect.arrayContaining(["hurt someone's feelings", 'please someone', 'kind', 'clever']));
});

test('places transport locations in the city, delays in travel and keeps park as a verb separately', () => {
  const entriesIn = name => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
  const city = entriesIn('Місто та місцевість');
  const travel = entriesIn('Подорожі');
  const transport = entriesIn('Транспорт і пересування');
  expect(transport).toHaveLength(104);
  expect(new Set(transport.map(entry => entry.word.toLowerCase())).size).toBe(transport.length);
  expect(transport.filter(entry => entry.word === 'drive').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(transport.filter(entry => entry.word === 'wheel').map(entry => entry['рівень'])).toEqual(['A2']);
  ['bus station', 'bus stop', 'park'].forEach(word => expect(city.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual(['A1']));
  ['gas station', 'petrol station', 'port', 'subway'].forEach(word => expect(city.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual(['B1']));
  ['delay', 'delayed'].forEach(word => expect(travel.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual(['B1']));
  expect(transport.some(entry => ['bus station', 'bus stop', 'gas station', 'petrol station', 'port', 'subway', 'delay', 'delayed', 'park'].includes(entry.word))).toBe(false);
  expect(transport.filter(entry => entry.word === 'to park').map(entry => entry['рівень'])).toEqual(['B1']);
  expect(transport.find(entry => entry.word === 'to park').translate).toBe('паркувати; паркуватися');
});

test('adds plant names at each level and deduplicates thinking and planning', () => {
  const plants = ENGLISH_TOPICS.find(topic => topic.name === 'Рослини та екологія');
  expect(plants.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 12], ['A2', 10], ['B1', 33]]);
  const additions = require('../scripts/custom-vocabulary.json').find(group => group.topic === plants.name).words;
  expect(additions).toHaveLength(18);
  ['A1', 'A2', 'B1'].forEach(level => {
    expect(additions.filter(entry => entry['рівень'] === level)).toHaveLength(6);
    expect(plants.folders.find(folder => folder.name === level).words).toEqual(expect.arrayContaining(additions.filter(entry => entry['рівень'] === level)));
  });
  expect(new Set(additions.map(entry => entry.word.toLowerCase())).size).toBe(18);
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Думки, рішення та плани')).toBe(false);
  const thinking = ENGLISH_TOPICS.find(topic => topic.name === 'Мислення та планування');
  const entries = thinking.folders.flatMap(folder => folder.words);
  expect(entries).toHaveLength(106);
  expect(new Set(entries.map(entry => entry.word.toLowerCase())).size).toBe(entries.length);
  expect(entries.filter(entry => entry.word === 'think').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(entries.filter(entry => entry.word === 'remember').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(entries.filter(entry => entry.word === 'in advance')).toHaveLength(1);
  expect(entries.map(entry => entry.word)).not.toContain('diary');
  expect(entries.map(entry => entry.word)).not.toContain('prepare');
  expect(entries.map(entry => entry.word)).toEqual(expect.arrayContaining(['make a booking', 'exam score', 'instead of']));
});

test('adds five age expressions to family A2 and removes repeated words', () => {
  const family = ENGLISH_TOPICS.find(topic => topic.name === 'Сім’я та стосунки');
  expect(family.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 24], ['A2', 10], ['B1', 53]]);
  const entries = family.folders.flatMap(folder => folder.words);
  const words = entries.map(entry => entry.word);
  expect(new Set(words).size).toBe(words.length);
  const additions = require('../scripts/custom-vocabulary.json').find(group => group.topic === family.name).words;
  expect(additions.map(entry => entry.word)).toEqual(['older', 'younger', 'oldest', 'youngest', 'same age']);
  expect(family.folders.find(folder => folder.name === 'A2').words).toEqual(expect.arrayContaining(additions));
  expect(entries.filter(entry => entry.word === 'brother').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(entries.filter(entry => entry.word === 'wife').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(words).not.toContain('join');
  expect(words).not.toContain('team');
});

test('keeps only law and society, adds twenty A2 entries and routes safety vocabulary without duplicates', () => {
  const law = ENGLISH_TOPICS.find(topic => topic.name === 'Закон та суспільство');
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Суспільство, закон і безпека')).toBe(false);
  expect(law.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 3], ['A2', 20], ['B1', 49]]);
  expect(law.folders.find(folder => folder.name === 'A1').words.map(entry => entry.word)).toEqual(['dangerous', 'helmet', 'safe']);
  const lawEntries = law.folders.flatMap(folder => folder.words);
  const otherEntries = ENGLISH_TOPICS.filter(topic => topic !== law).flatMap(topic => topic.folders.flatMap(folder => folder.words));
  const otherWords = new Set(otherEntries.map(entry => entry.word.toLowerCase()));
  expect(lawEntries.filter(entry => otherWords.has(entry.word.toLowerCase()))).toEqual([]);
  expect(lawEntries.filter(entry => entry['тема'] === 'Безпека').every(entry => entry['рівень'] === 'A1')).toBe(true);
  const additions = require('../scripts/custom-vocabulary.json').find(group => group.topic === law.name).words;
  expect(additions).toHaveLength(20);
  expect(law.folders.find(folder => folder.name === 'A2').words).toEqual(additions);
  expect(law.folders.find(folder => folder.name === 'A2').words.map(entry => entry.word)).toEqual(expect.arrayContaining(['court', 'judge', 'lawyer', 'citizen', 'mayor', 'council']));
  const entriesIn = name => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
  const ecology = entriesIn('Рослини та екологія');
  ['fire', 'burn'].forEach(word => expect(ecology.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual(['A2']));
  expect(ecology.map(entry => entry.word)).toEqual(expect.arrayContaining(['on fire', 'smoke']));
  const transport = entriesIn('Транспорт і пересування');
  ['crash', 'seat belt', 'driving licence'].forEach(word => expect(transport.filter(entry => entry.word === word)).toHaveLength(1));
  expect(entriesIn('Місто та місцевість').filter(entry => entry.word === 'police station').map(entry => entry['рівень'])).toEqual(['A2']);
  expect([...lawEntries, ...otherEntries].some(entry => entry.word === 'fire engine')).toBe(false);
  expect(lawEntries.some(entry => entry.word === 'fine')).toBe(false);
  expect(entriesIn('Спорт і змагання').map(entry => entry.word)).toContain('tennis court');
  expect(entriesIn('Дозвілля').map(entry => entry.word)).toContain('competition judge');
});

test('distributes contextual actions while retaining a smaller general action set', () => {
  const actions = ENGLISH_TOPICS.find(topic => topic.name === 'Дії та рух');
  const actionWords = actions.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(actionWords).toHaveLength(78);
  expect(actionWords).toEqual(expect.arrayContaining(['be', 'get', 'put', 'keep']));
  const animalWords = ENGLISH_TOPICS.find(topic => topic.name === 'Тварини').folders.flatMap(folder => folder.words.map(entry => entry.word));
  Object.entries({ hide: 'A1', bite: 'B1', bury: 'B1', escape: 'B1', 'get down': 'B1' }).forEach(([word, level]) => {
    expect(actions.folders.find(folder => folder.name === level).words.some(entry => entry.word === word)).toBe(true);
    expect(animalWords).not.toContain(word);
  });
  const moves = [
    ['jump', 'Спорт і змагання', 'A1'],
    ['climb', 'Подорожі', 'A1'], ['hurry', 'Подорожі', 'A2'],
    ['add', 'Їжа та напої', 'A1'], ['run', 'Спорт і змагання', 'A1'],
    ['know', 'Навчання та знання', 'A1'], ['build', 'Місто та місцевість', 'A1'],
    ['press', 'Наука й технології', 'B1'],
  ];
  moves.forEach(([word, name, level]) => {
    expect(actionWords).not.toContain(word);
    const entries = ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
    expect(entries.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual([level]);
  });
  const { deduplicateRelocatedWords } = require('../scripts/manual-topic-rules.cjs');
  const topic = { name: 'Спорт і змагання', folders: [
    { name: 'A1', words: [{ word: 'run' }] },
    { name: 'B1', words: [{ word: 'run' }, { word: 'unrelated' }] },
  ] };
  expect(deduplicateRelocatedWords(topic).folders[1].words).toEqual([{ word: 'unrelated' }]);
});

test('separates finance and shopping, removes higher-level repeats and preserves different card meanings', () => {
  const finance = ENGLISH_TOPICS.find(topic => topic.name === 'Фінанси та валюти');
  const shopping = ENGLISH_TOPICS.find(topic => topic.name === 'Шопінг');
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Гроші, покупки та послуги')).toBe(false);
  const entries = [finance, shopping].flatMap(topic => topic.folders.flatMap(folder => folder.words));
  expect(new Set(entries.map(entry => entry.word.toLowerCase())).size).toBe(entries.length);
  expect(entries.filter(entry => entry.word === 'shop')).toHaveLength(1);
  expect(entries.find(entry => entry.word === 'shop')['рівень']).toBe('A1');
  expect(entries.find(entry => entry.word === 'cheap')['рівень']).toBe('A2');
  const financeWords = finance.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(financeWords).toEqual(expect.arrayContaining(['banking', 'loan', 'tax', 'currency', 'euro', 'exchange rate']));
  const shoppingWords = shopping.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(shoppingWords).toEqual(expect.arrayContaining(['bookshop', 'supermarket', 'checkout', 'discount', 'try on']));
  const { curateEntry } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({ word: 'card', 'тема': 'Гроші', 'рівень': 'B1' }).topic).toBe('Фінанси та валюти');
  expect(curateEntry({ word: 'card', 'тема': 'Свята', 'рівень': 'A2' }).topic).toBe('Дозвілля');
  expect(curateEntry({ word: 'money', 'тема': 'Гроші', 'рівень': 'B1' })).toBeNull();
  const targetHas = (name, word) => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words).some(entry => entry.word === word);
  expect(targetHas('Подорожі', 'reception')).toBe(true);
  expect(targetHas('Транспорт і пересування', 'fare')).toBe(true);
  expect(targetHas('Здоров’я та догляд за собою', 'wheelchair')).toBe(true);
});

test('separates travel and leisure and keeps hotel as the only intentional shared curated word', () => {
  const names = ['Місто та місцевість', 'Географія та ландшафти', 'Подорожі', 'Дозвілля'];
  const topics = ENGLISH_TOPICS.filter(topic => names.includes(topic.name));
  const occurrences = new Map();
  topics.forEach(topic => topic.folders.forEach(folder => folder.words.forEach(entry => {
    const matches = occurrences.get(entry.word) || [];
    matches.push({ topic: topic.name, level: folder.name });
    occurrences.set(entry.word, matches);
  })));
  [...occurrences].filter(([word]) => word !== 'hotel').forEach(([, matches]) => expect(matches).toHaveLength(1));
  expect(occurrences.get('hotel')).toEqual(expect.arrayContaining([
    { topic: 'Місто та місцевість', level: 'A2' },
    { topic: 'Подорожі', level: 'A2' },
  ]));
  expect(occurrences.get('hotel')).toHaveLength(2);
  Object.entries({ map: ['Географія та ландшафти', 'A1'], castle: ['Місто та місцевість', 'A2'], view: ['Географія та ландшафти', 'A2'], abroad: ['Подорожі', 'B1'], seaside: ['Географія та ландшафти', 'B1'] }).forEach(([word, [topic, level]]) => {
    expect(occurrences.get(word)).toEqual([{ topic, level }]);
  });
  ['booking', 'flight', 'accommodation', 'museum'].forEach(word => expect(occurrences.get(word)[0].topic).toBe('Подорожі'));
  ['chess', 'party', 'go', 'deal', 'hobby'].forEach(word => expect(occurrences.get(word)[0].topic).toBe('Дозвілля'));
  expect(ENGLISH_TOPICS.some(topic => ['Дозвілля та подорожі', 'Світ і подорожі'].includes(topic.name))).toBe(false);
});

test('mobile selects share topic and level selection with the desktop navigation', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Їжа та напої' } });
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'B1' } });
  const folder = ENGLISH_TOPICS.find(topic => topic.name === 'Їжа та напої').folders.find(folder => folder.name === 'B1');
  expect(screen.getByText(folder.words[0].word)).toBeTruthy();
  expect(within(screen.getByLabelText('Levels and folders')).getByRole('button', { name: 'B1', exact: true }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Тварини' } });
  expect(screen.getByLabelText('Рівень', { selector: 'select' }).value).toBe('B1');
  expect(screen.getByRole('progressbar', { name: 'Позиція в наборі' }).getAttribute('aria-valuenow')).toBe('1');
});

test('More supports Escape focus return and retains the interview action and language addition', () => {
  render(<App />);
  const more = screen.getByLabelText('Ще');
  fireEvent.click(more);
  expect(more.getAttribute('aria-expanded')).toBe('true');
  const quiz = screen.getByRole('button', { name: 'Quiz for interview' });
  quiz.focus();
  fireEvent.keyDown(quiz, { key: 'Escape' });
  expect(more.getAttribute('aria-expanded')).toBe('false');
  expect(more).toHaveFocus();
  fireEvent.click(more);
  fireEvent.click(quiz);
  expect(screen.getByRole('heading', { name: 'Підготовка до співбесіди' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Додати мову' }));
  fireEvent.click(screen.getByRole('button', { name: 'German', exact: true }));
  expect(screen.getByText('У цій мові ще немає слів. Оберіть іншу мову або набір.')).toBeTruthy();
  expect(screen.getByLabelText('Тема', { selector: 'select' }).disabled).toBe(true);
});

test('cards handle empty and single-item sets and keep long content intact', () => {
  const { rerender } = render(<Cards words={[]} />);
  expect(screen.queryByRole('progressbar', { name: 'Позиція в наборі' })).toBeNull();
  const word = 'a very long expression without a short alternative';
  const translation = 'Довгий переклад '.repeat(20);
  const sentence = 'A long example sentence. '.repeat(30);
  rerender(<Cards words={[{ word, translate: translation, sentence }]} />);
  expect(screen.getByRole('progressbar', { name: 'Позиція в наборі' }).getAttribute('aria-valuemax')).toBe('1');
  expect(screen.getByRole('button', { name: 'Попередня картка' }).disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Наступна картка' }).disabled).toBe(true);
  expect(screen.getByText(word)).toBeTruthy();
  const card = screen.getByRole('button', { name: 'Flip flashcard' });
  fireEvent.click(card);
  expect(card.getAttribute('aria-pressed')).toBe('true');
  expect(within(card).getByText(translation.trim())).toBeTruthy();
  expect(within(card).getAllByText(sentence.trim()).length).toBe(2);
});

test('selects a topic before its level, navigates cards and switches language', () => {
  render(<App />);
  fireEvent.click(within(screen.getByLabelText('Topics')).getByRole('button', { name: 'Їжа та напої', exact: true }));
  const topic = ENGLISH_TOPICS.find(topic => topic.name === 'Їжа та напої');
  const folder = topic.folders.find(folder => folder.name === 'A1');
  fireEvent.click(within(screen.getByLabelText('Levels and folders')).getByRole('button', { name: 'A1', exact: true }));
  expect(screen.getByText(folder.words[0].word)).toBeTruthy();
  expect(screen.getByRole('progressbar', { name: 'Позиція в наборі' }).getAttribute('aria-valuenow')).toBe('1');
  fireEvent.click(screen.getByRole('button', { name: 'Наступна картка' }));
  expect(screen.getByText(folder.words[1].word)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Polish' }));
  expect(within(screen.getByLabelText('Topics')).queryByRole('button', { name: 'Їжа та напої', exact: true })).toBeNull();
});

test('shares topic and level selection with desktop and supports keyboard flipping', () => {
  render(<App />);
  const topics = screen.getByLabelText('Topics');
  fireEvent.click(within(topics).getByRole('button', { name: 'Їжа та напої', exact: true }));
  const levels = screen.getByLabelText('Levels and folders');
  const lastLevel = within(levels).getAllByRole('button').slice(-1)[0];
  fireEvent.click(lastLevel);
  expect(lastLevel.getAttribute('aria-pressed')).toBe('true');
  expect(lastLevel).toHaveAttribute('aria-current', 'true');
  const card = screen.getByRole('button', { name: 'Flip flashcard' });
  fireEvent.keyDown(card, { key: 'Enter' });
  expect(card.getAttribute('aria-pressed')).toBe('true');
  fireEvent.keyDown(card, { key: ' ' });
  expect(card.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(within(topics).getByRole('button', { name: 'Граматика', exact: true }));
  expect(within(screen.getByLabelText('Levels and folders')).getByRole('button', { name: lastLevel.getAttribute('aria-label'), exact: true }).getAttribute('aria-pressed')).toBe('true');
});
