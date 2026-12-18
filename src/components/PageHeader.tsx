import { memo } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface PageHeaderProps {
  sectionNum: string;
  title: string;
  accent: string;
  description: string;
  breadcrumb: string;
}

export const PageHeader = memo(function PageHeader({ sectionNum, title, accent, description, breadcrumb }: PageHeaderProps) {
  return (
    <div className="page-header-tint border-b gold-border pb-8 pt-7 sm:pb-12 sm:pt-12">
      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[0.76rem] text-ink-muted">
          <Link to="/" className="transition-colors hover:text-gold-deep">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-gold" />
          <span className="font-medium text-gold-deep">{breadcrumb}</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end"
        >
          <div className="max-w-[660px]">
            <span className="mb-2 block font-serif text-[1rem] tracking-[0.14em] text-gold-deep">
              {sectionNum}
            </span>
            <h1 className="font-serif text-[clamp(2.5rem,4.6vw,3.85rem)] font-normal leading-[1.06] tracking-[-0.02em] text-ink">
              {title} <em className="italic text-gold-deep">{accent}</em>
            </h1>
          </div>
          <p className="max-w-[440px] text-[0.98rem] leading-[1.7] text-ink-muted">
            {description}
          </p>
        </motion.div>
      </div>
    </div>
  );
});
