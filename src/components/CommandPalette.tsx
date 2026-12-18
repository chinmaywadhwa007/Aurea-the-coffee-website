import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, Coffee, Compass, Flame, Globe, Layers, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BEAN_SPECIES, COFFEE_DRINKS, ORIGINS, SIGNATURE_COMBOS } from '../data/coffeeData';
import { ESPRESSO_TONICS } from '../data/espressoTonics';
import { MILK_PROFILES } from '../data/milkGuide';
import { WORLD_SIGNATURES } from '../data/worldSignatures';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface SearchItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  to: string;
  kind: 'page' | 'drink' | 'bean' | 'origin' | 'combo';
}

const ALL_ITEMS: SearchItem[] = [
  { id: 'pg-home', group: 'Pages', title: 'Home', subtitle: 'Editorial overview & chapters', to: '/', kind: 'page' },
  { id: 'pg-beans', group: 'Pages', title: 'Bean Species & Map', subtitle: 'Four species, radar & world belt map', to: '/beans', kind: 'page' },
  { id: 'pg-atlas', group: 'Pages', title: 'Coffee Atlas', subtitle: `All ${COFFEE_DRINKS.length} coffee types & ratios`, to: '/atlas', kind: 'page' },
  { id: 'pg-pairings', group: 'Pages', title: 'Pairing Lab', subtitle: 'Interactive cup builder & matrix', to: '/pairings', kind: 'page' },
  { id: 'pg-guide', group: 'Pages', title: 'Brew Guide & Timer', subtitle: 'Watch-bezel timer, roasts & grinds', to: '/guide', kind: 'page' },
  { id: 'pg-pour-studio', group: 'Tools', title: 'Hold-to-Pour Extraction Studio', subtitle: 'Interactive 9-bar espresso & V60 bloom simulator', to: '/guide#pour-studio', kind: 'page' },
  { id: 'pg-caffeine', group: 'Tools', title: 'Caffeine & Sleep Cutoff', subtitle: 'Track daily mg vs 400 mg limit', to: '/guide#caffeine-calc', kind: 'page' },
  { id: 'pg-trouble', group: 'Tools', title: 'Taste Troubleshooting', subtitle: 'Fix bitter, sour, watery or flat cups', to: '/guide#troubleshooter', kind: 'page' },
  { id: 'pg-journal', group: 'Pages', title: 'My Brew Journal', subtitle: 'Log brews, ratings & export CSV/JSON', to: '/journal', kind: 'page' },
  { id: 'pg-discover', group: 'Pages', title: 'Coffee Concierge Quiz', subtitle: '3-question personalized recommendation', to: '/discover', kind: 'page' },
  ...COFFEE_DRINKS.map<SearchItem>((d) => ({
    id: `dr-${d.id}`,
    group: 'Coffee Drinks',
    title: d.name,
    subtitle: `${d.category} · ${d.bean} · ${d.volume} ml`,
    to: `/atlas/${d.id}`,
    kind: 'drink',
  })),
  ...BEAN_SPECIES.map<SearchItem>((b) => ({
    id: `bn-${b.id}`,
    group: 'Bean Species',
    title: b.name,
    subtitle: `${b.latin} · ${b.share}`,
    to: `/atlas?bean=${b.id}`,
    kind: 'bean',
  })),
  ...ORIGINS.map<SearchItem>((o) => ({
    id: `or-${o.name}`,
    group: 'Single Origins',
    title: o.name,
    subtitle: `${o.region} · ${o.notes}`,
    to: `/beans`,
    kind: 'origin',
  })),
  ...SIGNATURE_COMBOS.map<SearchItem>((c) => ({
    id: `cb-${c.id}`,
    group: 'Global Combinations',
    title: c.name,
    subtitle: `${c.region} · ${c.formula}`,
    to: `/pairings#labSection`,
    kind: 'combo',
  })),
  ...ESPRESSO_TONICS.map<SearchItem>((t) => ({
    id: `et-${t.id}`,
    group: 'Espresso Tonic',
    title: t.name,
    subtitle: `${t.family} · ${t.formula}`,
    to: `/pairings?tonic=${t.id}#espresso-tonics`,
    kind: 'combo',
  })),
  ...WORLD_SIGNATURES.map<SearchItem>((w) => ({
    id: `ws-${w.id}`,
    group: 'World Heritage',
    title: w.name,
    subtitle: `${w.country} · ${w.localName}`,
    to: `/pairings?signature=${w.id}#world-signatures`,
    kind: 'drink',
  })),
  ...MILK_PROFILES.map<SearchItem>((m) => ({
    id: `mk-${m.id}`,
    group: 'Milk Lab',
    title: m.name,
    subtitle: `${m.type} · ${m.tasteNote}`,
    to: '/pairings#milk-lab',
    kind: 'combo',
  })),
];

function ItemIcon({ kind }: { kind: SearchItem['kind'] }) {
  const cls = 'h-4 w-4 text-gold-deep shrink-0';
  if (kind === 'drink') return <Coffee className={cls} />;
  if (kind === 'origin') return <Globe className={cls} />;
  if (kind === 'bean') return <Flame className={cls} />;
  if (kind === 'combo') return <Layers className={cls} />;
  return <Compass className={cls} />;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_ITEMS.slice(0, 12);
    return ALL_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    ).slice(0, 14);
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(results.length, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + Math.max(results.length, 1)) % Math.max(results.length, 1));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        navigate(results[activeIndex].to);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, results, activeIndex, navigate]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[6vh] sm:px-4 sm:pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Quick search command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="modal-backdrop-surface absolute inset-0 backdrop-blur-[5px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-[600px] overflow-hidden rounded-[20px] border gold-border-strong bg-white shadow-[0_28px_72px_rgba(0,0,0,0.22)]"
          >
            <div className="flex items-center gap-3 border-b gold-border px-5 py-4">
              <Search className="h-4.5 w-4.5 text-gold-deep" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a drink, bean, origin, or page..."
                className="flex-1 bg-transparent text-[0.95rem] text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick search"
                className="grid h-8 w-8 place-items-center rounded-full border gold-border text-ink-muted hover:border-gold hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-[58dvh] overflow-y-auto p-2 sm:max-h-[380px]">
              {results.length === 0 ? (
                <div className="py-12 text-center text-[0.88rem] text-ink-muted">
                  No matches for “{query}”. Try “cortado”, “robusta”, “ethiopia”, or “timer”.
                </div>
              ) : (
                results.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        navigate(item.to);
                        onClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-gold-pale' : 'hover:bg-pearl'
                      }`}
                    >
                      <ItemIcon kind={item.kind} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-serif text-[1.15rem] font-medium text-ink">
                            {item.title}
                          </span>
                          <span className="rounded-full border gold-border bg-white px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.1em] text-gold-deep">
                            {item.group}
                          </span>
                        </div>
                        <p className="truncate text-[0.76rem] text-ink-muted">{item.subtitle}</p>
                      </div>
                      <ArrowRight className={`h-3.5 w-3.5 text-gold-deep transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`} />
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t gold-border bg-pearl px-5 py-2.5 text-[0.7rem] text-ink-muted">
              <span>↑ ↓ Navigate · Enter Open · Esc Close</span>
              <span className="font-medium text-gold-deep">Ctrl / ⌘ + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
