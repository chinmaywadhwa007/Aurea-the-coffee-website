import { memo, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COFFEE_DRINKS } from '../data/coffeeData';
import { ESPRESSO_TONICS, type EspressoTonicCombo } from '../data/espressoTonics';
import { WORLD_SIGNATURES, type WorldSignature } from '../data/worldSignatures';
import type { SavedCustomBuild } from '../hooks/useSavedDrinks';
import type { CoffeeDrink, LabState } from '../types/coffee';

type DrawerTab = 'drinks' | 'tonics' | 'signatures' | 'builds';

interface SavedDrawerProps {
  open: boolean;
  savedIds: string[];
  savedTonicIds: string[];
  savedSignatureIds: string[];
  savedBuilds: SavedCustomBuild[];
  onClose: () => void;
  onRemoveDrink: (id: string) => void;
  onRemoveTonic: (id: string) => void;
  onRemoveSignature: (id: string) => void;
  onRemoveBuild: (id: string) => void;
  onLoadBuild: (lab: LabState, name: string) => void;
  onClearAll: () => void;
}

export const SavedDrawer = memo(function SavedDrawer({
  open,
  savedIds,
  savedTonicIds,
  savedSignatureIds,
  savedBuilds,
  onClose,
  onRemoveDrink,
  onRemoveTonic,
  onRemoveSignature,
  onRemoveBuild,
  onLoadBuild,
  onClearAll,
}: SavedDrawerProps) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<DrawerTab>('drinks');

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

  const savedTonics = savedTonicIds
    .map((id) => ESPRESSO_TONICS.find((t) => t.id === id))
    .filter((t): t is EspressoTonicCombo => Boolean(t));

  const savedSignatures = savedSignatureIds
    .map((id) => WORLD_SIGNATURES.find((w) => w.id === id))
    .filter((w): w is WorldSignature => Boolean(w));

  const totalCount =
    savedDrinks.length + savedTonics.length + savedSignatures.length + savedBuilds.length;

  const tabs: Array<{ id: DrawerTab; label: string; count: number }> = [
    { id: 'drinks', label: 'Drinks', count: savedDrinks.length },
    { id: 'tonics', label: 'Tonics', count: savedTonics.length },
    { id: 'signatures', label: 'Heritage', count: savedSignatures.length },
    { id: 'builds', label: 'Lab', count: savedBuilds.length },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75]" role="dialog" aria-modal="true" aria-label="Saved tasting list">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="modal-backdrop-surface absolute inset-0"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 right-0 top-0 flex w-full max-w-[430px] flex-col border-l gold-border-strong bg-white pb-[env(safe-area-inset-bottom)] shadow-[-20px_0_60px_rgba(0,0,0,0.2)]"
          >
            <div className="flex items-center justify-between border-b gold-border px-6 py-5">
              <div>
                <h2 className="font-serif text-[1.7rem] font-medium leading-none text-ink">
                  My Tasting List
                </h2>
                <p className="mt-1 text-[0.72rem] text-ink-muted">
                  Drinks, Espresso Tonics, World Heritage &amp; Lab builds
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close tasting list"
                className="grid h-9 w-9 place-items-center rounded-full border gold-border-strong bg-white text-ink hover:border-gold hover:bg-gold-pale"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sliding Tabs */}
            <div className="grid grid-cols-4 gap-1 border-b gold-border bg-pearl p-2" role="tablist">
              {tabs.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.id)}
                    className={`relative rounded-full px-1 py-2 text-[0.62rem] font-semibold transition-colors sm:text-[0.68rem] ${
                      active ? 'text-white' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="saved-drawer-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="gold-gradient absolute inset-0 rounded-full"
                      />
                    )}
                    <span className="relative z-10 tabular-nums">
                      {t.label} ({t.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4 sm:p-5">
              <AnimatePresence mode="wait">
                {tab === 'drinks' && (
                  <motion.div
                    key="drinks"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-3"
                  >
                    {savedDrinks.length === 0 ? (
                      <div className="px-3 py-14 text-center text-ink-muted">
                        <p className="mb-2 font-serif text-[1.45rem] text-ink">No coffees saved yet</p>
                        <p className="mb-5 text-[0.84rem]">
                          Bookmark any pour inside the Atlas to keep it here for quick morning brewing.
                        </p>
                        <Link
                          to="/atlas"
                          onClick={onClose}
                          className="inline-flex rounded-full border gold-border-strong bg-pearl px-4 py-2 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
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
                          <div className="min-w-0">
                            <Link
                              to={`/atlas/${drink.id}`}
                              onClick={onClose}
                              className="block truncate font-serif text-[1.2rem] font-medium text-ink hover:text-gold-deep"
                            >
                              {drink.name}
                            </Link>
                            <div className="text-[0.73rem] text-ink-muted">
                              {drink.bean} · {drink.roast} · {drink.volume} ml
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <Link
                              to={`/atlas/${drink.id}`}
                              onClick={onClose}
                              className="rounded-full border gold-border bg-white px-3 py-1.5 text-[0.71rem] font-medium text-gold-deep hover:border-gold hover:bg-gold-pale"
                            >
                              View
                            </Link>
                            <button
                              type="button"
                              aria-label={`Remove ${drink.name}`}
                              onClick={() => onRemoveDrink(drink.id)}
                              className="grid h-7 w-7 place-items-center rounded-full border gold-border bg-white text-ink-muted hover:border-gold hover:text-ink"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </motion.div>
                )}

                {tab === 'tonics' && (
                  <motion.div
                    key="tonics"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-3"
                  >
                    {savedTonics.length === 0 ? (
                      <div className="px-3 py-14 text-center text-ink-muted">
                        <p className="mb-2 font-serif text-[1.45rem] text-ink">No Espresso Tonics saved</p>
                        <p className="mb-5 text-[0.84rem]">
                          Tap the bookmark icon on any Espresso Tonic card to save your favorite sparkling pours.
                        </p>
                        <Link
                          to="/pairings#espresso-tonics"
                          onClick={onClose}
                          className="inline-flex rounded-full border gold-border-strong bg-pearl px-4 py-2 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
                        >
                          Explore Tonics
                        </Link>
                      </div>
                    ) : (
                      savedTonics.map((tonic) => (
                        <div
                          key={tonic.id}
                          className="flex items-center justify-between gap-3 rounded-[14px] border gold-border bg-pearl p-4"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/pairings?tonic=${tonic.id}#espresso-tonics`}
                              onClick={onClose}
                              className="block truncate font-serif text-[1.2rem] font-medium text-ink hover:text-gold-deep"
                            >
                              {tonic.name}
                            </Link>
                            <div className="text-[0.73rem] text-ink-muted">
                              {tonic.family} · {tonic.volume} ml
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <Link
                              to={`/pairings?tonic=${tonic.id}#espresso-tonics`}
                              onClick={onClose}
                              className="rounded-full border gold-border bg-white px-3 py-1.5 text-[0.71rem] font-medium text-gold-deep hover:border-gold hover:bg-gold-pale"
                            >
                              Open
                            </Link>
                            <button
                              type="button"
                              aria-label={`Remove ${tonic.name}`}
                              onClick={() => onRemoveTonic(tonic.id)}
                              className="grid h-7 w-7 place-items-center rounded-full border gold-border bg-white text-ink-muted hover:border-gold hover:text-ink"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </motion.div>
                )}

                {tab === 'signatures' && (
                  <motion.div
                    key="signatures"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-3"
                  >
                    {savedSignatures.length === 0 ? (
                      <div className="px-3 py-14 text-center text-ink-muted">
                        <p className="mb-2 font-serif text-[1.45rem] text-ink">No Heritage Coffees saved</p>
                        <p className="mb-5 text-[0.84rem]">
                          Bookmark any World Iced &amp; Heritage Signature card to revisit its cultural method anytime.
                        </p>
                        <Link
                          to="/pairings#world-signatures"
                          onClick={onClose}
                          className="inline-flex rounded-full border gold-border-strong bg-pearl px-4 py-2 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
                        >
                          Explore World Heritage
                        </Link>
                      </div>
                    ) : (
                      savedSignatures.map((sig) => (
                        <div
                          key={sig.id}
                          className="flex items-center justify-between gap-3 rounded-[14px] border gold-border bg-pearl p-4"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/pairings?signature=${sig.id}#world-signatures`}
                              onClick={onClose}
                              className="block truncate font-serif text-[1.2rem] font-medium text-ink hover:text-gold-deep"
                            >
                              {sig.name}
                            </Link>
                            <div className="text-[0.73rem] text-ink-muted">
                              {sig.country} · {sig.serve} · {sig.volume} ml
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <Link
                              to={`/pairings?signature=${sig.id}#world-signatures`}
                              onClick={onClose}
                              className="rounded-full border gold-border bg-white px-3 py-1.5 text-[0.71rem] font-medium text-gold-deep hover:border-gold hover:bg-gold-pale"
                            >
                              Open
                            </Link>
                            <button
                              type="button"
                              aria-label={`Remove ${sig.name}`}
                              onClick={() => onRemoveSignature(sig.id)}
                              className="grid h-7 w-7 place-items-center rounded-full border gold-border bg-white text-ink-muted hover:border-gold hover:text-ink"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </motion.div>
                )}

                {tab === 'builds' && (
                  <motion.div
                    key="builds"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-3"
                  >
                    {savedBuilds.length === 0 ? (
                      <div className="px-3 py-14 text-center text-ink-muted">
                        <p className="mb-2 font-serif text-[1.45rem] text-ink">No custom builds yet</p>
                        <p className="mb-5 text-[0.84rem]">
                          Mix a drink inside the Pairing Lab and click “Save Build” to store your own recipes.
                        </p>
                        <Link
                          to="/pairings#labSection"
                          onClick={onClose}
                          className="inline-flex rounded-full border gold-border-strong bg-pearl px-4 py-2 text-[0.74rem] font-medium uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
                        >
                          Open Pairing Lab
                        </Link>
                      </div>
                    ) : (
                      savedBuilds.map((build) => (
                        <div
                          key={build.id}
                          className="flex flex-col gap-2 rounded-[14px] border gold-border bg-pearl p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="truncate font-serif text-[1.2rem] font-medium text-ink">
                                {build.name}
                              </div>
                              <div className="text-[0.72rem] tabular-nums text-ink-muted">
                                {build.score}% Harmony · {build.totalMl} ml · {build.caffeine} mg
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${build.name}`}
                              onClick={() => onRemoveBuild(build.id)}
                              className="grid h-7 w-7 shrink-0 place-items-center rounded-full border gold-border bg-white text-ink-muted hover:border-gold hover:text-ink"
                            >
                              ×
                            </button>
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[0.68rem] text-ink-muted">Saved {build.savedAt}</span>
                            <button
                              type="button"
                              onClick={() => {
                                onLoadBuild(build.lab, build.name);
                                onClose();
                                navigate('/pairings#labSection');
                              }}
                              className="rounded-full border gold-border-strong bg-white px-3 py-1 text-[0.71rem] font-medium text-gold-deep hover:border-gold hover:bg-gold-pale"
                            >
                              Load in Lab
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between border-t gold-border bg-pearl px-6 py-4 text-[0.78rem] text-ink-muted">
              <span className="tabular-nums">
                {totalCount} {totalCount === 1 ? 'item' : 'items'} saved locally
              </span>
              {totalCount > 0 && (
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
});
