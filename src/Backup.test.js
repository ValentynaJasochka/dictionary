import { screen, within, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { render, fireEvent, testAdapter } from './testStorageHelpers';
import { App } from './App';
import { saveBackupFile } from './storage/backupFiles';
import { emptyData, serializeBackup } from './storage/schema';
import { wordGroupKey } from './storage/identity';

jest.mock('./storage/backupFiles', () => ({ saveBackupFile: jest.fn().mockResolvedValue(undefined) }));
beforeEach(() => { localStorage.clear(); jest.clearAllMocks(); });

const backup = () => serializeBackup({ ...emptyData(), customWords: {
  [wordGroupKey('en', 'Їжа', 'A1')]: [{ id: 'my-offline-card', word: 'herbal tea', translate: 'трав’яний чай', sentence: '', sentence_translate: '' }],
}, learnedWords: { 'card:my-offline-card': true } });

test('previews a backup before saving, merges it, exports it and restores focus', async () => {
  await render(<App />);
  const trigger = screen.getByRole('button', { name: 'Backup and restore' });
  trigger.focus();
  await fireEvent.click(trigger);
  const dialog = within(screen.getByRole('dialog', { name: 'Backup & restore' }));
  const file = new File([backup()], 'vocafold.json', { type: 'application/json' });
  file.text = () => Promise.resolve(backup());
  await fireEvent.change(dialog.getByLabelText('Import backup'), { target: { files: [file] } });
  expect(dialog.getByRole('region', { name: 'Backup preview' })).toHaveTextContent('1 custom cards');
  expect((await testAdapter.read()).customWords).toEqual({});
  await fireEvent.click(dialog.getByRole('button', { name: 'Import and merge' }));
  expect(dialog.getByRole('status')).toHaveTextContent('Backup imported');
  expect(Object.values((await testAdapter.read()).customWords).flat()[0].id).toBe('my-offline-card');
  await fireEvent.click(dialog.getByRole('button', { name: 'Export backup' }));
  await waitFor(() => expect(dialog.getByRole('status')).toHaveTextContent('Backup file prepared'));
  expect(JSON.parse(saveBackupFile.mock.calls[0][0]).data.learnedWords).toEqual({ 'card:my-offline-card': true });
  await fireEvent.click(dialog.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(trigger).toHaveFocus();
});

test('rejects invalid files and keeps the preview available after a failed database write', async () => {
  await render(<App />);
  await fireEvent.click(screen.getByRole('button', { name: 'Backup and restore' }));
  const dialog = within(screen.getByRole('dialog'));
  const choose = async text => {
    const file = new File([text], 'backup.json');
    file.text = () => Promise.resolve(text);
    await fireEvent.change(dialog.getByLabelText('Import backup'), { target: { files: [file] } });
  };
  await choose('{broken');
  expect(dialog.getByRole('alert')).toHaveTextContent('not a valid JSON');
  expect(dialog.queryByRole('button', { name: 'Import and merge' })).toBeNull();
  await choose(backup());
  jest.spyOn(testAdapter, 'write').mockRejectedValueOnce(new Error('Disk full'));
  await fireEvent.click(dialog.getByRole('button', { name: 'Import and merge' }));
  expect(dialog.getByRole('alert')).toHaveTextContent('Disk full');
  expect((await testAdapter.read()).customWords).toEqual({});
  await fireEvent.click(dialog.getByRole('button', { name: 'Import and merge' }));
  expect(dialog.getByRole('status')).toHaveTextContent('Backup imported');
});
