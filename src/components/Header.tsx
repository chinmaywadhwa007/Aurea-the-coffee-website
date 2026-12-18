import { memo, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import gsap from 'gsap';
import { Bookmark, Compass, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import type { ThemeMode } from '../hooks/useTheme';
import { subscribeListReceive } from '../utils/saveFlightBus';
import { BrandLogo } from './BrandLogo';
import { CafeAmbiencePill } from './CafeAmbiencePill';

interface HeaderProps {
  savedCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', num: '00', mobile: 'Home Overview', end: true },
  { to: '/beans', label: 'Beans', num: '01', mobile: '01 · Bean Species', end: false },
  { to: '/atlas', label: 'Atlas', num: '02', mobile: '02 · Coffee Atlas', end: false },
  { to: '/pairings', label: 'Pairings', num: '03', mobile: '03 · Pairings & Tonics', end: false },
  { to: '/guide', label: 'Guide', num: '04', mobile: '04 · Brew Guide & Tools', end: false },
  { to: '/journal', label: 'Journal', num: '05', mobile: '05 · My Brew Journal', end: false },
] as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function getShortcutLabel(): string {
  if (typeof navigator === 'undefined') return 'Ctrl K';
  const platform = navigator.platform || navigator.userAgent || '';
  return /mac|iphone|ipad/i.test(platform) ? '⌘K' : 'Ctrl K';
}

export const Header = memo(function Header({
  savedCount,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenSaved,
}: HeaderProps) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredTo, setHoveredTo] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [receiveTick, setReceiveTick] = useState(0);
  const scrolledRef = useRef(false);
  const listBtnRef = useRef<HTMLButtonElement>(null);
  const shortcutLabel = getShortcutLabel();

  useEffect(() => {
    return subscribeListReceive(() => {
      setReceiveTick((n) => n + 1);
      if (listBtnRef.current) {
        gsap.killTweensOf(listBtnRef.current);
        gsap.fromTo(
          listBtnRef.current,
          { scale: 1 },
          {
            keyframes: [
              { scale: 1.11, duration: 0.14, ease: 'power2.out' },
              { scale: 0.96, duration: 0.11, ease: 'power1.inOut' },
              { scale: 1, duration: 0.16, ease: 'power2.out' },
            ],
            force3D: true,
          }
        );
      }
    });
  }, []);

  // Pages with their own sticky sub-bar progress hairline hide the header hairline to avoid duplication
  const hasSubBarProgress = pathname === '/pairings' || pathname === '/guide';

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 20;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 h-[66px] border-b transition-[background-color,border-color,box-shadow] duration-300 sm:h-[76px] ${
          scrolled
            ? 'header-frosted-scrolled gold-border-strong shadow-[0_10px_30px_rgba(30,27,24,0.07)]'
            : 'header-frosted gold-border'
        }`}
      >
        <div className="mx-auto flex h-full w-[min(100%-20px,1240px)] items-center justify-between gap-2 sm:w-[min(100%-48px,1240px)] sm:gap-4">
          {/* Left: Brand Signature */}
          <Link
            to="/"
            aria-label="AURÉA Home"
            className="group shrink-0 rounded-full py-1 pr-1 transition-transform duration-200 hover:scale-[1.015] active:scale-[0.985] sm:pr-2"
          >
            <BrandLogo size="sm" hideSubtitleOnMobile />
          </Link>

          {/* Center: Recessed Porcelain Pill Navigation Dock */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:block"
            onMouseLeave={() => setHoveredTo(null)}
          >
            <ul className="flex items-center gap-0.5 rounded-full border gold-border bg-pearl/90 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]">
              {NAV_ITEMS.map((item) => {
                const isHovered = hoveredTo === item.to;
                return (
                  <li key={item.to} className="relative">
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onMouseEnter={() => setHoveredTo(item.to)}
                      onFocus={() => setHoveredTo(item.to)}
                      onBlur={() => setHoveredTo(null)}
                      className={({ isActive }) =>
                        `relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.73rem] font-medium uppercase tracking-[0.12em] transition-colors duration-200 xl:px-4 ${
                          isActive
                            ? 'font-semibold text-gold-deep'
                            : 'text-ink-secondary hover:text-ink'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Whisper-soft gliding hover highlight */}
                          {isHovered && !isActive && (
                            <motion.span
                              layoutId="header-nav-hover"
                              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                              className="absolute inset-0 rounded-full bg-gold-pale/75"
                            />
                          )}

                          {/* Elevated active chapter pill */}
                          {isActive && (
                            <motion.span
                              layoutId="header-nav-active"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                              className="absolute inset-0 rounded-full border border-gold/40 bg-white shadow-[0_3px_12px_rgba(184,147,74,0.16)]"
                            />
                          )}

                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            {isActive && (
                              <motion.span
                                initial={{ scale: 0, rotate: 0 }}
                                animate={{ scale: 1, rotate: 45 }}
                                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                                className="h-[5px] w-[5px] bg-gold"
                                aria-hidden="true"
                              />
                            )}
                            {item.label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Unified Atelier Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Quick Command Search */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={`Open quick search (${shortcutLabel})`}
              title={`Quick Search (${shortcutLabel})`}
              className="group inline-flex h-8 w-8 items-center justify-center gap-2 rounded-full border gold-border bg-pearl/90 text-[0.74rem] text-ink-secondary transition-[border-color,background-color,color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-white hover:text-ink hover:shadow-[0_4px_14px_rgba(184,147,74,0.14)] active:scale-[0.97] sm:h-9 sm:w-auto sm:px-3"
            >
              <Search className="h-3.5 w-3.5 text-gold-deep transition-transform duration-200 group-hover:scale-110" />
              <span className="hidden text-[0.73rem] font-medium xl:inline">Search</span>
              <kbd className="hidden rounded-md border gold-border bg-white px-1.5 py-0.5 font-sans text-[0.6rem] font-semibold tracking-[0.04em] text-ink-muted shadow-[0_1px_0_rgba(184,147,74,0.18)] xl:inline">
                {shortcutLabel}
              </kbd>
            </button>

            {/* Ambient Café Soundscape Pill */}
            <CafeAmbiencePill variant="header" />

            {/* Animated Porcelain / Obsidian Theme Switch */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'porcelain' ? 'Obsidian dark' : 'Porcelain light'} theme`}
              title={theme === 'porcelain' ? 'Switch to Obsidian & Gold' : 'Switch to Porcelain & Gold'}
              className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full border gold-border bg-pearl/90 text-gold-deep transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-white hover:shadow-[0_4px_14px_rgba(184,147,74,0.16)] active:scale-[0.95] sm:h-9 sm:w-9"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'porcelain' ? (
                  <motion.span
                    key="moon"
                    initial={{ rotate: -70, scale: 0.55, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 70, scale: 0.55, opacity: 0 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="grid place-items-center"
                  >
                    <Moon className="h-3.5 w-3.5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -70, scale: 0.55, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 70, scale: 0.55, opacity: 0 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="grid place-items-center"
                  >
                    <Sun className="h-3.5 w-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Saved Tasting List Pill with receiving flight halo & +1 celebration */}
            <div className="relative">
              {/* Expanding golden halo ring when a flying saved item lands */}
              <AnimatePresence>
                {receiveTick > 0 && (
                  <motion.span
                    key={`halo-${receiveTick}`}
                    aria-hidden="true"
                    initial={{ scale: 0.92, opacity: 0.78 }}
                    animate={{ scale: 1.38, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.56, ease: EASE_OUT }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-gold will-change-transform"
                  />
                )}
              </AnimatePresence>

              {/* Floating +1 micro-accent */}
              <AnimatePresence>
                {receiveTick > 0 && (
                  <motion.span
                    key={`plus-${receiveTick}`}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 2, scale: 0.7 }}
                    animate={{ opacity: [0, 1, 1, 0], y: -20, scale: 1 }}
                    transition={{ duration: 0.72, ease: EASE_OUT }}
                    className="pointer-events-none absolute -top-2 right-1.5 z-20 rounded-full bg-gold px-1.5 py-0.5 text-[0.6rem] font-bold leading-none text-white shadow-[0_4px_12px_rgba(184,147,74,0.45)] will-change-transform"
                  >
                    +1
                  </motion.span>
                )}
              </AnimatePresence>

              <button
                ref={listBtnRef}
                type="button"
                data-saved-list-target="true"
                onClick={onOpenSaved}
                aria-label={`Open saved tasting list (${savedCount} saved)`}
                className={`group relative inline-flex h-8 items-center gap-1.5 rounded-full border px-2 text-[0.7rem] font-semibold uppercase tracking-[0.09em] transition-[border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_6px_18px_rgba(184,147,74,0.18)] active:scale-[0.97] sm:h-9 sm:gap-2 sm:pl-3.5 sm:pr-2 sm:text-[0.72rem] ${
                  savedCount > 0
                    ? 'border-gold/60 bg-gold-pale/80 text-ink hover:bg-gold-pale'
                    : 'gold-border-strong bg-white text-ink hover:bg-pearl'
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5 text-gold-deep transition-transform duration-200 group-hover:-translate-y-0.5"
                  fill={savedCount > 0 ? 'currentColor' : 'none'}
                  strokeWidth={1.85}
                />
                <span className="hidden sm:inline">List</span>
                <span className="gold-bar relative grid h-5 min-w-5 place-items-center overflow-hidden rounded-full px-1.5 text-[0.65rem] font-semibold tabular-nums text-white shadow-[0_2px_6px_rgba(156,120,52,0.3)]">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={savedCount}
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -12, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                      className="inline-block"
                    >
                      {savedCount}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border gold-border-strong bg-white text-ink transition-colors hover:border-gold sm:h-9 sm:w-9 lg:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {menuOpen ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -45, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 45, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <X className="h-4 w-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={{ rotate: 45, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -45, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <Menu className="h-4 w-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Pure GPU scroll progress hairline on pages without a sub-bar progress line */}
        {!hasSubBarProgress && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress }}
            className="gold-bar pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left opacity-80 will-change-transform"
          />
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="modal-backdrop-surface fixed inset-0 top-[66px] z-40 lg:hidden"
            />
            <motion.nav
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              aria-label="Mobile navigation"
              className="header-frosted-scrolled fixed inset-x-0 top-[66px] z-50 max-h-[calc(100dvh-66px)] overflow-y-auto overscroll-contain border-b gold-border-strong px-5 py-4 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[0_18px_40px_rgba(0,0,0,0.18)] lg:hidden"
            >
              <ul className="flex flex-col gap-1">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.li
                    key={item.to}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.03, ease: EASE_OUT }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-[12px] px-3.5 py-3 font-serif text-[1.35rem] transition-colors ${
                          isActive
                            ? 'border border-gold/35 bg-gold-pale/75 text-gold-deep'
                            : 'text-ink hover:bg-pearl hover:text-gold-deep'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span>{item.mobile}</span>
                          {isActive && <span className="h-1.5 w-1.5 rotate-45 bg-gold" />}
                        </>
                      )}
                    </NavLink>
                  </motion.li>
                ))}
                <motion.li
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: NAV_ITEMS.length * 0.03, ease: EASE_OUT }}
                >
                  <NavLink
                    to="/discover"
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-[12px] px-3.5 py-3 font-serif text-[1.35rem] transition-colors ${
                        isActive
                          ? 'border border-gold/35 bg-gold-pale/75 text-gold-deep'
                          : 'text-ink hover:bg-pearl hover:text-gold-deep'
                      }`
                    }
                  >
                    <span className="inline-flex items-center gap-2">
                      <Compass className="h-4 w-4 text-gold-deep" />
                      06 · Coffee Concierge Quiz
                    </span>
                  </NavLink>
                </motion.li>
              </ul>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t gold-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border gold-border-strong bg-pearl py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-ink"
                >
                  <Search className="h-3.5 w-3.5 text-gold-deep" /> Quick Search
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSaved();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border gold-border-strong bg-gold-pale py-2.5 text-[0.74rem] font-semibold uppercase tracking-[0.08em] text-gold-deep"
                >
                  <Bookmark className="h-3.5 w-3.5" /> Saved ({savedCount})
                </button>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
});
