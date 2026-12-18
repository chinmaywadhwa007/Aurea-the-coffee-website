import { memo, useCallback, useEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router';
import { motion, useScroll, useSpring } from 'motion/react';
import { ChapterBridge } from '../components/ChapterBridge';
import { EspressoTonicSection } from '../components/EspressoTonicSection';
import type { AppOutletContext } from '../components/Layout';
import { MilkLabSection } from '../components/MilkLabSection';
import { PageHeader } from '../components/PageHeader';
import { PairingLabSection } from '../components/PairingLabSection';
import { WorldSignaturesSection } from '../components/WorldSignaturesSection';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { LabState } from '../types/coffee';

const JUMP_LINKS = [
  { id: 'labSection', href: '#labSection', label: 'Pairing Lab' },
  { id: 'milk-lab', href: '#milk-lab', label: 'Milk & Plant-Milk' },
  { id: 'espresso-tonics', href: '#espresso-tonics', label: '18 Espresso Tonics' },
  { id: 'world-signatures', href: '#world-signatures', label: '8 World Signatures' },
] as const;

type JumpSectionId = (typeof JUMP_LINKS)[number]['id'];

const OrnamentalDivider = memo(function OrnamentalDivider({ padded = false }: { padded?: boolean }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      className={`flex items-center justify-center gap-4 ${padded ? 'pt-12' : ''}`}
      aria-hidden="true"
    >
      <motion.span
        variants={{
          hidden: { scaleX: 0, opacity: 0 },
          visible: { scaleX: 1, opacity: 1 },
        }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="gold-divider-line h-px flex-1 origin-right"
      />
      <motion.span
        variants={{
          hidden: { scale: 0.4, opacity: 0, rotate: 0 },
          visible: { scale: 1, opacity: 1, rotate: 45 },
        }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="h-[7px] w-[7px] border border-gold bg-alabaster"
      />
      <motion.span
        variants={{
          hidden: { scaleX: 0, opacity: 0 },
          visible: { scaleX: 1, opacity: 1 },
        }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="gold-divider-line h-px flex-1 origin-left"
      />
    </motion.div>
  );
});

const PairingsJumpBar = memo(function PairingsJumpBar() {
  const [activeId, setActiveId] = useState<JumpSectionId>('labSection');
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
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleMap.delete(entry.target.id);
          }
        });

        if (visibleMap.size > 0) {
          // Pick the topmost visible section in document order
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
        <nav aria-label="Pairings sections" className="mobile-pill-rail gap-2">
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
                    layoutId="pairings-jump-pill"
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

      {/* Pure GPU scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="gold-bar pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left will-change-transform"
      />
    </div>
  );
});

const CHAPTER_PREV = {
  to: '/atlas',
  label: 'Previous Chapter',
  title: '02 · Coffee Atlas (21 Pours)',
} as const;

const CHAPTER_NEXT = {
  to: '/guide',
  label: 'Next Chapter',
  title: '04 · Brew Guide & Calculators',
} as const;

export function PairingsPage() {
  useDocumentTitle('Pairing Lab, Milk Lab & Tonics');
  const {
    lab,
    setLab,
    onSaveCustomBuild,
    isTonicSaved,
    onToggleSaveTonic,
    isSignatureSaved,
    onToggleSaveSignature,
    notify,
  } = useOutletContext<AppOutletContext>();
  const { hash } = useLocation();

  const handleLoadInLab = useCallback(
    (nextLab: LabState, label: string) => {
      setLab(nextLab);
      document.getElementById('labSection')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      notify(`Loaded "${label}" into Pairing Lab`);
    },
    [setLab, notify]
  );

  useEffect(() => {
    const validHashes = ['#labSection', '#milk-lab', '#espresso-tonics', '#world-signatures'];
    if (validHashes.includes(hash)) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      }
    }
  }, [hash]);

  return (
    <>
      <PageHeader
        sectionNum="03 — The Art of Harmony"
        title="Drink Combinations &"
        accent="Pairing Lab"
        description="Build custom drinks with all 6 milks, browse 18 sparkling Espresso Tonics, and explore 8 iconic World Iced & Heritage Signatures."
        breadcrumb="Combinations"
      />

      {/* Sticky Quick Section Jump Bar with Scroll-Spy & Progress */}
      <PairingsJumpBar />

      <PairingLabSection
        lab={lab}
        onChangeLab={setLab}
        onSaveBuild={onSaveCustomBuild}
        onNotify={notify}
        hideHeader
      />

      <div className="pairings-band-tint pb-20">
        <div className="mx-auto w-[min(100%-32px,1240px)] space-y-6 sm:w-[min(100%-48px,1240px)]">
          <OrnamentalDivider />

          <MilkLabSection onTryMilkInLab={handleLoadInLab} />

          <OrnamentalDivider padded />

          <EspressoTonicSection
            onNotify={notify}
            isTonicSaved={isTonicSaved}
            onToggleSaveTonic={onToggleSaveTonic}
            onTryInLab={handleLoadInLab}
          />

          <OrnamentalDivider padded />

          <WorldSignaturesSection
            onNotify={notify}
            isSignatureSaved={isSignatureSaved}
            onToggleSaveSignature={onToggleSaveSignature}
            onTryInLab={handleLoadInLab}
          />
        </div>
      </div>

      <ChapterBridge prev={CHAPTER_PREV} next={CHAPTER_NEXT} />
    </>
  );
}
