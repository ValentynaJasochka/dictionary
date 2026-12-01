import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Editor, Fields, Field, Actions, ActionButton, EditorError } from './WordEditor.styled';

export const WordEditor = ({ topicName, folderName, onSave, onCancel }) => {
  const [error, setError] = useState('');
  return (
    <Editor aria-labelledby="new-word-title" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const fields = Object.fromEntries(['word', 'translate', 'sentence', 'sentence_translate'].map(name => [name, String(data.get(name) || '').trim()]));
      if (!fields.word || !fields.translate) { setError('Введіть слово та переклад. Поля не можуть містити лише пробіли.'); return; }
      try { onSave(fields); }
      catch { setError('Не вдалося зберегти слово в браузері. Перевірте доступ до локального сховища та спробуйте ще раз.'); }
    }} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); onCancel(); }
    }}>
      <h2 id="new-word-title">Нове слово</h2>
      <p>{topicName} · {folderName}<br />Заповніть слово та переклад. Приклад можна додати за бажанням.</p>
      <Fields>
        <Field><span>Слово <small>Обов’язково</small></span>
          <input autoFocus name="word" aria-label="Слово" required placeholder="Введіть нове слово" autoComplete="off" />
        </Field>
        <Field><span>Переклад <small>Обов’язково</small></span>
          <input name="translate" aria-label="Переклад" required placeholder="Введіть переклад" autoComplete="off" />
        </Field>
        <Field><span>Речення зі словом <small>Опційно</small></span>
          <textarea name="sentence" aria-label="Речення зі словом" placeholder="Приклад використання слова" rows={3} />
        </Field>
        <Field><span>Переклад речення <small>Опційно</small></span>
          <textarea name="sentence_translate" aria-label="Переклад речення" placeholder="Переклад прикладу" rows={3} />
        </Field>
      </Fields>
      {error && <EditorError role="alert">{error}</EditorError>}
      <Actions>
        <ActionButton type="button" onClick={onCancel}><X size={16} aria-hidden="true" />Скасувати</ActionButton>
        <ActionButton type="submit" $primary><Check size={16} aria-hidden="true" />Зберегти слово</ActionButton>
      </Actions>
    </Editor>
  );
};
