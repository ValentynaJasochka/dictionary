import { Capacitor, registerPlugin } from '@capacitor/core';

const LocalBackup = registerPlugin('LocalBackup');

export async function saveBackupFile(text) {
  const filename = `vocafold-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  if (Capacitor.getPlatform() === 'android') {
    await LocalBackup.save({ data: text, filename });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


