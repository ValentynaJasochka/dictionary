import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Cards } from './components/Cards/Cards';

const words = [{ word: 'apple', translate: 'яблуко', sentence: 'An apple.' }, { word: 'book', translate: 'книга' }];
let synth;
beforeEach(() => {
  synth = { getVoices: jest.fn(() => [{ lang: 'en-US', localService: true }]), speak: jest.fn(), cancel: jest.fn() };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
  window.SpeechSynthesisUtterance = function(text) { this.text = text; };
});
afterEach(() => { cleanup(); delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; });
test('speaks the current English word without flipping and cancels on navigation', () => {
  render(<Cards words={words} />);
  fireEvent.click(screen.getByRole('button', { name: 'Hear pronunciation of apple' }));
  expect(synth.speak).toHaveBeenCalledTimes(1);
  expect(synth.speak.mock.calls[0][0]).toMatchObject({ text: 'apple', lang: 'en-US' });
  expect(screen.getByRole('button', { name: 'Flip flashcard' })).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(screen.getByRole('button', { name: 'Next card' }));
  expect(synth.cancel).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('button', { name: 'Hear pronunciation of book' })).toBeInTheDocument();
});
test('does not use remote voices', () => {
  synth.getVoices.mockReturnValue([{ lang: 'en-US', localService: false }]);
  render(<Cards words={words} />);
  fireEvent.click(screen.getByRole('button', { name: 'Hear pronunciation of apple' }));
  expect(synth.speak).not.toHaveBeenCalled();
  expect(screen.getByRole('status')).toHaveTextContent('No offline English voice');
});
test('handles unsupported browsers', () => {
  delete window.speechSynthesis;
  render(<Cards words={words} />);
  fireEvent.click(screen.getByRole('button', { name: 'Hear pronunciation of apple' }));
  expect(screen.getByRole('status')).toHaveTextContent('not supported');
});
