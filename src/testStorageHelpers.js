import { act, render as baseRender } from '@testing-library/react';
import { fireEvent as baseFireEvent } from '@testing-library/react';
import { UserDataProvider } from './storage/UserDataProvider';
import { createIndexedDBAdapter } from './storage/adapters';
import { createRepository } from './storage/repository';
import { ENGLISH_TOPICS } from './data/english-topics';
import { CUSTOM_WORDS_KEY, LEARNED_WORDS_KEY, HIDDEN_WORDS_KEY } from './storage/identity';

export let testAdapter;
let activeRepository;
beforeEach(() => { testAdapter = createIndexedDBAdapter(); });
export async function render(element) {
  const repository = createRepository(testAdapter, ENGLISH_TOPICS);
  activeRepository = repository;
  await repository.initialize();
  let view;
  await act(async () => {
    view = baseRender(element, { wrapper: ({ children }) => <UserDataProvider repository={repository}>{children}</UserDataProvider> });
  });
  return view;
}
export const fireEvent = Object.fromEntries(Object.keys(baseFireEvent).map(name => [name, async (...args) => {
  let result;
  await act(async () => {
    result = baseFireEvent[name](...args);
    await activeRepository?.whenIdle();
  });
  return result;
}]));
export async function readSaved(key) {
  const data = await testAdapter.read();
  const field = { [CUSTOM_WORDS_KEY]: 'customWords', [LEARNED_WORDS_KEY]: 'learnedWords', [HIDDEN_WORDS_KEY]: 'hiddenWords' }[key];
  return JSON.stringify(data[field]);
}
