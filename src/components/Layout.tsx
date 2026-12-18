import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { COFFEE_DRINKS } from '../data/coffeeData';
import { useSavedDrinks } from '../hooks/useSavedDrinks';
import { useTheme } from '../hooks/useTheme';
import type { LabState } from '../types/coffee';
import { CommandPalette } from './CommandPalette';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileBottomNav } from './MobileBottomNav';
import { SavedDrawer } from './SavedDrawer';
import { Toast } from './Toast';

export interface AppOutletContext {
  savedIds: string[];
  isSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
  notify: (msg: string) => void;
  lab: LabState;
  setLab: (next: LabState) => void;
}

export function Layout() {
  const { pathname } = useLocation();
  const { savedIds, toggleSave, clearSaved, isSaved } = useSavedDrinks();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('modal-open', drawerOpen || searchOpen);
    return () => document.body.classList.remove('modal-open');
  }, [drawerOpen, searchOpen]);

  // Global Cmd/Ctrl + K quick-jump shortcut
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
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const handleToggleSave = useCallback(
    (id: string) => {
      const drink = COFFEE_DRINKS.find((d) => d.id === id);
      const added = toggleSave(id);
      if (drink) {
        notify(
          added
            ? `Saved ${drink.name} to Tasting List`
            : `Removed ${drink.name} from Tasting List`
        );
      }
    },
    [notify, toggleSave]
  );

  const contextValue: AppOutletContext = {
    savedIds,
    isSaved,
    onToggleSave: handleToggleSave,
    notify,
    lab,
    setLab,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-alabaster text-ink transition-colors duration-300">
        <Header
          scrolled={scrolled}
          savedCount={savedIds.length}
          theme={theme}
          onToggleTheme={() => {
            toggleTheme();
            notify(theme === 'porcelain' ? 'Obsidian & Gold theme activated' : 'Porcelain & Gold theme activated');
          }}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSaved={() => setDrawerOpen(true)}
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
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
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
          onClose={() => setDrawerOpen(false)}
          onRemove={handleToggleSave}
          onClearAll={() => {
            clearSaved();
            notify('Tasting list cleared');
          }}
        />

        <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />

        <Toast message={toastMsg} />
      </div>
    </MotionConfig>
  );
}
