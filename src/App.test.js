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
  expect(entries).toHaveLength(4186);
  expect(countsByLevel).toEqual({ A1: 855, A2: 495, B1: 2836 });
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
  expect(routineWords).toHaveLength(36);
  expect(routineWords).toEqual(expect.arrayContaining(['get up', 'go to bed', 'get dressed', 'routine', 'housework', 'wash up', 'ironing']));
  const homeWords = home.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(homeWords).toHaveLength(130);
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
  const clothing = ENGLISH_TOPICS.find(topic => topic.name === 'Одяг та аксесуари');
  const clothingWords = clothing.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(clothingWords).toHaveLength(69);
  expect(clothingWords).not.toContain('rucksack');
  expect(clothing.folders.find(folder => folder.name === 'A2').words.some(entry => entry.word === 'pyjamas / pajamas')).toBe(true);
  const health = ENGLISH_TOPICS.find(topic => topic.name === 'Здоров’я та догляд за собою');
  const healthEntries = health.folders.flatMap(folder => folder.words);
  expect(healthEntries).toHaveLength(86);
  expect(healthEntries.filter(entry => entry.word === 'toothache').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(healthEntries.filter(entry => entry.word === 'medicine').map(entry => entry['рівень'])).toEqual(['A2']);
  expect(healthEntries.filter(entry => entry.word === 'stomach-ache').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(healthEntries.filter(entry => entry.word === 'wake up')).toHaveLength(1);
  const world = ENGLISH_TOPICS.find(topic => topic.name === 'Світ та географія');
  const mouth = world.folders.find(folder => folder.name === 'B1').words.find(entry => entry.word === 'mouth of a river');
  expect(mouth.translate).toBe('гирло річки');
  expect(mouth.sentence).toContain('mouth of the river');
});

test('keeps geographical vocabulary separate from ecology without repeated sea entries', () => {
  expect(ENGLISH_TOPICS.some(topic => topic.name === 'Природа та довкілля')).toBe(false);
  const world = ENGLISH_TOPICS.find(topic => topic.name === 'Світ та географія');
  const ecology = ENGLISH_TOPICS.find(topic => topic.name === 'Довкілля та екологія');
  const worldEntries = world.folders.flatMap(folder => folder.words);
  const ecologyWords = ecology.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(worldEntries).toHaveLength(79);
  expect(ecologyWords).toHaveLength(29);
  expect(ecologyWords.filter(word => worldEntries.some(entry => entry.word === word))).toEqual([]);
  expect(worldEntries.map(entry => entry.word)).toEqual(expect.arrayContaining(['lake', 'forest', 'river', 'cave', 'landscape', 'river bank']));
  expect(worldEntries.filter(entry => entry.word === 'sea').map(entry => entry['рівень'])).toEqual(['A1']);
  expect(ecologyWords).toEqual(expect.arrayContaining(['environment', 'climate change', 'pollution', 'recycle', 'wildlife', 'reduce']));
  const { curateEntry } = require('../scripts/manual-topic-rules.cjs');
  expect(curateEntry({ word: 'bank', 'тема': 'Природа', 'рівень': 'B1' }).entry.word).toBe('river bank');
  expect(curateEntry({ word: 'sea', 'тема': 'Географія', 'рівень': 'B1' })).toBeNull();
});

test('distributes contextual actions while retaining a smaller general action set', () => {
  const actions = ENGLISH_TOPICS.find(topic => topic.name === 'Дії та рух');
  const actionWords = actions.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(actionWords).toHaveLength(64);
  expect(actionWords).toEqual(expect.arrayContaining(['be', 'get', 'put', 'keep']));
  const moves = [
    ['bite', 'Тварини', 'B1'], ['jump', 'Дозвілля', 'A1'],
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
  const names = ['Місто та місцевість', 'Світ та географія', 'Подорожі', 'Дозвілля'];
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
  Object.entries({ map: 'A1', castle: 'A2', view: 'A2', abroad: 'B1', seaside: 'B1' }).forEach(([word, level]) => {
    expect(occurrences.get(word)).toEqual([{ topic: 'Світ та географія', level }]);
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
