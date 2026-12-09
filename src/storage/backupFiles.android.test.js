import { Capacitor, __testBackup } from '@capacitor/core';
import { saveBackupFile } from './backupFiles';

jest.mock('@capacitor/core', () => {
  const nativeBackup = { save: jest.fn() };
  return { ...jest.requireActual('@capacitor/core'),
    Capacitor: { getPlatform: jest.fn() }, registerPlugin: () => nativeBackup, __testBackup: nativeBackup };
});
beforeEach(() => {
  Capacitor.getPlatform.mockReturnValue('android');
  __testBackup.save.mockResolvedValue(undefined);
});

test('exports Android backups through the system Save dialog', async () => {
  await saveBackupFile('{"app":"Vocafold"}');
  expect(__testBackup.save).toHaveBeenCalledWith({ data: '{"app":"Vocafold"}',
    filename: expect.stringMatching(/^vocafold-backup-.*\.json$/) });
});

test('a canceled native save is never reported as a successful export', async () => {
  __testBackup.save.mockRejectedValueOnce(new Error('Backup export canceled.'));
  await expect(saveBackupFile('{}')).rejects.toThrow('Backup export canceled.');
});
