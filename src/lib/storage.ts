import type { SavedFavoriteItem } from '../types/issue';

const CHECKLIST_STORAGE_KEY = 'fcf:checklist-progress:v1';
const FAVORITES_STORAGE_KEY = 'fcf:favorites:v1';

type ChecklistMap = Record<string, Record<string, boolean>>;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function getChecklistProgress(issueKey: string): Record<string, boolean> {
  const all = readJson<ChecklistMap>(CHECKLIST_STORAGE_KEY, {});
  return all[issueKey] ?? {};
}

export function setChecklistStepDone(issueKey: string, stepId: string, done: boolean): Record<string, boolean> {
  const all = readJson<ChecklistMap>(CHECKLIST_STORAGE_KEY, {});
  const nextForIssue = { ...(all[issueKey] ?? {}), [stepId]: done };
  all[issueKey] = nextForIssue;
  writeJson(CHECKLIST_STORAGE_KEY, all);
  return nextForIssue;
}

export function resetChecklistProgress(issueKey: string): Record<string, boolean> {
  const all = readJson<ChecklistMap>(CHECKLIST_STORAGE_KEY, {});
  delete all[issueKey];
  writeJson(CHECKLIST_STORAGE_KEY, all);
  return {};
}

export function getFavorites(): SavedFavoriteItem[] {
  const items = readJson<SavedFavoriteItem[]>(FAVORITES_STORAGE_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function isFavorite(issueKey: string): boolean {
  return getFavorites().some((item) => item.key === issueKey);
}

export function toggleFavorite(item: Omit<SavedFavoriteItem, 'savedAt'>): SavedFavoriteItem[] {
  const current = getFavorites();
  const exists = current.some((entry) => entry.key === item.key);
  const next = exists
    ? current.filter((entry) => entry.key !== item.key)
    : [{ ...item, savedAt: new Date().toISOString() }, ...current];
  writeJson(FAVORITES_STORAGE_KEY, next);
  return next;
}
