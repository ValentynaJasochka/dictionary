import { topicLabel } from '../../data/topicNames';
import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Editor, Fields, Field, Actions, ActionButton, EditorError } from './WordEditor.styled';
import { MatchDetails } from './WordSearch';

export const WordEditor = ({ topicName, folderName, onSave, onCancel, findDuplicates }) => {
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const save = fields => {
    try { onSave(fields); }
    catch { setError('Could not save this word. Check browser storage and try again.'); }
  };
  return (
    <Editor aria-labelledby="new-word-title" onChange={() => {
      setConfirmation(null);
      setError('');
    }} onSubmit={event => {
      event.preventDefault();
      if (confirmation) return;
      const data = new FormData(event.currentTarget);
      const fields = Object.fromEntries(['word', 'translate', 'sentence', 'sentence_translate'].map(name => [name, String(data.get(name) || '').trim()]));
      if (!fields.word || !fields.translate) { setError('Enter a word and a translation. Spaces alone are not enough.'); return; }
      const matches = findDuplicates?.(fields.word) || [];
      if (matches.length) {
        setError('');
        setConfirmation({ fields, matches });
        return;
      }
      save(fields);
    }} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); onCancel(); }
    }}>
      <h2 id="new-word-title">New word</h2>
      <p>{topicLabel(topicName)} · {folderName}<br />Enter a word and its Ukrainian translation. An example is optional.</p>
      <Fields>
        <Field><span>Word <small>Required</small></span>
          <input autoFocus name="word" aria-label="Word" required placeholder="Enter an English word" autoComplete="off" />
        </Field>
        <Field><span>Translation <small>Required</small></span>
          <input name="translate" aria-label="Translation" required placeholder="Enter the Ukrainian translation" autoComplete="off" />
        </Field>
        <Field><span>Example sentence <small>Optional</small></span>
          <textarea name="sentence" aria-label="Example sentence" placeholder="An example using this word" rows={3} />
        </Field>
        <Field><span>Sentence translation <small>Optional</small></span>
          <textarea name="sentence_translate" aria-label="Sentence translation" placeholder="Ukrainian translation of the example" rows={3} />
        </Field>
      </Fields>
      {confirmation && <section aria-label="Existing matches">
        <p role="status">This word is already in your dictionary. Save another card?</p>
        <ul>{confirmation.matches.map((match, index) => (
          <li key={index}><MatchDetails match={match} /></li>
        ))}</ul>
      </section>}
      {error && <EditorError role="alert">{error}</EditorError>}
      <Actions>
        <ActionButton type="button" onClick={onCancel}><X size={16} aria-hidden="true" />Cancel</ActionButton>
        {confirmation
          ? <ActionButton type="button" $primary onClick={() => save(confirmation.fields)}>
              <Check size={16} aria-hidden="true" />Save anyway
            </ActionButton>
          : <ActionButton type="submit" $primary><Check size={16} aria-hidden="true" />Save word</ActionButton>}
      </Actions>
    </Editor>
  );
};
