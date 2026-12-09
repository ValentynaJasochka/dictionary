import { render, fireEvent } from "./testStorageHelpers";
import { screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Cards } from './components/Cards/Cards';
import { App } from './App';
import grammar from './data/english-topics/граматика.json';
import learning from './data/english-topics/освіта.json';
import law from './data/english-topics/суспільство.json';
const lessons = grammar.folders.flatMap(folder => folder.words);
const beginner = grammar.folders.find(folder => folder.name === 'A1').words;
beforeEach(() => localStorage.clear());
test('replaces every original grammar term with an explained construction or appropriate vocabulary', () => {
  const {
    terms,
    relocated
  } = require('../scripts/grammar-source-terms.json');
  const covered = new Set(lessons.flatMap(entry => entry.grammar.covers));
  expect(terms.filter(term => !covered.has(term) && !Object.values(relocated).flat().includes(term))).toEqual([]);
  expect(lessons).toHaveLength(75);
  expect(new Set(lessons.map(entry => entry.id)).size).toBe(lessons.length);
  lessons.forEach(entry => {
    expect(entry.kind).toBe('grammar');
    expect(entry.grammar.rule.length).toBeGreaterThan(45);
    expect(entry.grammar.pattern.trim()).not.toBe('');
    expect(entry.grammar.phrase.trim()).not.toBe('');
    expect(entry.grammar.exercise.prompt).toContain('___');
    const {
      options,
      answer,
      explanation
    } = entry.grammar.exercise;
    expect(new Set(options).size).toBe(options.length);
    expect(options).toContain(answer);
    expect(explanation.length).toBeGreaterThan(25);
  });
  const learningWords = learning.folders.flatMap(folder => folder.words.map(entry => entry.word));
  const lawWords = law.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(learningWords).toEqual(expect.arrayContaining(relocated['Освіта']));
  expect(lawWords).toEqual(expect.arrayContaining(relocated['Суспільство']));
});
test('shows a rule, phrase and practice with feedback, and resets the exercise on navigation', async () => {
  await render(<Cards words={beginner} mode="dictionary" topicName="Граматика" folderName="A1" />);
  expect(screen.getByRole('heading', {
    name: 'a / an: перша згадка'
  })).toBeVisible();
  expect(screen.getByText(/Вибір залежить від наступного звука/)).toBeVisible();
  expect(screen.getByText('an old bike')).toBeVisible();
  expect(screen.queryByRole('button', {
    name: 'Flip flashcard'
  })).not.toBeInTheDocument();
  const check = screen.getByRole('button', {
    name: 'Check answer'
  });
  expect(check).toBeDisabled();
  await fireEvent.keyDown(screen.getByRole('radio', {
    name: 'an'
  }), {
    key: 'ArrowRight'
  });
  expect(screen.getByRole('heading', {
    name: 'a / an: перша згадка'
  })).toBeVisible();
  await fireEvent.click(screen.getByRole('radio', {
    name: 'a'
  }));
  await fireEvent.click(check);
  expect(screen.getByRole('status')).toHaveTextContent('The correct answer is: an');
  expect(screen.getByRole('status')).toHaveTextContent('голосного звука');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Try again'
  }));
  await fireEvent.click(screen.getByRole('radio', {
    name: 'an'
  }));
  await fireEvent.click(screen.getByRole('button', {
    name: 'Check answer'
  }));
  expect(screen.getByRole('status')).toHaveTextContent('Correct!');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Next card'
  }));
  expect(screen.getByRole('heading', {
    name: 'the: уже відомий предмет'
  })).toBeVisible();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByRole('button', {
    name: 'Check answer'
  })).toBeDisabled();
});
test('filters grammar by section, tracks lessons, and resets sections when changing levels', async () => {
  await render(<App />);
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Граматика'
    }
  });
  await fireEvent.change(screen.getByLabelText('Level', {
    selector: 'select'
  }), {
    target: {
      value: 'A1'
    }
  });
  expect(screen.getByRole('heading', {
    name: 'Grammar in phrases'
  })).toBeVisible();
  expect(screen.queryByRole('button', {
    name: 'Add word'
  })).not.toBeInTheDocument();
  await fireEvent.change(screen.getByRole('combobox', {
    name: 'Grammar section'
  }), {
    target: {
      value: 'Артиклі'
    }
  });
  expect(screen.getByText('Learned 0 of 2 lessons')).toBeVisible();
  await fireEvent.click(screen.getByRole('button', {
    name: 'Mark as learned'
  }));
  expect(screen.getByText('Learned 1 of 2 lessons')).toBeVisible();
  await fireEvent.click(within(screen.getByRole('group', {
    name: 'Lesson groups'
  })).getByRole('button', {
    name: 'Learned'
  }));
  expect(screen.getByRole('heading', {
    name: 'a / an: перша згадка'
  })).toBeVisible();
  await fireEvent.click(screen.getByRole('button', {
    name: 'All lessons'
  }));
  await fireEvent.change(screen.getByRole('combobox', {
    name: 'Grammar section'
  }), {
    target: {
      value: 'Займенники'
    }
  });
  expect(screen.getByRole('heading', {
    name: 'I / he / they: хто виконує дію'
  })).toBeVisible();
  await fireEvent.change(screen.getByLabelText('Level', {
    selector: 'select'
  }), {
    target: {
      value: 'A2'
    }
  });
  expect(screen.getByRole('combobox', {
    name: 'Grammar section'
  })).toHaveValue('all');
  expect(screen.getByRole('heading', {
    name: 'Без артикля: загальне значення'
  })).toBeVisible();
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Їжа'
    }
  });
  expect(screen.getByRole('button', {
    name: 'Add word'
  })).toBeVisible();
  expect(screen.getByRole('button', {
    name: 'Flip flashcard'
  })).toBeVisible();
});


