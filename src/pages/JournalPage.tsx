import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router';
import { Download, Plus, Star, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { ChapterBridge } from '../components/ChapterBridge';
import type { AppOutletContext } from '../components/Layout';
import { LuxurySelect, type LuxurySelectOption } from '../components/LuxurySelect';
import { PageHeader } from '../components/PageHeader';
import { ScrollTextReveal } from '../components/ScrollTextReveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const JOURNAL_BEAN_OPTIONS: readonly LuxurySelectOption[] = [
  { value: 'Arabica', label: 'Arabica', meta: 'Floral, sweet & bright', swatch: '#7B4E2D' },
  { value: 'Robusta', label: 'Robusta', meta: 'Bold cacao & thick crema', swatch: '#3E2517' },
  { value: 'Liberica', label: 'Liberica', meta: 'Smoky wood & jackfruit', swatch: '#5C3824' },
  { value: 'Excelsa', label: 'Excelsa', meta: 'Tart berry & tea spice', swatch: '#8C5430' },
  {
    value: 'Blend',
    label: 'Blend',
    meta: 'Balanced espresso house mix',
    swatch: 'linear-gradient(135deg, #7B4E2D 0%, #B8934A 100%)',
  },
];

const JOURNAL_METHOD_OPTIONS: readonly LuxurySelectOption[] = [
  { value: 'V60 Pour-Over', label: 'V60 Pour-Over', meta: '1 : 16 · 93°C · Clean clarity' },
  { value: 'Espresso', label: 'Espresso', meta: '1 : 2 · 9 bars · 27 s' },
  { value: 'Flat White / Latte', label: 'Flat White / Latte', meta: 'Silky microfoam · 62°C' },
  { value: 'Chemex', label: 'Chemex', meta: 'Bonded paper · Tea-like body' },
  { value: 'French Press', label: 'French Press', meta: 'Full immersion · 4 min' },
  { value: 'AeroPress', label: 'AeroPress', meta: '1 : 14 · Crisp & versatile' },
  { value: 'Cold Brew', label: 'Cold Brew', meta: '14–18 hr steep · Low acid' },
  { value: 'Espresso Tonic', label: 'Espresso Tonic', meta: '3 : 1 tonic · Chilled spritz' },
  { value: 'Turkish Ibrik', label: 'Turkish Ibrik', meta: 'Powder fine · Cardamom foam' },
];

interface BrewLogEntry {
  id: string;
  date: string;
  coffee: string;
  bean: string;
  method: string;
  dose: string;
  water: string;
  grind: string;
  rating: number;
  notes: string;
}

const JOURNAL_KEY = 'aurea-brew-journal-v1';

const SAMPLE_ENTRY: BrewLogEntry = {
  id: 'sample-yirg',
  date: new Date().toISOString().slice(0, 10),
  coffee: 'Ethiopia Yirgacheffe (Washed)',
  bean: 'Arabica',
  method: 'V60 Pour-Over',
  dose: '15',
  water: '240',
  grind: 'Medium-Fine (14 clicks)',
  rating: 5,
  notes: 'Bergamot and white peach blossomed as the cup cooled to 62°C.',
};

