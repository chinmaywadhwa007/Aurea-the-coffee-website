import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  AudioLines,
  CloudRain,
  Coffee,
  Droplets,
  Pause,
  Play,
  Volume2,
  Wind,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  getCafeAudioState,
  selectSoundscapePreset,
  setSoundscapeLayer,
  setSoundscapeMaster,
  SOUNDSCAPE_PRESETS,
  subscribeCafeAudio,
  toggleCafeAudio,
  type CafeAudioLayers,
  type CafeAudioState,
  type SoundscapePresetId,
} from '../utils/cafeAudioEngine';

interface CafeAmbiencePillProps {
  variant?: 'header' | 'timer';
  /** Preset used if user clicks Play directly from a Brew Timer context */
  suggestedPreset?: Exclude<SoundscapePresetId, 'custom'>;
}

const PRESET_LIST: Array<{
  id: Exclude<SoundscapePresetId, 'custom'>;
  icon: typeof CloudRain;
}> = [
  { id: 'rain', icon: CloudRain },
  { id: 'steam', icon: Wind },
  { id: 'pour', icon: Droplets },
  { id: 'cafe', icon: Coffee },
];

const LAYER_CONTROLS: Array<{
  key: keyof CafeAudioLayers;
  label: string;
  icon: typeof CloudRain;
}> = [
  { key: 'rain', label: 'Rain', icon: CloudRain },
  { key: 'steam', label: 'Steam', icon: Wind },
  { key: 'pour', label: 'Pour', icon: Droplets },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface PopoverCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

function EqualizerBars({ playing }: { playing: boolean }) {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span
        className={`w-[2px] rounded-full bg-gold-deep ${playing ? 'eq-bar h-full' : 'h-[45%] opacity-75'}`}
      />
      <span
        className={`w-[2px] rounded-full bg-gold ${playing ? 'eq-bar eq-bar-2 h-full' : 'h-[80%] opacity-85'}`}
      />
      <span
        className={`w-[2px] rounded-full bg-gold-deep ${playing ? 'eq-bar eq-bar-3 h-full' : 'h-[55%] opacity-75'}`}
      />
    </span>
  );
}

