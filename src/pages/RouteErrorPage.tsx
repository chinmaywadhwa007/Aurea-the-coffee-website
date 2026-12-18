import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

export function RouteErrorPage() {
  const error = useRouteError();
  const message =
    isRouteErrorResponse(error)
      ? `${error.status} · ${error.statusText}`
      : error instanceof Error
        ? error.message
        : 'An unexpected error occurred.';

  const isChunkError =
    /failed to fetch dynamically imported module|loading chunk|importing a module script failed/i.test(
      message
    );

  return (
    <div className="flex min-h-screen items-center justify-center bg-alabaster px-4 py-12 text-ink">
      <div className="w-full max-w-[540px] rounded-[24px] border gold-border-strong bg-white p-8 text-center shadow-[0_18px_48px_rgba(0,0,0,0.08)] sm:p-12">
        <div className="mb-6 flex justify-center">
          <BrandLogo size="sm" />
        </div>

        <span className="eyebrow-rule mb-3 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
          {isChunkError ? 'Site Updated' : 'Temporary Issue'}
        </span>

        <h1 className="mb-3 font-serif text-[2.25rem] font-normal leading-tight text-ink">
          {isChunkError ? (
            <>
              A Fresh Pour <em className="italic text-gold-deep">Is Ready</em>
            </>
          ) : (
            <>
              Something Interrupted <em className="italic text-gold-deep">This Page</em>
            </>
          )}
        </h1>

        <p className="mb-6 text-[0.92rem] leading-[1.68] text-ink-muted">
          {isChunkError
            ? 'A newer version of AURÉA was just published, so this tab tried to load an older page file. Reload once to pick up the latest version.'
            : 'Please refresh the page or head back home while we reset your view.'}
        </p>

        {!isChunkError && (
          <p className="mb-6 rounded-[10px] border gold-border bg-pearl px-3.5 py-2.5 text-left font-mono text-[0.74rem] text-ink-muted break-words">
            {message}
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="gold-gradient gold-shadow inline-flex items-center gap-2 rounded-full px-6 py-3 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-white"
          >
            <RotateCcw className="h-4 w-4" /> Reload Page
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border gold-border-strong bg-white px-6 py-3 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-ink hover:border-gold hover:text-gold-deep"
          >
            <ArrowLeft className="h-4 w-4" /> Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
