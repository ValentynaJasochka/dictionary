import { act, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { render, fireEvent } from '../testStorageHelpers';
import { App } from '../App';
import { dispatchAndroidBack } from './backNavigation';

beforeEach(() => localStorage.clear());

test('Back closes backup, then cancels an editor, then restores a flipped card', async () => {
  await render(<App />);
  await fireEvent.click(screen.getByRole('button', { name: 'Flip flashcard' }));
  await fireEvent.click(screen.getByRole('button', { name: 'Add word' }));
  await fireEvent.click(screen.getByRole('button', { name: 'Backup and restore' }));
  act(() => expect(dispatchAndroidBack()).toBe(true));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('form', { name: 'New word' })).toBeVisible();
  act(() => expect(dispatchAndroidBack()).toBe(true));
  expect(screen.queryByRole('form')).toBeNull();
  act(() => expect(dispatchAndroidBack()).toBe(true));
  expect(screen.getByRole('button', { name: 'Flip flashcard' })).toHaveAttribute('aria-pressed', 'false');
  expect(dispatchAndroidBack()).toBe(false);
});

test('Back dismisses deletion and search without deleting or leaving the app', async () => {
  await render(<App />);
  await fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'apple' } });
  await fireEvent.click(screen.getByRole('button', { name: 'Delete word' }));
  act(() => expect(dispatchAndroidBack()).toBe(true));
  expect(screen.queryByRole('region', { name: 'Confirm deletion' })).toBeNull();
  expect(screen.getByRole('searchbox')).toHaveValue('apple');
  act(() => expect(dispatchAndroidBack()).toBe(true));
  expect(screen.getByRole('searchbox')).toHaveValue('');
});
