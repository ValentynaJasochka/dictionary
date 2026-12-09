import { render, fireEvent } from "./testStorageHelpers";
import { languageSettings } from './config/languages';
import { screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { ENGLISH_TOPICS } from './data/english-topics';
import { Cards } from './components/Cards/Cards';
test('preserves source topics and groups words into A1, A2 and B1 without exact duplicates', () => {
  const countsByLevel = {
    A1: 0,
    A2: 0,
    B1: 0
  };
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
  expect(ENGLISH_TOPICS).toHaveLength(33);
  expect(entries).toHaveLength(3309);
  expect(countsByLevel).toEqual({
    A1: 808,
    A2: 514,
    B1: 1987
  });
  // hotel is intentionally shared between city vocabulary and travel at A2.
  expect(new Set(entries.map(({
    id,
    ...entry
  }) => JSON.stringify(entry))).size).toBe(entries.length - 1);
  const leisure = ENGLISH_TOPICS.find(topic => topic.name === 'Дозвілля');
  expect(leisure.sourceTopics).toEqual(expect.arrayContaining(['Відпочинок', 'Зимові розваги', 'Дозвілля']));
  expect(ENGLISH_TOPICS.find(topic => topic.name === 'Подорожі').sourceTopics).toContain('Відпочинок і подорожі');
  expect([...new Set(entries.map(entry => entry['тема']))]).toHaveLength(142);
});
test('removes personal names and repeated forms from people vocabulary without changing body mouth to river mouth', () => {
  const topic = ENGLISH_TOPICS.find(topic => topic.name === 'Людина');
  const entries = topic.folders.flatMap(folder => folder.words);
  expect(entries).toHaveLength(100);
  expect(topic.sourceTopics).not.toContain('Імена');
  expect(entries.some(entry => entry['тема'] === 'Імена')).toBe(false);
  expect(new Set(entries.map(entry => entry.word.toLowerCase())).size).toBe(entries.length);
  const words = entries.map(entry => entry.word);
  expect(words).toEqual(expect.arrayContaining(['first name', 'surname', 'initial', 'mouth', 'child/ children', 'person/people']));
  expect(words).not.toEqual(expect.arrayContaining(['Alex']));
  expect(words).not.toContain('child');
  expect(words).not.toContain('person');
  expect(words).not.toContain('people');
  const moved = {
    queue: 'Подорожі',
    retirement: 'Робота',
    roommate: 'Дім',
    sex: 'Здоров’я'
  };
  Object.entries(moved).forEach(([word, name]) => {
    expect(words).not.toContain(word);
    const target = ENGLISH_TOPICS.find(topic => topic.name === name);
    expect(target.folders.find(folder => folder.name === 'B1').words.some(entry => entry.word === word)).toBe(true);
  });
  const {
    curateEntry
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'May',
    'тема': 'Імена',
    'рівень': 'A1'
  })).toBeNull();
  expect(curateEntry({
    word: 'child',
    'тема': 'Люди',
    'рівень': 'B1'
  })).toBeNull();
  expect(curateEntry({
    word: 'mouth',
    'тема': 'Тіло людини',
    'рівень': 'A1'
  }).entry.word).toBe('mouth');
  expect(curateEntry({
    word: 'mouth',
    'тема': 'Географія',
    'рівень': 'B1'
  }).entry.word).toBe('mouth of a river');
});
test('separates daily routine from home objects and keeps words only at the lowest level', () => {
  const home = ENGLISH_TOPICS.find(topic => topic.name === 'Дім');
  const routine = ENGLISH_TOPICS.find(topic => topic.name === 'Щоденні справи');
  const routineWords = routine.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(routineWords).toHaveLength(38);
  expect(routineWords).toEqual(expect.arrayContaining(['get up', 'go to bed', 'get dressed', 'routine', 'housework', 'wash up', 'ironing']));
  const homeWords = home.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(homeWords).toHaveLength(137);
  expect(homeWords).toEqual(expect.arrayContaining(['bed', 'kitchen', 'armchair', 'washing machine']));
  const allWords = [...homeWords, ...routineWords];
  expect(new Set(allWords).size).toBe(allWords.length);
  expect(home.folders.find(folder => folder.name === 'A1').words.find(entry => entry.word === 'floor').translate).toBe('підлога; поверх');
  expect(home.folders.find(folder => folder.name === 'A1').words.some(entry => entry.word === 'stairs')).toBe(true);
  expect(routine.folders.find(folder => folder.name === 'A1').words.some(entry => entry.word === 'get up')).toBe(true);
  const {
    curateEntry
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'get up',
    'тема': 'Щоденні справи',
    'рівень': 'B1'
  })).toBeNull();
  expect(curateEntry({
    word: 'stair(s)',
    'тема': 'Дім і меблі',
    'рівень': 'A1'
  }).entry.word).toBe('stairs');
});
test('splits city and world vocabulary by the manually curated levels without repeated words', () => {
  const {
    topics,
    scopes
  } = require('../scripts/manual-topic-rules.json');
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
  const work = ENGLISH_TOPICS.find(topic => topic.name === 'Робота');
  const workWords = work.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(workWords).toHaveLength(134);
  expect(workWords.filter(word => /doctor/i.test(word))).toEqual(['doctor / Dr']);
  const animals = ENGLISH_TOPICS.find(topic => topic.name === 'Тварини');
  expect(animals.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 48], ['A2', 16], ['B1', 11]]);
  const animalEntries = animals.folders.flatMap(folder => folder.words);
  expect(animalEntries.filter(entry => entry.word === 'cow').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(animalEntries.filter(entry => entry.word === 'butterfly').map(entry => entry['рівень'])).toEqual(['A2']);
  const clothing = ENGLISH_TOPICS.find(topic => topic.name === 'Одяг');
  const clothingWords = clothing.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(clothingWords).toHaveLength(84);
  expect(clothingWords).not.toContain('rucksack');
  expect(clothing.folders.find(folder => folder.name === 'A2').words.some(entry => entry.word === 'pyjamas / pajamas')).toBe(true);
  const health = ENGLISH_TOPICS.find(topic => topic.name === 'Здоров’я');
  const healthEntries = health.folders.flatMap(folder => folder.words);
  expect(healthEntries).toHaveLength(89);
  expect(healthEntries.filter(entry => entry.word === 'toothache').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(healthEntries.filter(entry => entry.word === 'medicine').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(healthEntries.filter(entry => entry.word === 'stomach-ache').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(healthEntries.filter(entry => entry.word === 'wake up')).toHaveLength(1);
  const world = ENGLISH_TOPICS.find(topic => topic.name === 'Географія');
  const mouth = world.folders.find(folder => folder.name === 'B1').words.find(entry => entry.word === 'mouth of a river');
  expect(mouth.translate).toBe('гирло річки');
  expect(mouth.sentence).toContain('mouth of the river');
});
test('keeps physical properties separate from personality, actions and grammar while preserving distinct senses', () => {
  const entriesIn = name => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Опис, властивості та оцінка')).toBe(false);
  const properties = entriesIn('Властивості');
  expect(properties).toHaveLength(196);
  expect(properties.filter(entry => entry.word === 'grey').map(entry => entry['рівень'])).toEqual(['A1']);
  const moves = [['reliable', 'Особистість', 'B1'], ['scary', 'Особистість', 'A1'], ['young', 'Людина', 'A1'], ['dirty', 'Дім', 'A1'], ['untidy', 'Дім', 'A2'], ['cotton', 'Одяг', 'B1'], ['really', 'Граматика', 'A1'], ['as … as', 'Граматика', 'A2'], ['taste', 'Їжа', 'A2'], ['dead battery', 'Технології', 'B1'], ['famous', 'Суспільство', 'A1'], ['free', 'Покупки', 'B1']];
  moves.forEach(([word, name, level]) => {
    expect(properties.some(entry => entry.word === word)).toBe(false);
    expect(entriesIn(name).filter(entry => entry.word === word || entry.grammar?.covers.includes(word)).map(entry => entry['рівень'])).toEqual([level]);
  });
  expect(properties.find(entry => entry.word === 'glass').translate).toBe('скло; скляний');
  expect(entriesIn('Їжа').find(entry => entry.word === 'glass').translate).toContain('склянка');
  expect(properties.find(entry => entry.word === 'flat').translate).toBe('плаский; рівний');
  expect(entriesIn('Дім').find(entry => entry.word === 'flat').translate).toBe('квартира');
  const {
    curateEntry
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'dirty',
    'тема': 'Чистота',
    'рівень': 'B1'
  })).toBeNull();
  expect(curateEntry({
    word: 'dead',
    'тема': 'Опис і оцінка',
    'рівень': 'B1'
  }).entry.word).toBe('dead battery');
});
test('separates conversational etiquette from media, business and factual vocabulary', () => {
  const entriesIn = name => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Спілкування та інформація')).toBe(false);
  const phrases = entriesIn('Спілкування');
  expect(phrases).toHaveLength(103);
  expect(phrases.map(entry => entry.word)).toEqual(expect.arrayContaining(['hello', 'excuse me', 'thank you', 'do you mind', 'shake hands']));
  expect(entriesIn('Медіа')).toHaveLength(17);
  expect(entriesIn('Економіка')).toHaveLength(55);
  const moves = [['advert', 'Економіка', 'B1'], ['business', 'Економіка', 'A2'], ['run a business', 'Економіка', 'B1'], ['magazine', 'Медіа', 'A2'], ['news', 'Медіа', 'A2'], ['data', 'Технології', 'B1'], ['text', 'Технології', 'A1'], ['information', 'Освіта', 'A2'], ['presentation slide', 'Освіта', 'B1'], ['identify', 'Суспільство', 'B1'], ['invite', 'Стосунки', 'A1'], ['visit', 'Стосунки', 'A2']];
  moves.forEach(([word, name, level]) => {
    expect(phrases.some(entry => entry.word === word)).toBe(false);
    expect(entriesIn(name).filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual([level]);
  });
  expect(entriesIn('Робота').some(entry => entry.word === 'run a business')).toBe(false);
  expect(entriesIn('Подорожі').some(entry => entry.word === 'visit')).toBe(false);
  expect(entriesIn('Одяг').find(entry => entry.word === 'ring').translate).toContain('каблучка');
  expect(phrases.find(entry => entry.word === 'to ring').translate).toBe('телефонувати; дзвонити');
  expect(entriesIn('Освіта').find(entry => entry.word === 'letter').translate).toBe('літера');
  expect(entriesIn('Місто').find(entry => entry.word === 'letter').translate).toBe('лист');
  const {
    curateEntry
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'advertisement',
    'тема': 'Реклама',
    'рівень': 'B1'
  }).entry.word).toBe('advert');
  expect(curateEntry({
    word: 'information',
    'тема': 'Навчання',
    'рівень': 'A2'
  }).topic).toBe('Освіта');
});
test('separates time, quantities and directions without losing distinct units and senses', () => {
  const entriesIn = name => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Час, кількість і простір')).toBe(false);
  expect(entriesIn('Час')).toHaveLength(129);
  expect(entriesIn('Числа')).toHaveLength(90);
  expect(entriesIn('Орієнтування')).toHaveLength(77);
  const examples = [['Monday', 'Час', 'A1'], ['calendar', 'Час', 'A2'], ['a second', 'Час', 'B1'], ['a while', 'Час', 'B1'], ['take time', 'Час', 'A2'], ['second', 'Числа', 'A1'], ['every', 'Числа', 'A1'], ['yard', 'Числа', 'B1'], ['centre', 'Орієнтування', 'A1'], ['right', 'Орієнтування', 'A2'], ['forwards', 'Орієнтування', 'B1'], ['alarm clock', 'Дім', 'B1'], ['timetable', 'Подорожі', 'A2'], ['temporary', 'Робота', 'B1'], ['destroy', 'Природа', 'B1'], ['quickly', 'Дії', 'A1']];
  examples.forEach(([word, name, level]) => {
    expect(entriesIn(name).filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual([level]);
  });
  expect(entriesIn('Дії').find(entry => entry.word === 'take').translate).toBe('брати; взяти');
  expect(entriesIn('Граматика').find(entry => entry.grammar?.covers.includes('while')).grammar.rule).toContain('під час');
  expect(entriesIn('Граматика').some(entry => entry.grammar?.covers.includes('one (pronoun)'))).toBe(true);
  expect(entriesIn('Граматика').some(entry => entry.word === 'at')).toBe(false);
  expect(entriesIn('Орієнтування').find(entry => entry.word === 'back').translate).toContain('назад');
  expect(entriesIn('Людина').find(entry => entry.word === 'back').translate).toContain('спина');
  const {
    curateEntry
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'second',
    'тема': 'Час',
    'рівень': 'B1'
  }).entry.word).toBe('a second');
  expect(curateEntry({
    word: 'centre/center',
    'тема': 'Прийменники та розташування',
    'рівень': 'B1'
  })).toBeNull();
});
test('keeps geographical vocabulary separate from ecology without repeated sea entries', () => {
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Природа та довкілля')).toBe(false);
  const world = ENGLISH_TOPICS.find(topic => topic.name === 'Географія');
  const ecology = ENGLISH_TOPICS.find(topic => topic.name === 'Природа');
  const worldEntries = world.folders.flatMap(folder => folder.words);
  const ecologyWords = ecology.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(worldEntries).toHaveLength(66);
  expect(ecologyWords).toHaveLength(57);
  expect(ecologyWords.filter(word => worldEntries.some(entry => entry.word === word))).toEqual([]);
  expect(worldEntries.map(entry => entry.word)).toEqual(expect.arrayContaining(['lake', 'forest', 'river', 'cave', 'landscape', 'river bank']));
  expect(worldEntries.filter(entry => entry.word === 'sea').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(ecologyWords).toEqual(expect.arrayContaining(['environment', 'climate change', 'pollution', 'recycle', 'wildlife', 'reduce']));
  const {
    curateEntry
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'bank',
    'тема': 'Природа',
    'рівень': 'B1'
  }).entry.word).toBe('river bank');
  expect(curateEntry({
    word: 'sea',
    'тема': 'Географія',
    'рівень': 'B1'
  })).toBeNull();
});
test('separates geography, weather and ecology and keeps shower only in home A1', () => {
  const names = ['Географія', 'Погода', 'Природа'];
  const topics = ENGLISH_TOPICS.filter(topic => names.includes(topic.name));
  const words = topics.flatMap(topic => topic.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase())));
  expect(new Set(words).size).toBe(words.length);
  expect(ENGLISH_TOPICS.some(topic => ['Світ та географія', 'Довкілля та екологія', 'Погода та пори року'].includes(topic.name))).toBe(false);
  const showers = ENGLISH_TOPICS.flatMap(topic => topic.folders.flatMap(folder => folder.words.filter(entry => entry.word === 'shower').map(() => ({
    topic: topic.name,
    level: folder.name
  }))));
  expect(showers).toEqual([{
    topic: 'Дім',
    level: 'A1'
  }]);
  const weather = ENGLISH_TOPICS.find(topic => topic.name === 'Погода');
  const weatherWords = weather.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(weatherWords).toHaveLength(47);
  expect(weatherWords).toEqual(expect.arrayContaining(['sun', 'sky', 'ice', 'climate', 'weather forecast', 'air temperature', 'weather warning']));
  const geography = ENGLISH_TOPICS.find(topic => topic.name === 'Географія');
  expect(geography.folders.flatMap(folder => folder.words).filter(entry => entry.word === 'moon').map(entry => entry['рівень'])).toEqual(['A1']);
  const ecology = ENGLISH_TOPICS.find(topic => topic.name === 'Природа');
  expect(ecology.folders.flatMap(folder => folder.words.map(entry => entry.word))).toEqual(expect.arrayContaining(['soil', 'grow plants', 'eco-friendly']));
  const {
    curateEntry,
    deduplicateRelocatedWords
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'wave',
    'тема': 'Спілкування',
    'рівень': 'Pre A1'
  }).entry['рівень']).toBe('A1');
  const art = deduplicateRelocatedWords({
    name: 'Культура',
    folders: [{
      name: 'A1',
      words: [{
        word: 'film star'
      }]
    }, {
      name: 'B1',
      words: [{
        word: 'film star'
      }]
    }]
  });
  expect(art.folders).toEqual([{
    name: 'A1',
    words: [{
      word: 'film star'
    }]
  }]);
});
test('moves requested technology entries and removes repeated words without losing distinct senses', () => {
  const science = ENGLISH_TOPICS.find(topic => topic.name === 'Технології');
  const entries = science.folders.flatMap(folder => folder.words);
  const words = entries.map(entry => entry.word.toLowerCase());
  expect(entries).toHaveLength(126);
  expect(new Set(words).size).toBe(words.length);
  const otherWords = new Set(ENGLISH_TOPICS.filter(topic => topic !== science).flatMap(topic => topic.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase()))));
  // go out describes lights going out here and going out for leisure elsewhere.
  expect(words.filter(word => otherWords.has(word) && word !== 'go out')).toEqual([]);
  expect(entries.find(entry => entry.word === 'go out').translate).toBe('гаснути (про світло)');
  const moves = [['moon', 'Географія', 'A1'], ['star', 'Географія', 'A1'], ['turn off', 'Дії', 'A2'], ['turn on', 'Дії', 'A2'], ['delete', 'Дії', 'B1'], ['dial', 'Дії', 'B1'], ['dial up', 'Дії', 'B1'], ['hairdryer', 'Здоров’я', 'B1']];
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
  const sport = ENGLISH_TOPICS.find(topic => topic.name === 'Спорт');
  const leisure = ENGLISH_TOPICS.find(topic => topic.name === 'Дозвілля');
  const sportEntries = sport.folders.flatMap(folder => folder.words);
  const leisureEntries = leisure.folders.flatMap(folder => folder.words);
  const sportWords = sportEntries.map(entry => entry.word.toLowerCase());
  const leisureWords = leisureEntries.map(entry => entry.word.toLowerCase());
  expect(sportEntries).toHaveLength(112);
  expect(leisureEntries).toHaveLength(88);
  expect(new Set(sportWords).size).toBe(sportWords.length);
  expect(new Set(leisureWords).size).toBe(leisureWords.length);
  expect(sportWords.filter(word => leisureWords.includes(word))).toEqual([]);
  const otherWords = new Set(ENGLISH_TOPICS.filter(topic => topic !== sport).flatMap(topic => topic.folders.flatMap(folder => folder.words.map(entry => entry.word.toLowerCase()))));
  expect(sportWords.filter(word => otherWords.has(word))).toEqual([]);
  Object.entries({
    jump: 'A1',
    hop: 'A1',
    sledge: 'A2',
    kick: 'A1',
    swim: 'A1',
    score: 'A1',
    'swimming pool': 'A1',
    'horse-riding': 'B1'
  }).forEach(([word, level]) => {
    expect(sportEntries.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual([level]);
  });
  expect(leisureWords).toEqual(expect.arrayContaining(['game', 'walk', 'competition', 'enter a competition', 'prize', 'contest', 'competition judge', 'chess', 'fishing', 'dancing']));
  expect(sportWords).toEqual(expect.arrayContaining(['baseball bat', 'catch a ball', 'match', 'tennis court']));
  expect(sportWords).not.toContain('walking');
});
test('renames emotions and personality and removes repetitions while preserving different senses', () => {
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Характер, емоції та поведінка')).toBe(false);
  const topic = ENGLISH_TOPICS.find(topic => topic.name === 'Особистість');
  expect(topic.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 21], ['A2', 19], ['B1', 112]]);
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
  const city = entriesIn('Місто');
  const travel = entriesIn('Подорожі');
  const transport = entriesIn('Транспорт');
  expect(transport).toHaveLength(105);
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
  const plants = ENGLISH_TOPICS.find(topic => topic.name === 'Природа');
  expect(plants.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 12], ['A2', 10], ['B1', 35]]);
  const additions = require('../scripts/custom-vocabulary.json').find(group => group.topic === plants.name).words;
  expect(additions).toHaveLength(18);
  ['A1', 'A2', 'B1'].forEach(level => {
    expect(additions.filter(entry => entry['рівень'] === level)).toHaveLength(6);
    expect(plants.folders.find(folder => folder.name === level).words).toEqual(expect.arrayContaining(additions.filter(entry => entry['рівень'] === level).map(entry => expect.objectContaining(entry))));
  });
  expect(new Set(additions.map(entry => entry.word.toLowerCase())).size).toBe(18);
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Думки, рішення та плани')).toBe(false);
  const thinking = ENGLISH_TOPICS.find(topic => topic.name === 'Мислення');
  const entries = thinking.folders.flatMap(folder => folder.words);
  expect(entries).toHaveLength(131);
  expect(new Set(entries.map(entry => entry.word.toLowerCase())).size).toBe(entries.length);
  expect(entries.filter(entry => entry.word === 'think').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(entries.filter(entry => entry.word === 'remember').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(entries.filter(entry => entry.word === 'in advance')).toHaveLength(1);
  expect(entries.map(entry => entry.word)).not.toContain('diary');
  expect(entries.map(entry => entry.word)).not.toContain('prepare');
  expect(entries.map(entry => entry.word)).toEqual(expect.arrayContaining(['make a booking', 'exam score', 'instead of']));
});
test('adds five age expressions to family A2 and removes repeated words', () => {
  const family = ENGLISH_TOPICS.find(topic => topic.name === 'Стосунки');
  expect(family.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 25], ['A2', 13], ['B1', 61]]);
  const entries = family.folders.flatMap(folder => folder.words);
  const words = entries.map(entry => entry.word);
  expect(new Set(words).size).toBe(words.length);
  const additions = require('../scripts/custom-vocabulary.json').find(group => group.topic === family.name).words;
  expect(additions.map(entry => entry.word)).toEqual(['older', 'younger', 'oldest', 'youngest', 'same age']);
  expect(family.folders.find(folder => folder.name === 'A2').words).toEqual(expect.arrayContaining(additions.map(entry => expect.objectContaining(entry))));
  expect(entries.filter(entry => entry.word === 'brother').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(entries.filter(entry => entry.word === 'wife').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(words).not.toContain('join');
  expect(words).not.toContain('team');
});
test('keeps only law and society, adds twenty A2 entries and routes safety vocabulary without duplicates', () => {
  const law = ENGLISH_TOPICS.find(topic => topic.name === 'Суспільство');
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Суспільство, закон і безпека')).toBe(false);
  expect(law.folders.map(folder => [folder.name, folder.words.length])).toEqual([['A1', 4], ['A2', 21], ['B1', 56]]);
  expect(law.folders.find(folder => folder.name === 'A1').words.map(entry => entry.word)).toEqual(['dangerous', 'helmet', 'safe', 'famous']);
  const lawEntries = law.folders.flatMap(folder => folder.words);
  const otherEntries = ENGLISH_TOPICS.filter(topic => topic !== law).flatMap(topic => topic.folders.flatMap(folder => folder.words));
  const otherWords = new Set(otherEntries.map(entry => entry.word.toLowerCase()));
  expect(lawEntries.filter(entry => otherWords.has(entry.word.toLowerCase()))).toEqual([]);
  expect(lawEntries.filter(entry => entry['тема'] === 'Безпека').every(entry => entry['рівень'] === 'A1')).toBe(true);
  const additions = require('../scripts/custom-vocabulary.json').find(group => group.topic === law.name).words;
  expect(additions).toHaveLength(20);
  expect(law.folders.find(folder => folder.name === 'A2').words).toEqual(expect.arrayContaining(additions.map(entry => expect.objectContaining(entry))));
  expect(law.folders.find(folder => folder.name === 'A2').words.map(entry => entry.word)).toEqual(expect.arrayContaining(['court', 'judge', 'lawyer', 'citizen', 'mayor', 'council']));
  const entriesIn = name => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
  const ecology = entriesIn('Природа');
  ['fire', 'burn'].forEach(word => expect(ecology.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual(['A2']));
  expect(ecology.map(entry => entry.word)).toEqual(expect.arrayContaining(['on fire', 'smoke']));
  const transport = entriesIn('Транспорт');
  ['crash', 'seat belt', 'driving licence'].forEach(word => expect(transport.filter(entry => entry.word === word)).toHaveLength(1));
  expect(entriesIn('Місто').filter(entry => entry.word === 'police station').map(entry => entry['рівень'])).toEqual(['A2']);
  expect([...lawEntries, ...otherEntries].some(entry => entry.word === 'fire engine')).toBe(false);
  expect(lawEntries.some(entry => entry.word === 'fine')).toBe(false);
  expect(entriesIn('Спорт').map(entry => entry.word)).toContain('tennis court');
  expect(entriesIn('Дозвілля').map(entry => entry.word)).toContain('competition judge');
});
test('distributes contextual actions while retaining a smaller general action set', () => {
  const actions = ENGLISH_TOPICS.find(topic => topic.name === 'Дії');
  const actionWords = actions.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(actionWords).toHaveLength(99);
  expect(actionWords).toEqual(expect.arrayContaining(['be', 'get', 'put', 'keep']));
  const animalWords = ENGLISH_TOPICS.find(topic => topic.name === 'Тварини').folders.flatMap(folder => folder.words.map(entry => entry.word));
  Object.entries({
    hide: 'A1',
    bite: 'B1',
    bury: 'B1',
    escape: 'B1',
    'get down': 'B1'
  }).forEach(([word, level]) => {
    expect(actions.folders.find(folder => folder.name === level).words.some(entry => entry.word === word)).toBe(true);
    expect(animalWords).not.toContain(word);
  });
  const moves = [['jump', 'Спорт', 'A1'], ['climb', 'Подорожі', 'A1'], ['hurry', 'Подорожі', 'A2'], ['add', 'Їжа', 'A1'], ['run', 'Спорт', 'A1'], ['know', 'Освіта', 'A1'], ['build', 'Місто', 'A1'], ['press', 'Технології', 'B1']];
  moves.forEach(([word, name, level]) => {
    expect(actionWords).not.toContain(word);
    const entries = ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words);
    expect(entries.filter(entry => entry.word === word).map(entry => entry['рівень'])).toEqual([level]);
  });
  const {
    deduplicateRelocatedWords
  } = require('../scripts/manual-topic-rules.cjs');
  const topic = {
    name: 'Спорт',
    folders: [{
      name: 'A1',
      words: [{
        word: 'run'
      }]
    }, {
      name: 'B1',
      words: [{
        word: 'run'
      }, {
        word: 'unrelated'
      }]
    }]
  };
  expect(deduplicateRelocatedWords(topic).folders[1].words).toEqual([{
    word: 'unrelated'
  }]);
});
test('separates finance and shopping, removes higher-level repeats and preserves different card meanings', () => {
  const finance = ENGLISH_TOPICS.find(topic => topic.name === 'Економіка');
  const shopping = ENGLISH_TOPICS.find(topic => topic.name === 'Покупки');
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
  const {
    curateEntry
  } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({
    word: 'card',
    'тема': 'Гроші',
    'рівень': 'B1'
  }).topic).toBe('Економіка');
  expect(curateEntry({
    word: 'card',
    'тема': 'Свята',
    'рівень': 'A2'
  }).topic).toBe('Дозвілля');
  expect(curateEntry({
    word: 'money',
    'тема': 'Гроші',
    'рівень': 'B1'
  })).toBeNull();
  const targetHas = (name, word) => ENGLISH_TOPICS.find(topic => topic.name === name).folders.flatMap(folder => folder.words).some(entry => entry.word === word);
  expect(targetHas('Подорожі', 'reception')).toBe(true);
  expect(targetHas('Транспорт', 'fare')).toBe(true);
  expect(targetHas('Здоров’я', 'wheelchair')).toBe(true);
});
test('separates travel and leisure and keeps hotel as the only intentional shared curated word', () => {
  const names = ['Місто', 'Географія', 'Подорожі', 'Дозвілля'];
  const topics = ENGLISH_TOPICS.filter(topic => names.includes(topic.name));
  const occurrences = new Map();
  topics.forEach(topic => topic.folders.forEach(folder => folder.words.forEach(entry => {
    const matches = occurrences.get(entry.word) || [];
    matches.push({
      topic: topic.name,
      level: folder.name
    });
    occurrences.set(entry.word, matches);
  })));
  [...occurrences].filter(([word]) => word !== 'hotel').forEach(([, matches]) => expect(matches).toHaveLength(1));
  expect(occurrences.get('hotel')).toEqual(expect.arrayContaining([{
    topic: 'Місто',
    level: 'A2'
  }, {
    topic: 'Подорожі',
    level: 'A2'
  }]));
  expect(occurrences.get('hotel')).toHaveLength(2);
  Object.entries({
    map: ['Географія', 'A1'],
    castle: ['Місто', 'A2'],
    view: ['Географія', 'A2'],
    abroad: ['Подорожі', 'B1'],
    seaside: ['Географія', 'B1']
  }).forEach(([word, [topic, level]]) => {
    expect(occurrences.get(word)).toEqual([{
      topic,
      level
    }]);
  });
  ['booking', 'flight', 'accommodation', 'museum'].forEach(word => expect(occurrences.get(word)[0].topic).toBe('Подорожі'));
  ['chess', 'party', 'go', 'deal', 'hobby'].forEach(word => expect(occurrences.get(word)[0].topic).toBe('Дозвілля'));
  expect(ENGLISH_TOPICS.some(topic => ['Дозвілля та подорожі', 'Світ і подорожі'].includes(topic.name))).toBe(false);
});
test('mobile selects share topic and level selection with the desktop navigation', async () => {
  await render(<App />);
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Їжа'
    }
  });
  await fireEvent.change(screen.getByLabelText('Level', {
    selector: 'select'
  }), {
    target: {
      value: 'B1'
    }
  });
  const folder = ENGLISH_TOPICS.find(topic => topic.name === 'Їжа').folders.find(folder => folder.name === 'B1');
  expect(screen.getByText(folder.words[0].word)).toBeTruthy();
  expect(within(screen.getByLabelText('Levels and folders')).getByRole('button', {
    name: 'B1',
    exact: true
  }).getAttribute('aria-pressed')).toBe('true');
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Тварини'
    }
  });
  expect(screen.getByLabelText('Level', {
    selector: 'select'
  }).value).toBe('B1');
  expect(screen.getByRole('progressbar', {
    name: 'Position in set'
  }).getAttribute('aria-valuenow')).toBe('1');
});
test('shows English topic labels and no language or interview controls', async () => {
  await render(<App />);
  const topics = within(screen.getByLabelText('Topics')).getAllByRole('button');
  expect(topics).toHaveLength(ENGLISH_TOPICS.length);
  for (const topic of topics) expect(topic.textContent).not.toMatch(/[А-Яа-яІіЇїЄєҐґ]/);
  expect(screen.queryByRole('button', {
    name: /Polish|Quiz|Додати мову|Ще/
  })).toBeNull();
});
test('cards handle empty and single-item sets and keep long content intact', async () => {
  const {
    rerender
  } = await render(<Cards words={[]} />);
  expect(screen.queryByRole('progressbar', {
    name: 'Position in set'
  })).toBeNull();
  const word = 'a very long expression without a short alternative';
  const translation = 'Довгий переклад '.repeat(20);
  const sentence = 'A long example sentence. '.repeat(30);
  rerender(<Cards words={[{
    word,
    translate: translation,
    sentence
  }]} />);
  expect(screen.getByRole('progressbar', {
    name: 'Position in set'
  }).getAttribute('aria-valuemax')).toBe('1');
  expect(screen.getByRole('button', {
    name: 'Previous card'
  }).disabled).toBe(true);
  expect(screen.getByRole('button', {
    name: 'Next card'
  }).disabled).toBe(true);
  expect(screen.getByText(word)).toBeTruthy();
  const card = screen.getByRole('button', {
    name: 'Flip flashcard'
  });
  await fireEvent.click(card);
  expect(card.getAttribute('aria-pressed')).toBe('true');
  expect(within(card).getByText(translation.trim())).toBeTruthy();
  expect(within(card).getAllByText(sentence.trim()).length).toBe(2);
});
test('selects a topic before its level, navigates cards', async () => {
  await render(<App />);
  await fireEvent.click(within(screen.getByLabelText('Topics')).getByRole('button', {
    name: 'Food',
    exact: true
  }));
  const topic = ENGLISH_TOPICS.find(topic => topic.name === 'Їжа');
  const folder = topic.folders.find(folder => folder.name === 'A1');
  await fireEvent.click(within(screen.getByLabelText('Levels and folders')).getByRole('button', {
    name: 'A1',
    exact: true
  }));
  expect(screen.getByText(folder.words[0].word)).toBeTruthy();
  expect(screen.getByRole('progressbar', {
    name: 'Position in set'
  }).getAttribute('aria-valuenow')).toBe('1');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Next card'
  }));
  expect(screen.getByText(folder.words[1].word)).toBeTruthy();
});
test('shares topic and level selection with desktop and supports keyboard flipping', async () => {
  await render(<App />);
  const topics = screen.getByLabelText('Topics');
  await fireEvent.click(within(topics).getByRole('button', {
    name: 'Food',
    exact: true
  }));
  const levels = screen.getByLabelText('Levels and folders');
  const lastLevel = within(levels).getAllByRole('button').slice(-1)[0];
  await fireEvent.click(lastLevel);
  expect(lastLevel.getAttribute('aria-pressed')).toBe('true');
  expect(lastLevel).toHaveAttribute('aria-current', 'true');
  const card = screen.getByRole('button', {
    name: 'Flip flashcard'
  });
  await fireEvent.keyDown(card, {
    key: 'Enter'
  });
  expect(card.getAttribute('aria-pressed')).toBe('true');
  await fireEvent.keyDown(card, {
    key: ' '
  });
  expect(card.getAttribute('aria-pressed')).toBe('false');
  await fireEvent.click(within(topics).getByRole('button', {
    name: 'Grammar',
    exact: true
  }));
  expect(within(screen.getByLabelText('Levels and folders')).getByRole('button', {
    name: lastLevel.getAttribute('aria-label'),
    exact: true
  }).getAttribute('aria-pressed')).toBe('true');
});
test('keeps interface, learning and translation languages independent', async () => {
  expect(languageSettings).toEqual({
    interfaceLanguage: 'en',
    learningLanguage: 'en',
    translationLanguage: 'uk'
  });
  await render(<App />);
  expect(document.documentElement.lang).toBe('en');
  const select = screen.getByLabelText('Topic', {
    selector: 'select'
  });
  expect(within(select).getByRole('option', {
    name: 'Food',
    hidden: true
  })).toHaveValue('Їжа');
});

