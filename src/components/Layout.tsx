import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { COFFEE_DRINKS } from '../data/coffeeData';
import { ESPRESSO_TONICS } from '../data/espressoTonics';
import { WORLD_SIGNATURES } from '../data/worldSignatures';
import { useSavedDrinks, type SavedCustomBuild } from '../hooks/useSavedDrinks';
import { useTheme } from '../hooks/useTheme';
import type { LabState } from '../types/coffee';
import { emitSaveFlight } from '../utils/saveFlightBus';
import { emitToast } from '../utils/toastBus';
import { CommandPalette } from './CommandPalette';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileBottomNav } from './MobileBottomNav';
import { SavedDrawer } from './SavedDrawer';
import { SaveFlightOverlay } from './SaveFlightOverlay';
import { Toast } from './Toast';

export interface AppOutletContext {
  savedIds: string[];
  savedTonicIds: string[];
  savedSignatureIds: string[];
  savedBuilds: SavedCustomBuild[];
  isSaved: (id: string) => boolean;
  isTonicSaved: (id: string) => boolean;
  isSignatureSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
  onToggleSaveTonic: (id: string) => void;
  onToggleSaveSignature: (id: string) => void;
  onSaveCustomBuild: (build: Omit<SavedCustomBuild, 'id' | 'savedAt'>) => void;
  onRemoveCustomBuild: (id: string) => void;
  notify: (msg: string) => void;
  lab: LabState;
  setLab: (next: LabState) => void;
}

export function Layout() {
  const { pathname } = useLocation();
  const {
    savedIds,
    savedTonicIds,
    savedSignatureIds,
    savedBuilds,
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
  } = useSavedDrinks();
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [lab, setLab] = useState<LabState>({
    base: 'espresso',
    bean: 'arabica',
    liquid: 'whole-milk',
    infusion: 'cardamom',
    serve: 'hot',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('modal-open', drawerOpen || searchOpen);
    return () => document.body.classList.remove('modal-open');
  }, [drawerOpen, searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const notify = useCallback((msg: string) => {
    emitToast(msg);
  }, []);

  const handleToggleTheme = useCallback(() => {
    toggleTheme();
    emitToast(theme === 'porcelain' ? 'Obsidian & Gold theme activated' : 'Porcelain & Gold theme activated');
  }, [theme, toggleTheme]);

  const handleOpenSearch = useCallback(() => setSearchOpen(true), []);
  const handleCloseSearch = useCallback(() => setSearchOpen(false), []);
  const handleOpenSaved = useCallback(() => setDrawerOpen(true), []);
  const handleCloseSaved = useCallback(() => setDrawerOpen(false), []);

  const handleRemoveBuild = useCallback(
    (id: string) => {
      removeCustomBuild(id);
      emitToast('Removed custom build');
    },
    [removeCustomBuild]
  );

  const handleLoadBuild = useCallback((nextLab: LabState, name: string) => {
    setLab(nextLab);
    emitToast(`Loaded "${name}" into Pairing Lab`);
  }, []);

  const handleClearAll = useCallback(() => {
    clearSaved();
    emitToast('Tasting list cleared');
  }, [clearSaved]);

  const handleToggleSave = useCallback(
    (id: string) => {
      const drink = COFFEE_DRINKS.find((d) => d.id === id);
      const added = toggleSave(id);
      if (added) emitSaveFlight();
      if (drink) {
        notify(added ? `Saved ${drink.name} to Tasting List` : `Removed ${drink.name}`);
      }
    },
    [notify, toggleSave]
  );

  const handleToggleSaveTonic = useCallback(
    (id: string) => {
      const tonic = ESPRESSO_TONICS.find((t) => t.id === id);
      const added = toggleSaveTonic(id);
      if (added) emitSaveFlight();
      if (tonic) {
        notify(added ? `Saved ${tonic.name} to Tonics list` : `Removed ${tonic.name}`);
      }
    },
    [notify, toggleSaveTonic]
  );

  const handleToggleSaveSignature = useCallback(
    (id: string) => {
      const sig = WORLD_SIGNATURES.find((w) => w.id === id);
      const added = toggleSaveSignature(id);
      if (added) emitSaveFlight();
      if (sig) {
        notify(added ? `Saved ${sig.name} to Heritage list` : `Removed ${sig.name}`);
      }
    },
    [notify, toggleSaveSignature]
  );

  const handleSaveCustomBuild = useCallback(
    (build: Omit<SavedCustomBuild, 'id' | 'savedAt'>) => {
      const added = saveCustomBuild(build);
      if (added) emitSaveFlight();
      notify(added ? `Saved "${build.name}" to Lab Builds` : `"${build.name}" is already saved`);
    },
    [notify, saveCustomBuild]
  );

  const contextValue = useMemo<AppOutletContext>(
    () => ({
      savedIds,
      savedTonicIds,
      savedSignatureIds,
      savedBuilds,
      isSaved,
      isTonicSaved,
      isSignatureSaved,
      onToggleSave: handleToggleSave,
      onToggleSaveTonic: handleToggleSaveTonic,
      onToggleSaveSignature: handleToggleSaveSignature,
      onSaveCustomBuild: handleSaveCustomBuild,
      onRemoveCustomBuild: removeCustomBuild,
      notify,
      lab,
      setLab,
    }),
    [
      savedIds,
      savedTonicIds,
      savedSignatureIds,
      savedBuilds,
      isSaved,
      isTonicSaved,
      isSignatureSaved,
      handleToggleSave,
      handleToggleSaveTonic,
      handleToggleSaveSignature,
      handleSaveCustomBuild,
      removeCustomBuild,
      notify,
      lab,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-alabaster text-ink transition-colors duration-300">
        <Header
          savedCount={totalCount}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={handleOpenSearch}
          onOpenSaved={handleOpenSaved}
        />

        <main className="flex-1">
          <Suspense
            fallback={
              <div className="mx-auto flex min-h-[45vh] max-w-[1240px] items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-gold-deep">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
                  <span className="text-[0.72rem] uppercase tracking-[0.2em]">Pouring page...</span>
                </div>
              </div>
            }
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet context={contextValue} />
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>

        <Footer />

        <div className="h-[calc(64px+env(safe-area-inset-bottom))] lg:hidden" aria-hidden="true" />

        <MobileBottomNav />

        <SavedDrawer
          open={drawerOpen}
          savedIds={savedIds}
          savedTonicIds={savedTonicIds}
          savedSignatureIds={savedSignatureIds}
          savedBuilds={savedBuilds}
          onClose={handleCloseSaved}
          onRemoveDrink={handleToggleSave}
          onRemoveTonic={handleToggleSaveTonic}
          onRemoveSignature={handleToggleSaveSignature}
          onRemoveBuild={handleRemoveBuild}
          onLoadBuild={handleLoadBuild}
          onClearAll={handleClearAll}
        />

        <CommandPalette open={searchOpen} onClose={handleCloseSearch} />

        <SaveFlightOverlay />

        <Toast />
      </div>
    </MotionConfig>
  );
}
