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

export function Ticker() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="overflow-hidden border-y gold-border bg-white py-3.5" aria-hidden="true">
      <div className="animate-marquee gap-9 font-serif text-[1.05rem] uppercase tracking-[0.14em] text-ink-secondary">
        {repeated.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-9 whitespace-nowrap">
            {item}
            <span className="text-[0.52rem] text-gold">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}
