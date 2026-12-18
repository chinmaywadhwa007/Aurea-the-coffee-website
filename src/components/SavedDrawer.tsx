import { useEffect } from 'react';
import { Link } from 'react-router';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COFFEE_DRINKS } from '../data/coffeeData';
import type { CoffeeDrink } from '../types/coffee';

interface SavedDrawerProps {
  open: boolean;
  savedIds: string[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function SavedDrawer({
  open,
  savedIds,
  onClose,
  onRemove,
  onClearAll,
}: SavedDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const savedDrinks = savedIds
    .map((id) => COFFEE_DRINKS.find((d) => d.id === id))
    .filter((d): d is CoffeeDrink => Boolean(d));

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Saved tasting list">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="modal-backdrop-surface absolute inset-0 backdrop-blur-[4px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 right-0 top-0 flex w-full max-w-[410px] flex-col border-l gold-border-strong bg-white shadow-[-20px_0_60px_rgba(30,27,24,0.16)]"
          >
            <div className="flex items-center justify-between border-b gold-border p-6">
              <h2 className="font-serif text-[1.7rem] font-medium text-ink">My Tasting List</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close tasting list"
                className="grid h-9 w-9 place-items-center rounded-full border gold-border-strong bg-white text-ink hover:border-gold hover:bg-gold-pale"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-6">
              {savedDrinks.length === 0 ? (
                <div className="px-3 py-14 text-center text-ink-muted">
                  <p className="mb-2 font-serif text-[1.55rem] text-ink">
                    Your list is serene &amp; empty
                  </p>
                  <p className="mb-5 text-[0.86rem]">
                    Tap the bookmark icon on any coffee in the Atlas to keep your favorite pours and
                    pairings here.
                  </p>
                  <Link
                    to="/atlas"
                    onClick={onClose}
                    className="inline-flex rounded-full border gold-border-strong bg-pearl px-4 py-2 text-[0.75rem] font-medium uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
                  >
                    Browse Coffee Atlas
                  </Link>
                </div>
              ) : (
                savedDrinks.map((drink) => (
                  <div
                    key={drink.id}
                    className="flex items-center justify-between gap-3 rounded-[14px] border gold-border bg-pearl p-4"
                  >
                    <div>
                      <Link
                        to={`/atlas/${drink.id}`}
                        onClick={onClose}
                        className="font-serif text-[1.2rem] font-medium text-ink hover:text-gold-deep"
                      >
                        {drink.name}
                      </Link>
                      <div className="text-[0.74rem] text-ink-muted">
                        {drink.bean} · {drink.roast} · {drink.volume} ml
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/atlas/${drink.id}`}
                        onClick={onClose}
                        className="rounded-full border gold-border bg-white px-3 py-1.5 text-[0.72rem] font-medium text-gold-deep hover:border-gold hover:bg-gold-pale"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        aria-label={`Remove ${drink.name}`}
                        onClick={() => onRemove(drink.id)}
                        className="grid h-7 w-7 place-items-center rounded-full border gold-border bg-white text-ink-muted hover:border-gold hover:text-ink"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t gold-border bg-pearl px-6 py-4 text-[0.78rem] text-ink-muted">
              <span>
                {savedDrinks.length} {savedDrinks.length === 1 ? 'drink' : 'drinks'} bookmarked
              </span>
              {savedDrinks.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
                >
                  Clear all
                </button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
