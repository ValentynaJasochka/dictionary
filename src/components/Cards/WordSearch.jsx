import { useAndroidBack } from '../../mobile/backNavigation';
import { topicLabel } from '../../data/topicNames';
import { useDeferredValue, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { Search, X } from 'lucide-react';
import { ActionButton, Field } from './WordEditor.styled';

const PAGE_SIZE = 25;

const SearchPanel = styled.section`
  max-width: 660px;
  margin: 0 auto 10px;
  > button { display: none; }
  @media (max-width: 767px) {
    > button { display: inline-flex; }
    > label { display: ${({ $open }) => $open ? 'flex' : 'none'}; margin-top: ${({ $open }) => $open ? '8px' : '0'}; }
  }
  p { margin: 10px 0; font-size: 13px; }
`;

const Results = styled.ul`
  display: grid;
  gap: 6px;
  padding: 0;
  margin: 0 0 10px;
  list-style: none;
  button { width: 100%; justify-content: flex-start; text-align: left; }
  span, small { display: block; overflow-wrap: anywhere; }
`;

export const MatchDetails = ({ match: { entry, topic, folder } }) => (
  <span>
    <span><strong>{entry.word}</strong> — {entry.translate || 'No translation yet'}</span>
    <small>{topicLabel(topic.name)} · {folder.name}</small>
  </span>
);

export const WordSearch = ({ search, onSelect }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  useAndroidBack(() => { setOpen(false); setQuery(''); toggleRef.current?.focus(); return true; }, open || Boolean(query), 40);
  const deferredQuery = useDeferredValue(query);
  const matches = useMemo(() => search(deferredQuery), [search, deferredQuery]);
  return (
    <SearchPanel role="search" aria-label="Dictionary" $open={open}>
      <ActionButton type="button" ref={toggleRef} aria-expanded={open} aria-label={open ? 'Close search' : 'Open search'} onClick={() => {
        setOpen(!open);
        if (open) setQuery('');
        else requestAnimationFrame(() => inputRef.current?.focus());
      }}>{open ? <X size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}Search</ActionButton>
      <Field>
        <span>Search all groups</span>
        <input ref={inputRef} onKeyDown={event => {
            if (event.key === 'Escape') { setOpen(false); setQuery(''); toggleRef.current?.focus(); }
          }} type="search" value={query} placeholder="English word or Ukrainian translation"
          onChange={event => { setQuery(event.target.value); setLimit(PAGE_SIZE); }} />
      </Field>
      {query.trim() && <>
        <p role="status">{matches.length ? `Cards found: ${matches.length}` : 'No matches found.'}</p>
        {!!matches.length && <Results aria-label="Search results">
          {matches.slice(0, limit).map((match, index) => (
            <li key={index}>
              <ActionButton type="button" onClick={() => { onSelect(match); setQuery(''); setLimit(PAGE_SIZE); }}>
                <MatchDetails match={match} />
              </ActionButton>
            </li>
          ))}
        </Results>}
        {limit < matches.length && <ActionButton type="button" onClick={() => setLimit(limit + PAGE_SIZE)}>
          Show more
        </ActionButton>}
      </>}
    </SearchPanel>
  );
};
