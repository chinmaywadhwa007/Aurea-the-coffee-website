import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'aurea-saved-drinks-v1';

function readInitial(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function useSavedDrinks() {
  const [savedIds, setSavedIds] = useState<string[]>(readInitial);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors in private browsing environments
    }
  }, [savedIds]);

  const toggleSave = useCallback((id: string): boolean => {
    let added = false;
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        added = false;
        return prev.filter((item) => item !== id);
      }
      added = true;
      return [...prev, id];
    });
    return added;
  }, []);

  const clearSaved = useCallback(() => {
    setSavedIds([]);
  }, []);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  return { savedIds, toggleSave, clearSaved, isSaved };
}
