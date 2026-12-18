import { useCallback, useEffect, useRef, useState } from 'react';
import type { LabState } from '../types/coffee';

export interface SavedCustomBuild {
  id: string;
  name: string;
  subtitle: string;
  score: number;
  totalMl: number;
  caffeine: number;
  lab: LabState;
  savedAt: string;
}

interface StoredTastingList {
  drinks: string[];
  tonics: string[];
  signatures: string[];
  builds: SavedCustomBuild[];
}

const LEGACY_KEY = 'aurea-saved-drinks-v1';
const STORAGE_KEY = 'aurea-tasting-list-v2';

function readInitial(): StoredTastingList {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<StoredTastingList>;
      return {
        drinks: Array.isArray(parsed.drinks)
          ? parsed.drinks.filter((x): x is string => typeof x === 'string')
          : [],
        tonics: Array.isArray(parsed.tonics)
          ? parsed.tonics.filter((x): x is string => typeof x === 'string')
          : [],
        signatures: Array.isArray(parsed.signatures)
          ? parsed.signatures.filter((x): x is string => typeof x === 'string')
          : [],
        builds: Array.isArray(parsed.builds) ? parsed.builds : [],
      };
    }

    // Backward-compatible migration from v1 drink-only bookmarks
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const parsed: unknown = JSON.parse(legacy);
      if (Array.isArray(parsed)) {
        return {
          drinks: parsed.filter((x): x is string => typeof x === 'string'),
          tonics: [],
          signatures: [],
          builds: [],
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { drinks: [], tonics: [], signatures: [], builds: [] };
}

export function useSavedDrinks() {
  const [data, setData] = useState<StoredTastingList>(readInitial);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const toggleSave = useCallback((id: string): boolean => {
    const added = !dataRef.current.drinks.includes(id);
    setData((prev) => {
      if (prev.drinks.includes(id)) {
        return { ...prev, drinks: prev.drinks.filter((item) => item !== id) };
      }
      return { ...prev, drinks: [...prev.drinks, id] };
    });
    return added;
  }, []);

  const toggleSaveTonic = useCallback((id: string): boolean => {
    const added = !dataRef.current.tonics.includes(id);
    setData((prev) => {
      if (prev.tonics.includes(id)) {
        return { ...prev, tonics: prev.tonics.filter((item) => item !== id) };
      }
      return { ...prev, tonics: [...prev.tonics, id] };
    });
    return added;
  }, []);

  const toggleSaveSignature = useCallback((id: string): boolean => {
    const added = !dataRef.current.signatures.includes(id);
    setData((prev) => {
      if (prev.signatures.includes(id)) {
        return { ...prev, signatures: prev.signatures.filter((item) => item !== id) };
      }
      return { ...prev, signatures: [...prev.signatures, id] };
    });
    return added;
  }, []);

  const saveCustomBuild = useCallback((build: Omit<SavedCustomBuild, 'id' | 'savedAt'>): boolean => {
    const signature = JSON.stringify(build.lab);
    const exists = dataRef.current.builds.some((b) => JSON.stringify(b.lab) === signature);
    if (exists) return false;

    const nextBuild: SavedCustomBuild = {
      ...build,
      id: `build-${Date.now()}`,
      savedAt: new Date().toLocaleDateString(),
    };
    setData((prev) => {
      if (prev.builds.some((b) => JSON.stringify(b.lab) === signature)) {
        return prev;
      }
      return { ...prev, builds: [nextBuild, ...prev.builds] };
    });
    return true;
  }, []);

  const removeCustomBuild = useCallback((id: string) => {
    setData((prev) => ({ ...prev, builds: prev.builds.filter((b) => b.id !== id) }));
  }, []);

  const clearSaved = useCallback(() => {
    setData({ drinks: [], tonics: [], signatures: [], builds: [] });
  }, []);

  const isSaved = useCallback((id: string) => data.drinks.includes(id), [data.drinks]);
  const isTonicSaved = useCallback((id: string) => data.tonics.includes(id), [data.tonics]);
  const isSignatureSaved = useCallback((id: string) => data.signatures.includes(id), [data.signatures]);

  const totalCount =
    data.drinks.length + data.tonics.length + data.signatures.length + data.builds.length;

  return {
    savedIds: data.drinks,
    savedTonicIds: data.tonics,
    savedSignatureIds: data.signatures,
    savedBuilds: data.builds,
    totalCount,
    toggleSave,
    toggleSaveTonic,
    toggleSaveSignature,
    saveCustomBuild,
    removeCustomBuild,
    clearSaved,
    isSaved,
    isTonicSaved,
    isSignatureSaved,
  };
}
