import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PronunciationButton } from '../components/Cards/PronunciationButton';
import { speakAndroidWord, stopAndroidSpeech } from './offlineSpeech';

jest.mock('./offlineSpeech', () => ({ isAndroidSpeech: () => true,
  speakAndroidWord: jest.fn().mockResolvedValue(undefined), stopAndroidSpeech: jest.fn().mockResolvedValue(undefined) }));
afterEach(() => jest.clearAllMocks());
beforeEach(() => {
  speakAndroidWord.mockResolvedValue(undefined);
  stopAndroidSpeech.mockResolvedValue(undefined);
});

test('uses native Android speech and stops when the word changes', async () => {
  const view = render(<PronunciationButton text="apple" />);
  fireEvent.click(screen.getByRole('button', { name: 'Hear pronunciation of apple' }));
  expect(speakAndroidWord).toHaveBeenCalledWith('apple');
  view.rerender(<PronunciationButton text="book" />);
  expect(stopAndroidSpeech).toHaveBeenCalledTimes(1);
});

test('explains a missing offline voice without using browser or network speech', async () => {
  speakAndroidWord.mockRejectedValueOnce(new Error('No offline English voice is available.'));
  render(<PronunciationButton text="apple" />);
  fireEvent.click(screen.getByRole('button', { name: 'Hear pronunciation of apple' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('No offline English voice'));
});

test('does not show an old pronunciation error on a different card', async () => {
  let rejectSpeech;
  speakAndroidWord.mockImplementationOnce(() => new Promise((resolve, reject) => { rejectSpeech = reject; }));
  const view = render(<PronunciationButton text="apple" />);
  fireEvent.click(screen.getByRole('button', { name: 'Hear pronunciation of apple' }));
  view.rerender(<PronunciationButton text="book" />);
  await act(async () => { rejectSpeech(new Error('Pronunciation interrupted.')); });
  expect(screen.queryByRole('status')).toBeNull();
});
