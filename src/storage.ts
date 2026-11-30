import { initialState } from './state';
import type { AppState } from './types';

const KEY = 'vuorojen-ohjaus:v1';

function isValid(value: unknown): value is AppState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<AppState>;
  return (
    Array.isArray(v.shifts) &&
    Array.isArray(v.absentWorkerIds) &&
    Array.isArray(v.log) &&
    typeof v.nextLogId === 'number'
  );
}

/** Demo state lives in the browser only. Falls back to seed data on any problem. */
export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValid(parsed)) return parsed;
    }
  } catch {
    // Storage unavailable or corrupted: start fresh.
  }
  return initialState();
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ignore: the demo still works without persistence.
  }
}
