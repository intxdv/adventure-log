import { useEffect, useState } from 'react';

export type CursorMode = 'tactical' | 'default';

const STORAGE_KEY = 'adventure_log_cursor_mode';
const EVENT_NAME = 'adventure:cursor-mode';

export function getCursorMode(): CursorMode {
  if (typeof window === 'undefined') return 'tactical';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'default' ? 'default' : 'tactical';
  } catch {
    return 'tactical';
  }
}

export function setCursorMode(mode: CursorMode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent<CursorMode>(EVENT_NAME, { detail: mode }));
}

export function useCursorMode(): [CursorMode, (mode: CursorMode) => void] {
  const [mode, setModeState] = useState<CursorMode>(() => getCursorMode());

  useEffect(() => {
    const handleCustom = (e: Event) => {
      const next = (e as CustomEvent<CursorMode>).detail;
      if (next === 'tactical' || next === 'default') {
        setModeState(next);
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setModeState(getCursorMode());
      }
    };

    window.addEventListener(EVENT_NAME, handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return [mode, setCursorMode];
}
