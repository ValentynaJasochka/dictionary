import { useEffect, useRef } from 'react';

const handlers = [];
export function dispatchAndroidBack() {
  for (const entry of [...handlers].sort((a, b) => b.priority - a.priority || b.order - a.order)) {
    if (entry.callback()) return true;
  }
  return false;
}

let order = 0;
export function useAndroidBack(callback, enabled = true, priority = 0) {
  const ref = useRef(callback);
  ref.current = callback;
  useEffect(() => {
    if (!enabled) return;
    const entry = { callback: () => ref.current(), priority, order: ++order };
    handlers.push(entry);
    return () => { const index = handlers.indexOf(entry); if (index >= 0) handlers.splice(index, 1); };
  }, [enabled, priority]);
}
