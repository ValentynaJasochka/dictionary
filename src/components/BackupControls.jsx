import { useAndroidBack } from '../mobile/backNavigation';
import { useEffect, useRef, useState } from 'react';
import { DatabaseBackup, Download, Upload, X } from 'lucide-react';
import styled from 'styled-components';
import { tokens as t } from '../designTokens';
import { useRepository } from '../storage/UserDataProvider';
import { MAX_BACKUP_BYTES } from '../storage/schema';
import { saveBackupFile } from '../storage/backupFiles';

const Trigger = styled.button`
  display: inline-flex; gap: 8px; align-items: center; justify-content: center;
  min-width: 44px; min-height: 44px; padding: 8px 12px; cursor: pointer;
  border: 1px solid currentColor; border-radius: ${t.radius.sm}; background: transparent; color: inherit;
  @media (max-width: 767px) { padding: 8px; > span { display: none; } }
`;
const Dialog = styled.dialog`
  position: fixed; width: min(520px, calc(100vw - 32px)); max-height: calc(100dvh - 40px - var(--safe-top) - var(--safe-bottom)); overflow-y: auto; overscroll-behavior: contain;
  padding: 24px; border: 1px solid ${t.color.border}; border-radius: ${t.radius.lg};
  background: ${t.color.surface}; color: ${t.color.text}; box-shadow: ${t.shadow.card};
  text-align: left; font-size: 15px; line-height: 1.5;
  &::backdrop { background: rgba(0, 0, 0, .45); }
  h2 { margin: 0 0 16px; font-size: 24px; }
  p { overflow-wrap: anywhere; }
  button { min-height: 44px; padding: 10px 14px; cursor: pointer; border: 1px solid ${t.color.border};
    border-radius: ${t.radius.sm}; background: ${t.color.panel}; color: ${t.color.text}; }
  button:disabled { opacity: .5; }
  button svg { vertical-align: middle; margin-right: 6px; }
  label { display: grid; gap: 8px; margin-block: 20px; }
  input { max-width: 100%; }
  footer { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
`;

function BackupDialog({ onClose }) {
  const repository = useRepository();
  const ref = useRef(null);
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const active = useRef(true);
  useAndroidBack(() => { if (!busy) onClose(); return true; }, true, 100);
  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    active.current = true;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    dialog.querySelector('button')?.focus();
    return () => { active.current = false; previousFocus?.focus(); };
  }, []);
  const chooseFile = async event => {
    const file = event.target.files?.[0];
    setPreview(null); setError(''); setMessage('');
    if (!file) return;
    setBusy(true);
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('Backup exceeds the 10 MB limit.');
      const incoming = repository.previewBackup(await file.text());
      if (active.current) setPreview(incoming);
    } catch (failure) { if (active.current) setError(failure.message || 'Could not read this backup.'); }
    finally { if (active.current) setBusy(false); }
  };
  const run = async action => {
    setBusy(true); setError(''); setMessage('');
    try { await action(); }
    catch (failure) { if (active.current) setError(failure.message || 'Could not save your data. Please try again.'); }
    finally { if (active.current) setBusy(false); }
  };
  return <Dialog ref={ref} aria-labelledby="backup-title" aria-modal="true" aria-busy={busy}
    onCancel={event => { if (busy) event.preventDefault(); else { event.preventDefault(); onClose(); } }}>
    <h2 id="backup-title">Backup & restore</h2>
    <p>Save your own cards, learned status and hidden cards to a file. The built-in dictionary stays in the app.</p>
    <button type="button" disabled={busy} onClick={() => run(async () => {
      await saveBackupFile(await repository.exportBackup());
      if (active.current) setMessage('Backup file prepared. Keep it somewhere safe.');
    })}><Download size={18} aria-hidden="true" />Export backup</button>
    <label>Import backup
      <input ref={fileRef} type="file" accept=".json,application/json" disabled={busy} onChange={chooseFile} />
    </label>
    <p>Import adds cards without duplicating matching IDs. Learned status and hidden cards are combined with your current data. Existing cards are kept.</p>
    {preview && <section aria-label="Backup preview">
      <p>{Object.values(preview.customWords).flat().length} custom cards · {Object.keys(preview.learnedWords).length} learned · {preview.hiddenWords.length} hidden</p>
      <button type="button" disabled={busy} onClick={() => run(async () => {
        await repository.importBackup(preview);
        if (active.current) {
          setPreview(null);
          if (fileRef.current) fileRef.current.value = '';
          setMessage('Backup imported. Your cards and progress are saved.');
        }
      })}><Upload size={18} aria-hidden="true" />Import and merge</button>
    </section>}
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
    <footer><button type="button" disabled={busy} onClick={onClose}><X size={18} aria-hidden="true" />Close</button></footer>
  </Dialog>;
}

export function BackupControls() {
  const [open, setOpen] = useState(false);
  return <><Trigger type="button" aria-label="Backup and restore" aria-haspopup="dialog" onClick={() => setOpen(true)}>
    <DatabaseBackup size={18} aria-hidden="true" /><span>Backup</span>
  </Trigger>{open && <BackupDialog onClose={() => setOpen(false)} />}</>;
}
