import { revealAndroidApp } from '../mobile/AndroidRuntime';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ENGLISH_TOPICS } from '../data/english-topics';
import { getDefaultAdapter } from './adapters';
import { createRepository } from './repository';

const Context = createContext(null);
export function UserDataProvider({ children, repository: supplied }) {
  const repositoryRef = useRef(null);
  if (!repositoryRef.current) repositoryRef.current = supplied || createRepository(getDefaultAdapter(), ENGLISH_TOPICS);
  const repository = repositoryRef.current;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    repository.initialize().then(() => { if (active) setReady(true); }).catch(failure => {
      if (active) setError(`${failure.message || 'Could not open your saved data.'} Your data has not been reset.`);
    });
    return () => { active = false; };
  }, [repository, attempt]);
  useEffect(() => { if (ready || error) revealAndroidApp(); }, [ready, error]);
  if (!ready) return <main style={{ padding: 24 }} aria-busy={!error}>
    {error ? <><p role="alert">{error}</p><button onClick={() => { setError(''); setAttempt(value => value + 1); }}>Retry</button></> :
      <p role="status">Opening your dictionary…</p>}
  </main>;
  return <Context.Provider value={repository}>{children}</Context.Provider>;
}

export const useRepository = () => {
  const repository = useContext(Context);
  if (!repository) throw new Error('UserDataProvider is required.');
  return repository;
};
export const useUserData = () => {
  const repository = useRepository();
  const data = useSyncExternalStore(repository.subscribe, repository.getSnapshot);
  return { data, repository };
};
