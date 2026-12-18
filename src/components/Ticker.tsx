import { memo, useEffect, useRef } from 'react';

const TICKER_ITEMS = [
  'Arabica',
  'Robusta',
  'Liberica',
  'Excelsa',
  'Ristretto',
  'Cortado',
  'Flat White',
  'Pour-Over V60',
  'Turkish Ibrik',
  'Espresso Tonic',
  'Affogato',
  'Cold Brew',
];

const REPEATED_ITEMS = [...TICKER_ITEMS, ...TICKER_ITEMS];

export const Ticker = memo(function Ticker() {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        el.classList.toggle('marquee-paused', !entry.isIntersecting);
      },
      { rootMargin: '60px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="overflow-hidden border-y gold-border bg-white py-3.5"
      aria-hidden="true"
    >
      <div className="animate-marquee gap-9 font-serif text-[1.05rem] uppercase tracking-[0.14em] text-ink-secondary">
        {REPEATED_ITEMS.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-9 whitespace-nowrap">
            {item}
            <span className="text-[0.52rem] text-gold">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
});
