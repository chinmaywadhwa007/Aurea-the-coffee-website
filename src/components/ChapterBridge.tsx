import { Link } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface BridgeTarget {
  to: string;
  label: string;
  title: string;
}

interface ChapterBridgeProps {
  prev?: BridgeTarget;
  next?: BridgeTarget;
}

export function ChapterBridge({ prev, next }: ChapterBridgeProps) {
  return (
    <div className="border-t gold-border bg-champagne py-12">
      <div className="mx-auto grid w-[min(100%-32px,1240px)] gap-5 sm:w-[min(100%-48px,1240px)] sm:grid-cols-2">
        {prev ? (
          <Link
            to={prev.to}
            className="group flex flex-col gap-1 rounded-[18px] border gold-border bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-gold"
          >
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              {prev.label}
            </span>
            <span className="font-serif text-[1.6rem] font-medium text-ink group-hover:text-gold-deep">
              {prev.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {next && (
          <Link
            to={next.to}
            className="group flex flex-col items-end gap-1 rounded-[18px] border gold-border bg-white p-6 text-right transition-all hover:-translate-y-0.5 hover:border-gold"
          >
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              {next.label}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="font-serif text-[1.6rem] font-medium text-ink group-hover:text-gold-deep">
              {next.title}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
