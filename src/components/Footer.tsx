import { Link } from 'react-router';
import { CATEGORIES, COFFEE_DRINKS } from '../data/coffeeData';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t gold-border-strong bg-white pb-9 pt-16">
      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        <div className="grid gap-10 border-b gold-border pb-11 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" aria-label="AURÉA Home">
              <BrandLogo size="md" />
            </Link>
            <p className="mt-4 max-w-[310px] text-[0.87rem] leading-[1.68] text-ink-muted">
              A calm white-and-gold field guide celebrating the botany, craft, ratios, and everyday
              joy of specialty coffee—multi-page app powered by React Router.
            </p>
          </div>

          <div>
            <h4 className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Pages
            </h4>
            <ul className="grid gap-2 text-[0.85rem] text-ink-secondary">
              <li><Link to="/" className="hover:text-gold-deep">Home</Link></li>
              <li><Link to="/beans" className="hover:text-gold-deep">Bean Species</Link></li>
              <li><Link to="/atlas" className="hover:text-gold-deep">All {COFFEE_DRINKS.length} Coffee Types</Link></li>
              <li><Link to="/pairings" className="hover:text-gold-deep">Drink Pairing Lab</Link></li>
              <li><Link to="/pairings#espresso-tonics" className="hover:text-gold-deep">18 Espresso Tonic Combos</Link></li>
              <li><Link to="/guide" className="hover:text-gold-deep">Roast, Grind &amp; Timer</Link></li>
              <li><Link to="/discover" className="hover:text-gold-deep">Coffee Concierge Quiz</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Coffee Families
            </h4>
            <ul className="grid gap-2 text-[0.85rem] text-ink-secondary">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/atlas?category=${encodeURIComponent(cat)}`}
                    className="hover:text-gold-deep"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Palette Study
            </h4>
            <ul className="grid gap-2 text-[0.84rem] text-ink-secondary">
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border border-ink/15 bg-alabaster" />
                Alabaster · <code className="text-[0.78rem]">#FAF9F6</code>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border border-ink/15 bg-white" />
                Porcelain · <code className="text-[0.78rem]">#FFFFFF</code>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-gold" />
                Brushed Gold · <code className="text-[0.78rem]">#B8934A</code>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-ink" />
                Espresso Ink · <code className="text-[0.78rem]">#1E1B18</code>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 text-[0.78rem] text-ink-muted">
          <span>&copy; 2026 AURÉA Coffee Atlas. Crafted in alabaster &amp; brushed gold.</span>
          <span>React 19 · TypeScript · React Router · Vite 8 · Tailwind v4</span>
        </div>
      </div>
    </footer>
  );
}
