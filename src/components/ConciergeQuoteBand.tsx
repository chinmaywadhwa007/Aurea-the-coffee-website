import { Fragment, memo, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Compass } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const QUOTE_TEXT =
  '“Not sure whether today calls for a sparkling Espresso Tonic or a quiet cardamom Cortado?”';

const GOLD_ACCENT_WORDS = new Set(['Espresso', 'Tonic', 'cardamom', 'Cortado?”']);

const QUOTE_WORDS = QUOTE_TEXT.split(' ');

export const ConciergeQuoteBand = memo(function ConciergeQuoteBand() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    let refreshTimer: number | null = null;

    const ctx = gsap.context(() => {
      const eyebrow = section.querySelector<HTMLElement>('.concierge-eyebrow');
      const words = gsap.utils.toArray<HTMLElement>('.concierge-word');
      const subcopy = section.querySelector<HTMLElement>('.concierge-subcopy');
      const cta = section.querySelector<HTMLElement>('.concierge-cta');

      gsap.set(eyebrow, { opacity: 0.25, y: 14, force3D: true });
      gsap.set(words, { opacity: 0.16, y: 14, force3D: true });
      gsap.set(subcopy, { opacity: 0.2, y: 16, force3D: true });
      gsap.set(cta, { opacity: 0.3, y: 14, scale: 0.97, force3D: true });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 86%',
          end: 'center 46%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      const wordStart = 0.06;
      const wordStagger = 0.055;

      tl.to(
        eyebrow,
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: 'power2.out',
        },
        0
      ).to(
        words,
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: wordStagger,
          ease: 'power2.out',
        },
        wordStart
      );

      // Sync brushed-gold bloom with the exact scroll wave reaching each accent word
      words.forEach((wordEl, idx) => {
        if (wordEl.classList.contains('concierge-word-gold')) {
          tl.to(
            wordEl,
            {
              color: '#EED49B',
              duration: 0.36,
              ease: 'power1.out',
            },
            wordStart + idx * wordStagger + 0.06
          );
        }
      });

      tl.to(
        subcopy,
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: 'power2.out',
        },
        wordStart + (words.length - 3) * wordStagger
      ).to(
        cta,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.38,
          ease: 'power2.out',
        },
        wordStart + (words.length - 1) * wordStagger
      );

      // Recalculate trigger offsets after route enter transition settles
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 280);
    }, sectionRef);

    return () => {
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="quote-band-surface relative overflow-hidden border-y border-gold/30 py-16 text-[#F6F2EA] sm:py-24"
    >
      <div className="relative mx-auto flex w-[min(100%-32px,960px)] flex-col items-center gap-6 text-center">
        <span className="concierge-eyebrow inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-[#E8CC8C] will-change-transform">
          <Compass className="h-3.5 w-3.5" /> Personal Coffee Concierge
        </span>

        <blockquote
          aria-label={QUOTE_TEXT}
          className="font-serif text-[clamp(1.65rem,6vw,3.1rem)] font-normal italic leading-[1.2] text-[#FAF7F0]"
        >
          {QUOTE_WORDS.map((word, index) => {
            const isGoldAccent = GOLD_ACCENT_WORDS.has(word);
            return (
              <Fragment key={`${word}-${index}`}>
                <span
                  aria-hidden="true"
                  className={`concierge-word inline-block will-change-transform ${
                    isGoldAccent ? 'concierge-word-gold' : ''
                  }`}
                >
                  {word}
                </span>
                {index < QUOTE_WORDS.length - 1 ? ' ' : null}
              </Fragment>
            );
          })}
        </blockquote>

        <p className="concierge-subcopy max-w-[540px] text-[0.94rem] leading-[1.68] text-[#C8CFDC] will-change-transform">
          Answer three calm questions about temperature, flavor texture, and caffeine intensity to
          receive a curated bean, drink recipe, and pairing recommendation.
        </p>

        <div className="concierge-cta mt-1 will-change-transform">
          <Link
            to="/discover"
            className="gold-gradient gold-shadow gold-shadow-hover inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[0.8rem] font-medium uppercase tracking-[0.08em] text-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
          >
            Take the 3-Question Quiz <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
});