export const CafeAmbiencePill = memo(function CafeAmbiencePill({
  variant = 'header',
  suggestedPreset,
}: CafeAmbiencePillProps) {
  const reactId = useId().replace(/:/g, '');
  const panelId = `cafe-ambience-panel-${reactId}`;
  const presetLayoutId = `cafe-preset-pill-${reactId}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [audio, setAudio] = useState<CafeAudioState>(getCafeAudioState);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  useEffect(() => {
    return subscribeCafeAudio(setAudio);
  }, []);

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const panelWidth = Math.min(316, viewportW - 24);
    const estHeight = 365;
    const gap = 10;

    const spaceBelow = viewportH - rect.bottom - gap - 12;
    const spaceAbove = rect.top - gap - 12;
    const openAbove = spaceBelow < Math.min(estHeight, 260) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(220, Math.min(440, openAbove ? spaceAbove : spaceBelow));

    // Right-align popover cleanly with trigger button, centered fallback on narrow phones
    const desiredLeft = viewportW < 420 ? (viewportW - panelWidth) / 2 : rect.right - panelWidth;
    const left = Math.max(12, Math.min(desiredLeft, viewportW - panelWidth - 12));

    setCoords({
      top: openAbove ? undefined : rect.bottom + gap,
      bottom: openAbove ? viewportH - rect.top + gap : undefined,
      left,
      width: panelWidth,
      maxHeight,
      placement: openAbove ? 'top' : 'bottom',
    });
  }, []);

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

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!audio.supported) return null;

  const activePresetLabel =
    audio.preset === 'custom'
      ? 'Custom Mix'
      : SOUNDSCAPE_PRESETS[audio.preset].label;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={panelId}
        aria-label={
          audio.playing
            ? `Café soundscape playing: ${activePresetLabel}. Open mixer`
            : 'Open Ambient Café Soundscape mixer'
        }
        title={
          audio.playing
            ? `Ambience Playing · ${activePresetLabel}`
            : 'Ambient Café Soundscape (Rain · Steam · Pour)'
        }
        onClick={() => setOpen((prev) => !prev)}
        className={`group relative inline-flex h-8 items-center justify-center gap-1.5 rounded-full border transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-gold active:scale-[0.96] sm:h-9 sm:gap-2 ${
          variant === 'timer'
            ? 'px-2.5 text-[0.7rem] font-medium sm:px-3 sm:text-[0.72rem]'
            : audio.playing
              ? 'px-2 sm:px-3'
              : 'w-8 sm:w-9'
        } ${
          audio.playing
            ? 'border-gold/65 bg-gold-pale/85 text-gold-deep shadow-[0_4px_16px_rgba(184,147,74,0.2)] hover:bg-gold-pale'
            : 'gold-border bg-pearl/90 text-gold-deep hover:bg-white hover:shadow-[0_4px_14px_rgba(184,147,74,0.14)]'
        }`}
      >
        {audio.playing ? (
          <EqualizerBars playing />
        ) : (
          <AudioLines className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
        )}

        {variant === 'timer' && (
          <span className="text-[0.71rem] font-semibold text-ink">
            {audio.playing ? activePresetLabel : 'Ambience'}
          </span>
        )}

        {variant === 'header' && audio.playing && (
          <span className="hidden max-w-[92px] truncate text-[0.68rem] font-semibold uppercase tracking-[0.09em] text-gold-deep xl:inline">
            {activePresetLabel}
          </span>
        )}
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.div
                ref={panelRef}
                id={panelId}
                role="dialog"
                aria-label="Ambient Café Soundscape Controls"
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
                  transformOrigin: coords.placement === 'bottom' ? 'top right' : 'bottom right',
                }}
                className="z-[95] overflow-hidden rounded-[20px] border gold-border-strong bg-white shadow-[0_24px_60px_rgba(24,18,12,0.2)]"
              >
                <div className="gold-divider-line h-[1.5px] w-full opacity-80" aria-hidden="true" />

                <div
                  style={{ maxHeight: coords.maxHeight }}
                  className="flex flex-col gap-3.5 overflow-y-auto overscroll-contain p-4 sm:gap-4 sm:p-4.5"
                >
                  {/* Top Bar: Title + Live Play/Pause */}
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                        Café Soundscape
                      </span>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span className="font-serif text-[1.28rem] font-medium leading-none text-ink">
                          {activePresetLabel}
                        </span>
                        {audio.playing && <EqualizerBars playing />}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCafeAudio(suggestedPreset)}
                      aria-label={audio.playing ? 'Pause café ambience' : 'Play café ambience'}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[0.7rem] font-semibold uppercase tracking-[0.09em] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.96] ${
                        audio.playing
                          ? 'gold-gradient gold-shadow text-white'
                          : 'border gold-border-strong bg-pearl text-ink hover:border-gold hover:text-gold-deep'
                      }`}
                    >
                      {audio.playing ? (
                        <>
                          <Pause className="h-3.5 w-3.5" fill="currentColor" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 text-gold-deep" fill="currentColor" /> Play
                        </>
                      )}
                    </button>
                  </div>

                  {/* 4 Instant Soundscape Presets */}
                  <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Soundscape presets">
                    {PRESET_LIST.map(({ id, icon: Icon }) => {
                      const info = SOUNDSCAPE_PRESETS[id];
                      const active = audio.preset === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => selectSoundscapePreset(id)}
                          className={`relative flex flex-col gap-0.5 rounded-[12px] border px-3 py-2.5 text-left transition-colors duration-150 ${
                            active
                              ? 'border-gold text-ink'
                              : 'gold-border bg-pearl/75 text-ink-secondary hover:border-gold/60 hover:bg-pearl'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={presetLayoutId}
                              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                              className="absolute inset-0 rounded-[11px] bg-gold-pale/85"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5 text-[0.76rem] font-semibold">
                            <Icon className="h-3.5 w-3.5 text-gold-deep" />
                            {info.label}
                          </span>
                          <span className="relative z-10 truncate text-[0.65rem] text-ink-muted">
                            {info.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Individual 3-Layer Mixer */}
                  <div className="space-y-2.5 rounded-[14px] border gold-border bg-pearl p-3">
                    <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                      Blend Ambience Layers
                    </span>
                    {LAYER_CONTROLS.map(({ key, label, icon: Icon }) => {
                      const pct = Math.round(audio.layers[key] * 100);
                      return (
                        <label
                          key={key}
                          className="grid grid-cols-[72px_1fr_30px] items-center gap-2 text-[0.72rem]"
                        >
                          <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                            <Icon className="h-3 w-3 text-gold-deep" />
                            {label}
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={pct}
                            aria-label={`${label} ambience level`}
                            onChange={(e) => setSoundscapeLayer(key, Number(e.target.value) / 100)}
                            className="gold-range w-full"
                          />
                          <span className="text-right text-[0.68rem] font-semibold tabular-nums text-gold-deep">
                            {pct}%
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Master Volume + Pure Web Audio Colophon */}
                  <div className="flex items-center gap-2.5 border-t gold-border pt-3">
                    <Volume2 className="h-3.5 w-3.5 shrink-0 text-gold-deep" />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(audio.master * 100)}
                      aria-label="Master soundscape volume"
                      onChange={(e) => setSoundscapeMaster(Number(e.target.value) / 100)}
                      className="gold-range flex-1"
                    />
                    <span className="w-8 text-right text-[0.69rem] font-semibold tabular-nums text-ink-muted">
                      {Math.round(audio.master * 100)}%
                    </span>
                  </div>

                  <p className="text-center text-[0.64rem] tracking-[0.06em] text-ink-muted">
                    Pure Web Audio synthesis · Zero audio files · Stays on as you browse
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
});