function readJournal(): BrewLogEntry[] {
  try {
    const raw = window.localStorage.getItem(JOURNAL_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BrewLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function JournalPage() {
  useDocumentTitle('Brew Journal');
  const { notify } = useOutletContext<AppOutletContext>();
  const [entries, setEntries] = useState<BrewLogEntry[]>(readJournal);
  const [search, setSearch] = useState('');

  // Form fields
  const [coffee, setCoffee] = useState('');
  const [bean, setBean] = useState('Arabica');
  const [method, setMethod] = useState('V60 Pour-Over');
  const [dose, setDose] = useState('15');
  const [water, setWater] = useState('240');
  const [grind, setGrind] = useState('Medium-Fine');
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage errors
    }
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      [e.coffee, e.bean, e.method, e.notes, e.grind].join(' ').toLowerCase().includes(q)
    );
  }, [entries, search]);

  const avgRating = entries.length
    ? (entries.reduce((sum, e) => sum + e.rating, 0) / entries.length).toFixed(1)
    : '—';

  const topMethod = useMemo(() => {
    if (entries.length === 0) return '—';
    const counts = new Map<string, number>();
    for (const e of entries) counts.set(e.method, (counts.get(e.method) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }, [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coffee.trim()) {
      notify('Enter a coffee name or origin first');
      return;
    }
    const next: BrewLogEntry = {
      id: `brew-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      coffee: coffee.trim(),
      bean,
      method,
      dose: dose || '15',
      water: water || '240',
      grind: grind.trim() || 'Medium',
      rating,
      notes: notes.trim() || 'Clean, balanced extraction.',
    };
    setEntries((prev) => [next, ...prev]);
    setCoffee('');
    setNotes('');
    notify(`Logged "${next.coffee}" to your Brew Journal`);
  };

  const exportFile = (format: 'json' | 'csv') => {
    if (entries.length === 0) {
      notify('Log at least one brew before exporting');
      return;
    }
    let content = '';
    let mime = 'application/json';
    if (format === 'json') {
      content = JSON.stringify(entries, null, 2);
    } else {
      mime = 'text/csv;charset=utf-8';
      const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
      content = [
        'Date,Coffee,Bean,Method,Dose (g),Water (ml),Grind,Rating,Notes',
        ...entries.map((e) =>
          [e.date, esc(e.coffee), e.bean, esc(e.method), e.dose, e.water, esc(e.grind), e.rating, esc(e.notes)].join(',')
        ),
      ].join('\n');
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aurea-brew-journal.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Exported Brew Journal as ${format.toUpperCase()}`);
  };

  return (
    <>
      <PageHeader
        sectionNum="06 — Personal Tasting Log"
        title="My Brew"
        accent="Journal"
        description="Record every memorable pour — bean origin, ratio, grind tweak, tasting notes, and gold-star rating. Stored privately in your browser with one-click export."
        breadcrumb="Brew Journal"
      />

      <section className="py-10 sm:py-14">
        <div className="mx-auto w-[min(100%-32px,1240px)] space-y-8 sm:w-[min(100%-48px,1240px)]">
          {/* Stats Strip */}
          <div className="grid grid-cols-3 gap-2 sm:gap-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="perf-card rounded-[16px] border gold-border bg-white p-3 text-center sm:rounded-[18px] sm:p-6"
            >
              <AnimatedNumber
                value={entries.length}
                className="block truncate font-serif text-[1.25rem] font-medium tabular-nums text-ink sm:text-[2.1rem]"
              />
              <span className="mt-1 block text-[0.58rem] uppercase tracking-[0.12em] text-gold-deep sm:text-[0.7rem] sm:tracking-[0.14em]">
                Total Brews
              </span>
            </motion.div>
            {[
              { label: 'Avg Rating', value: entries.length ? `${avgRating} / 5` : '—' },
              { label: 'Top Method', value: topMethod },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: (idx + 1) * 0.055, ease: [0.22, 1, 0.36, 1] }}
                className="perf-card rounded-[16px] border gold-border bg-white p-3 text-center sm:rounded-[18px] sm:p-6"
              >
                <span className="block truncate font-serif text-[1.25rem] font-medium text-ink sm:text-[2.1rem]">
                  {stat.value}
                </span>
                <span className="mt-1 block text-[0.58rem] uppercase tracking-[0.12em] text-gold-deep sm:text-[0.7rem] sm:tracking-[0.14em]">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="grid gap-7 lg:grid-cols-[0.88fr_1.12fr]">
            {/* Add Brew Form */}
            <form
              onSubmit={handleSubmit}
              className="soft-card-shadow corner-frame flex flex-col gap-4 rounded-[22px] border gold-border-strong bg-white p-5 sm:p-7"
            >
              <ScrollTextReveal
                as="h2"
                text="Log a"
                accent="Brew"
                className="font-serif text-[1.8rem] font-medium text-ink"
              />

              <label className="block">
                <span className="mb-1 block text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                  Coffee / Origin Name *
                </span>
                <input
                  type="text"
                  required
                  value={coffee}
                  onChange={(e) => setCoffee(e.target.value)}
                  placeholder="e.g., Colombia Huila Washed"
                  className="w-full rounded-[10px] border gold-border-strong bg-pearl px-3.5 py-2.5 text-[0.86rem] text-ink focus:border-gold focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="block">
                  <label
                    htmlFor="journalBeanSelect"
                    className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-deep"
                  >
                    Bean Species
                  </label>
                  <LuxurySelect
                    id="journalBeanSelect"
                    ariaLabel="Bean Species"
                    variant="rounded"
                    value={bean}
                    options={JOURNAL_BEAN_OPTIONS}
                    onChange={setBean}
                  />
                </div>

                <div className="block">
                  <label
                    htmlFor="journalMethodSelect"
                    className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-deep"
                  >
                    Brew Method
                  </label>
                  <LuxurySelect
                    id="journalMethodSelect"
                    ariaLabel="Brew Method"
                    variant="rounded"
                    value={method}
                    options={JOURNAL_METHOD_OPTIONS}
                    onChange={setMethod}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-gold-deep">
                    Coffee (g)
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={dose}
                    onChange={(e) => setDose(e.target.value)}
                    className="w-full rounded-[10px] border gold-border bg-pearl px-3 py-2 text-[0.84rem] tabular-nums text-ink"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-gold-deep">
                    Water (ml)
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={water}
                    onChange={(e) => setWater(e.target.value)}
                    className="w-full rounded-[10px] border gold-border bg-pearl px-3 py-2 text-[0.84rem] tabular-nums text-ink"
                  />
                </label>
                <label className="col-span-2 block sm:col-span-1">
                  <span className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-gold-deep">
                    Grind
                  </span>
                  <input
                    type="text"
                    value={grind}
                    onChange={(e) => setGrind(e.target.value)}
                    placeholder="14 clicks"
                    className="w-full rounded-[10px] border gold-border bg-pearl px-3 py-2 text-[0.84rem] text-ink"
                  />
                </label>
              </div>

              <div>
                <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                  Rating
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} stars`}
                      onClick={() => setRating(star)}
                      className="rounded-full p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className="h-5 w-5 text-gold"
                        fill={star <= rating ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="mb-1 block text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                  Tasting Notes &amp; Tweaks
                </span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Sweet stone fruit, slightly dry finish — try one click coarser next time..."
                  className="w-full rounded-[10px] border gold-border bg-pearl px-3.5 py-2.5 text-[0.84rem] text-ink focus:border-gold focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="gold-gradient gold-shadow inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-white"
              >
                <Plus className="h-4 w-4" /> Save Brew Entry
              </button>
            </form>

            {/* Saved Entries Feed */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border gold-border bg-white p-4">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search logged coffees or notes..."
                  className="min-w-0 flex-1 rounded-full border gold-border bg-pearl px-4 py-2 text-[0.82rem] text-ink focus:border-gold focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportFile('csv')}
                    className="inline-flex items-center gap-1.5 rounded-full border gold-border-strong bg-pearl px-3.5 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
                  >
                    <Download className="h-3 w-3" /> CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => exportFile('json')}
                    className="inline-flex items-center gap-1.5 rounded-full border gold-border-strong bg-pearl px-3.5 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
                  >
                    <Download className="h-3 w-3" /> JSON
                  </button>
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="rounded-[22px] border border-dashed gold-border-strong bg-white px-6 py-16 text-center">
                  <h3 className="mb-2 font-serif text-[1.75rem] text-ink">
                    {entries.length === 0 ? 'Your journal awaits its first pour' : 'No matching entries'}
                  </h3>
                  <p className="mb-5 text-[0.88rem] text-ink-muted">
                    {entries.length === 0
                      ? 'Log your morning coffee on the left, or load a sample tasting note to see how it looks.'
                      : 'Try clearing your search keyword.'}
                  </p>
                  {entries.length === 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setEntries([SAMPLE_ENTRY]);
                        notify('Loaded sample tasting entry');
                      }}
                      className="rounded-full border gold-border-strong bg-pearl px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale"
                    >
                      Load Sample Brew
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid gap-3.5">
                  <AnimatePresence initial={false}>
                    {filtered.map((entry, idx) => (
                      <motion.article
                        key={entry.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.26, delay: Math.min(idx, 5) * 0.035, ease: [0.22, 1, 0.36, 1] }}
                        className="perf-card rounded-[18px] border gold-border bg-white p-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_10px_24px_rgba(30,27,24,0.06)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[0.68rem] uppercase tracking-[0.14em] text-gold-deep">
                              {entry.date} · {entry.method} · {entry.bean}
                            </div>
                            <h3 className="mt-1 font-serif text-[1.5rem] font-medium leading-tight text-ink">
                              {entry.coffee}
                            </h3>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete ${entry.coffee}`}
                            onClick={() => {
                              setEntries((prev) => prev.filter((item) => item.id !== entry.id));
                              notify('Deleted brew entry');
                            }}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border gold-border bg-pearl text-ink-muted hover:border-gold hover:text-ink"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="my-2.5 flex flex-wrap items-center gap-2 text-[0.74rem] text-ink-secondary">
                          <span className="inline-flex items-center gap-0.5 text-gold">
                            {Array.from({ length: 5 }, (_, i) => (
                              <Star key={i} className="h-3.5 w-3.5" fill={i < entry.rating ? 'currentColor' : 'none'} />
                            ))}
                          </span>
                          <span className="rounded-full border gold-border bg-pearl px-2.5 py-0.5 tabular-nums">
                            {entry.dose} g : {entry.water} ml
                          </span>
                          <span className="rounded-full border gold-border bg-pearl px-2.5 py-0.5">
                            {entry.grind}
                          </span>
                        </div>

                        <p className="text-[0.85rem] leading-[1.58] text-ink-muted">{entry.notes}</p>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <ChapterBridge
        prev={{ to: '/guide', label: 'Previous Chapter', title: '04 · Brew Guide & Calculators' }}
        next={{ to: '/discover', label: 'Next Chapter', title: '05 · Coffee Concierge Quiz' }}
      />
    </>
  );
}
