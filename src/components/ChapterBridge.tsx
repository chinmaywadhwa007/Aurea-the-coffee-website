import { memo } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface BridgeTarget {
  to: string;
  label: string;
  title: string;
}

interface ChapterBridgeProps {
  prev?: BridgeTarget;
  next?: BridgeTarget;
}

export const ChapterBridge = memo(function ChapterBridge({ prev, next }: ChapterBridgeProps) {
  return (
    <div className="border-t gold-border bg-champagne py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto grid w-[min(100%-32px,1240px)] gap-5 sm:w-[min(100%-48px,1240px)] sm:grid-cols-2"
      >
        {prev ? (
          <Link
            to={prev.to}
            className="perf-card group flex flex-col gap-1 rounded-[18px] border gold-border bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_12px_28px_rgba(30,27,24,0.06)]"
          >
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
              {prev.label}
            </span>
            <span className="font-serif text-[1.6rem] font-medium text-ink transition-colors group-hover:text-gold-deep">
              {prev.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {next && (
          <Link
            to={next.to}
            className="perf-card group flex flex-col items-end gap-1 rounded-[18px] border gold-border bg-white p-6 text-right transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_12px_28px_rgba(30,27,24,0.06)]"
          >
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              {next.label}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
            <span className="font-serif text-[1.6rem] font-medium text-ink transition-colors group-hover:text-gold-deep">
              {next.title}
            </span>
          </Link>
        )}
      </motion.div>
    </div>
  );
});
