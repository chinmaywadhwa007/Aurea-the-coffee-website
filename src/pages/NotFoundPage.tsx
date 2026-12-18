import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto w-[min(100%-32px,620px)] rounded-[22px] border gold-border-strong bg-white p-10 text-center shadow-[0_14px_40px_rgba(30,27,24,0.05)] sm:p-14">
        <span className="eyebrow-rule mb-3 inline-flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">
          404 · Page Not Found
        </span>
        <h1 className="mb-3 font-serif text-[clamp(2.4rem,4.5vw,3.4rem)] font-normal leading-tight text-ink">
          An Unpoured <em className="italic text-gold-deep">Chapter</em>
        </h1>
        <p className="mb-8 text-[0.95rem] leading-[1.68] text-ink-muted">
          The page you looked for doesn’t exist in the AURÉA Coffee Atlas. Return home or browse our
          complete catalog of twenty-one coffee drinks.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="gold-gradient gold-shadow inline-flex items-center gap-2 rounded-full px-6 py-3 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Return Home
          </Link>
          <Link
            to="/atlas"
            className="inline-flex items-center rounded-full border gold-border-strong bg-white px-6 py-3 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-ink hover:border-gold hover:text-gold-deep"
          >
            Browse Coffee Atlas
          </Link>
        </div>
      </div>
    </section>
  );
}
