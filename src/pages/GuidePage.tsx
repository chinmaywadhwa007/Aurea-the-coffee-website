import { memo, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { motion, useScroll, useSpring } from 'motion/react';
import { BrewTimer } from '../components/BrewTimer';
import { CaffeineCalculator } from '../components/CaffeineCalculator';
import { ChapterBridge } from '../components/ChapterBridge';
import { GuideSection } from '../components/GuideSection';
import { InteractivePourStudio } from '../components/InteractivePourStudio';
import { PageHeader } from '../components/PageHeader';
import { TasteTroubleshooter } from '../components/TasteTroubleshooter';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const JUMP_LINKS = [
  { id: 'pour-studio', href: '#pour-studio', label: 'Hold-to-Pour Studio' },
  { id: 'brew-timer', href: '#brew-timer', label: 'Brew Timer' },
  { id: 'caffeine-calc', href: '#caffeine-calc', label: 'Caffeine Cutoff' },
  { id: 'troubleshooter', href: '#troubleshooter', label: 'Taste Fixes' },
  { id: 'guide', href: '#guide', label: 'Roast & Grind' },
] as const;

type GuideSectionId = (typeof JUMP_LINKS)[number]['id'];

const GuideJumpBar = memo(function GuideJumpBar() {
  const [activeId, setActiveId] = useState<GuideSectionId>('pour-studio');
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const elements = JUMP_LINKS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!elements.length) return;

    const visibleMap = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleMap.set(entry.target.id, entry.intersectionRatio);
          else visibleMap.delete(entry.target.id);
        });
        if (visibleMap.size > 0) {
          for (const item of JUMP_LINKS) {
            if (visibleMap.has(item.id)) {
              setActiveId(item.id);
              break;
            }
          }
        }
      },
      { rootMargin: '-24% 0px -55% 0px', threshold: [0, 0.1, 0.25] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="header-frosted sticky top-[66px] z-30 border-b gold-border py-3 sm:top-[76px]">
      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        <nav aria-label="Brew guide sections" className="mobile-pill-rail gap-2">
          {JUMP_LINKS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  const target = document.getElementById(item.id);
                  if (target) {
                    e.preventDefault();
                    setActiveId(item.id);
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-[0.74rem] font-medium transition-colors duration-200 ${
                  active
                    ? 'text-white'
                    : 'border gold-border bg-pearl text-ink-secondary hover:border-gold hover:bg-gold-pale hover:text-gold-deep'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="guide-jump-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="gold-gradient absolute inset-0 rounded-full shadow-[0_4px_14px_rgba(184,147,74,0.26)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="gold-bar pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left will-change-transform"
      />
    </div>
  );
});

const CHAPTER_PREV = {
  to: '/pairings',
  label: 'Previous Chapter',
  title: '03 · Pairing Lab & Decks',
} as const;

const CHAPTER_NEXT = {
  to: '/journal',
  label: 'Next Chapter',
  title: '06 · My Brew Journal',
} as const;

export function GuidePage() {
  useDocumentTitle('Brew Guide, Timer & Caffeine Calculator');
  const { hash } = useLocation();

  useEffect(() => {
    const valid = ['#pour-studio', '#brew-timer', '#caffeine-calc', '#troubleshooter', '#guide'];
    if (valid.includes(hash)) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      }
    }
  }, [hash]);

  return (
    <>
      <PageHeader
        sectionNum="04 — Craft & Daily Tools"
        title="Brew Guide &"
        accent="Calculators"
        description="Practice 9-bar espresso pulls and V60 blooms in the Hold-to-Pour Studio, time every pour, track daily caffeine, and master roast & grind."
        breadcrumb="Brew Guide"
      />

      <GuideJumpBar />

      <section className="pt-10 sm:pt-14">
        <div className="mx-auto w-[min(100%-32px,1240px)] space-y-10 sm:w-[min(100%-48px,1240px)]">
          <InteractivePourStudio />
          <div id="brew-timer" className="scroll-mt-36">
            <BrewTimer />
          </div>
          <CaffeineCalculator />
          <TasteTroubleshooter />
        </div>
      </section>

      <GuideSection hideHeader />

      <ChapterBridge prev={CHAPTER_PREV} next={CHAPTER_NEXT} />
    </>
  );
}
