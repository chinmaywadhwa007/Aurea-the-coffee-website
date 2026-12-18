import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface LuxurySelectOption {
  value: string;
  label: string;
  meta?: string;
  swatch?: string;
}

interface LuxurySelectProps {
  id?: string;
  value: string;
  options: readonly LuxurySelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  variant?: 'rounded' | 'pill';
  className?: string;
  triggerClassName?: string;
  placeholder?: string;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  placement: 'bottom' | 'top';
  maxHeight: number;
}

export const LuxurySelect = memo(function LuxurySelect({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  variant = 'pill',
  className = '',
  triggerClassName = '',
  placeholder = 'Select…',
}: LuxurySelectProps) {
  const reactId = useId();
  const listboxId = `lux-select-list-${reactId.replace(/:/g, '')}`;
  const highlightLayoutId = `lux-select-hl-${reactId.replace(/:/g, '')}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const typeAheadRef = useRef<{ buffer: string; timer: number | null }>({ buffer: '', timer: null });

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const selectedIndex = useMemo(
    () => Math.max(0, options.findIndex((o) => o.value === value)),
    [options, value]
  );
  const selectedOption = options[selectedIndex] ?? options[0];

  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  useEffect(() => {
    if (open) {
      setActiveIndex(selectedIndex);
    }
  }, [open, selectedIndex]);

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const gap = 8;
    const desiredMax = 290;
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;

    const spaceBelow = viewportH - rect.bottom - gap - 12;
    const spaceAbove = rect.top - gap - 12;
    const estHeight = Math.min(desiredMax, options.length * 44 + 16);

    const openAbove = spaceBelow < Math.min(estHeight, 190) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(desiredMax, openAbove ? spaceAbove : spaceBelow));
    const width = Math.min(Math.max(rect.width, 200), viewportW - 24);
    const clampedLeft = Math.max(12, Math.min(rect.left, viewportW - width - 12));

    setCoords({
      top: openAbove ? undefined : rect.bottom + gap,
      bottom: openAbove ? viewportH - rect.top + gap : undefined,
      left: clampedLeft,
      width,
      placement: openAbove ? 'top' : 'bottom',
      maxHeight,
    });
  }, [options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();
    const onReposition = () => computePosition();
    window.addEventListener('resize', onReposition, { passive: true });
    window.addEventListener('scroll', onReposition, { passive: true, capture: true });
    return () => {
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [open, computePosition]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open]);

  // Scroll highlighted option into view cleanly
  useEffect(() => {
    if (!open) return;
    const node = optionRefs.current[activeIndex];
    node?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const commit = useCallback(
    (nextValue: string) => {
      onChange(nextValue);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [onChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }
    if (e.key === 'Home' && open) {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (e.key === 'End' && open) {
      e.preventDefault();
      setActiveIndex(options.length - 1);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (options[activeIndex]) {
        commit(options[activeIndex].value);
      }
      return;
    }
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'Tab' && open) {
      setOpen(false);
      return;
    }

    // Type-ahead search for quick letter jumping
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const state = typeAheadRef.current;
      state.buffer = (state.buffer + e.key).toLowerCase();
      if (state.timer !== null) window.clearTimeout(state.timer);
      state.timer = window.setTimeout(() => {
        state.buffer = '';
      }, 550);

      const matchIdx = options.findIndex((o) => o.label.toLowerCase().startsWith(state.buffer));
      if (matchIdx >= 0) {
        if (open) setActiveIndex(matchIdx);
        else onChange(options[matchIdx].value);
      }
    }
  };

  const shapeClass = variant === 'pill' ? 'rounded-full px-4 py-2.5' : 'rounded-[12px] px-3.5 py-2.5';

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`group flex w-full items-center justify-between gap-2.5 border text-left text-[0.85rem] font-medium text-ink transition-[border-color,background-color,box-shadow,transform] duration-200 active:scale-[0.99] ${shapeClass} ${
          open
            ? 'border-gold bg-white shadow-[0_6px_22px_rgba(184,147,74,0.16)] ring-2 ring-gold/18'
            : 'gold-border-strong bg-pearl hover:border-gold hover:bg-white'
        } ${triggerClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selectedOption?.swatch && (
            <span
              aria-hidden="true"
              className="h-3 w-3 shrink-0 rounded-full border border-ink/15 shadow-inner"
              style={{ background: selectedOption.swatch }}
            />
          )}
          <span className="truncate">{selectedOption?.label ?? placeholder}</span>
        </span>

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-gold-deep transition-colors group-hover:text-ink"
        >
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.2} />
        </motion.span>
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.div
                ref={menuRef}
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel}
                initial={{
                  opacity: 0,
                  y: coords.placement === 'bottom' ? -8 : 8,
                  scale: 0.97,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: coords.placement === 'bottom' ? -6 : 6,
                  scale: 0.97,
                }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  bottom: coords.bottom,
                  left: coords.left,
                  width: coords.width,
                  transformOrigin: coords.placement === 'bottom' ? 'top center' : 'bottom center',
                }}
                onClick={(e) => e.stopPropagation()}
                className="z-[95] overflow-hidden rounded-[16px] border gold-border-strong bg-white shadow-[0_22px_54px_rgba(24,18,12,0.18)]"
              >
                {/* Delicate top gold accent edge */}
                <div className="gold-divider-line h-[1.5px] w-full opacity-75" aria-hidden="true" />

                <div
                  style={{ maxHeight: coords.maxHeight }}
                  className="overflow-y-auto overscroll-contain p-1.5"
                >
                  {options.map((opt, idx) => {
                    const isSelected = opt.value === value;
                    const isActive = idx === activeIndex;
                    return (
                      <motion.button
                        key={opt.value}
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.18,
                          delay: Math.min(idx, 8) * 0.022,
                          ease: EASE_OUT,
                        }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={(e) => {
                          e.stopPropagation();
                          commit(opt.value);
                        }}
                        className={`relative flex w-full items-center justify-between gap-2.5 rounded-[11px] px-3 py-2.5 text-left text-[0.84rem] transition-colors duration-150 ${
                          isSelected
                            ? 'font-semibold text-gold-deep'
                            : isActive
                              ? 'text-ink'
                              : 'text-ink-secondary'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={highlightLayoutId}
                            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                            className="absolute inset-0 rounded-[11px] border border-gold/25 bg-gold-pale/85"
                          />
                        )}

                        <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                          {opt.swatch && (
                            <span
                              aria-hidden="true"
                              className="h-3 w-3 shrink-0 rounded-full border border-ink/15 shadow-inner"
                              style={{ background: opt.swatch }}
                            />
                          )}
                          <span className="min-w-0">
                            <span className="block truncate leading-tight">{opt.label}</span>
                            {opt.meta && (
                              <span className="mt-0.5 block truncate text-[0.68rem] font-normal text-ink-muted">
                                {opt.meta}
                              </span>
                            )}
                          </span>
                        </span>

                        {isSelected && (
                          <motion.span
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                            className="relative z-10 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-white"
                          >
                            <Check className="h-3 w-3" strokeWidth={2.6} />
                          </motion.span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
});
