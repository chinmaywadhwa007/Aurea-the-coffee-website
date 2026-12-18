import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Bookmark, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ThemeMode } from '../hooks/useTheme';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  scrolled: boolean;
  savedCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', mobile: 'Home', end: true },
  { to: '/beans', label: 'Beans', mobile: '01 · Bean Species', end: false },
  { to: '/atlas', label: 'Atlas', mobile: '02 · Coffee Atlas', end: false },
  { to: '/pairings', label: 'Pairings', mobile: '03 · Drink Combinations', end: false },
  { to: '/guide', label: 'Guide', mobile: '04 · Brew Guide & Timer', end: false },
  { to: '/discover', label: 'Concierge', mobile: '05 · Coffee Concierge Quiz', end: false },
] as const;

export function Header({
  scrolled,
  savedCount,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenSaved,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header
        className={`sticky top-0 z-50 h-[66px] border-b gold-border transition-shadow duration-200 sm:h-[76px] ${
          scrolled
            ? 'header-frosted-scrolled shadow-[0_4px_20px_rgba(30,27,24,0.06)]'
            : 'header-frosted'
        }`}
      >
        <div className="mx-auto flex h-full w-[min(100%-24px,1240px)] items-center justify-between gap-2 sm:w-[min(100%-48px,1240px)] sm:gap-4">
          <Link to="/" aria-label="AURÉA Home" className="shrink-0">
            <BrandLogo size="sm" hideSubtitleOnMobile />
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:block">
            <ul className="flex items-center gap-6">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `relative inline-flex items-center py-2 text-[0.76rem] font-medium uppercase tracking-[0.12em] transition-colors duration-200 ${
                        isActive ? 'text-gold-deep' : 'text-ink-secondary hover:text-gold-deep'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {item.label}
                        {isActive && (
                          <motion.span
                            layoutId="header-nav-underline"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute bottom-0 left-0 right-0 h-[1.5px] rounded-full bg-gold"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Quick Command Search */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open quick search (Ctrl+K)"
              title="Quick Search (Ctrl+K)"
              className="inline-flex h-9 items-center gap-2 rounded-full border gold-border bg-white px-3 text-[0.72rem] text-ink-muted transition-colors hover:border-gold hover:text-gold-deep"
            >
              <Search className="h-3.5 w-3.5 text-gold-deep" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="hidden rounded border gold-border bg-pearl px-1.5 py-0.5 text-[0.6rem] font-medium text-ink-muted xl:inline">
                ⌘K
              </kbd>
            </button>

            {/* Porcelain / Obsidian Theme Switch */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'porcelain' ? 'Obsidian dark' : 'Porcelain light'} theme`}
              title={theme === 'porcelain' ? 'Obsidian & Gold (Dark)' : 'Porcelain & Gold (Light)'}
              className="grid h-9 w-9 place-items-center rounded-full border gold-border bg-white text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale"
            >
              {theme === 'porcelain' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            {/* Saved Tasting List */}
            <button
              type="button"
              onClick={onOpenSaved}
              aria-label="Open saved tasting list"
              className="inline-flex h-9 items-center gap-2 rounded-full border gold-border-strong bg-white px-3 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-ink transition-all hover:border-gold hover:bg-gold-pale sm:px-3.5"
            >
              <Bookmark className="h-3.5 w-3.5 text-gold-deep" strokeWidth={1.8} />
              <span className="hidden sm:inline">List</span>
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.66rem] font-semibold tabular-nums text-white">
                {savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border gold-border-strong bg-white text-ink lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="modal-backdrop-surface fixed inset-0 top-[66px] z-40 lg:hidden"
            />
            <motion.nav
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              aria-label="Mobile navigation"
              className="header-frosted-scrolled fixed inset-x-0 top-[66px] z-50 border-b gold-border-strong px-6 py-5 shadow-[0_14px_32px_rgba(0,0,0,0.18)] lg:hidden"
            >
              <ul className="flex flex-col">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `block border-b gold-border py-3.5 font-serif text-[1.4rem] transition-colors ${
                          isActive ? 'text-gold-deep' : 'text-ink hover:text-gold-deep'
                        }`
                      }
                    >
                      {item.mobile}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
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
                  className="inline-flex items-center justify-center gap-2 rounded-full border gold-border-strong bg-gold-pale py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-gold-deep"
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
}
