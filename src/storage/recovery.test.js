import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { UserDataProvider } from './UserDataProvider';
import { createRepository } from './repository';
import { createIndexedDBAdapter } from './adapters';
import { CUSTOM_WORDS_KEY } from './identity';

test('a failed migration shows recovery instead of an empty dictionary; retry preserves the repaired source', async () => {
  localStorage.clear();
  localStorage.setItem(CUSTOM_WORDS_KEY, '{broken');
  const adapter = createIndexedDBAdapter();
  const repository = createRepository(adapter, []);
  render(<UserDataProvider repository={repository}><p>Your dictionary is ready</p></UserDataProvider>);
  expect(await screen.findByRole('alert')).toHaveTextContent('Your data has not been reset');
  expect(screen.queryByText('Your dictionary is ready')).toBeNull();
  expect(await adapter.read()).toBeUndefined();
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toBe('{broken');
  localStorage.setItem(CUSTOM_WORDS_KEY, '{}');
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await waitFor(() => expect(screen.getByText('Your dictionary is ready')).toBeVisible());
});
