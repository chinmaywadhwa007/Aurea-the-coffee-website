import { Fragment, memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let pendingRefreshTimer: number | null = null;

/** Debounced ScrollTrigger.refresh so multiple headings mounting on a page trigger a single measure pass */
export function scheduleScrollTriggerRefresh(delayMs = 260) {
  if (typeof window === 'undefined') return;
  if (pendingRefreshTimer !== null) {
    window.clearTimeout(pendingRefreshTimer);
  }
  pendingRefreshTimer = window.setTimeout(() => {
    pendingRefreshTimer = null;
    ScrollTrigger.refresh();
  }, delayMs);
}

interface ScrollTextRevealProps {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p';
  text: string;
  accent?: string;
  className?: string;
  accentClassName?: string;
  /** 'scrub' links word-by-word illumination directly to scroll position; 'reveal' plays once on enter */
  mode?: 'scrub' | 'reveal';
}

export const ScrollTextReveal = memo(function ScrollTextReveal({
  as = 'h2',
  text,
  accent,
  className = '',
  accentClassName = 'italic text-gold-deep',
  mode = 'scrub',
}: ScrollTextRevealProps) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  const mainWords = text.trim() ? text.trim().split(/\s+/) : [];
  const accentWords = accent?.trim() ? accent.trim().split(/\s+/) : [];
  const fullLabel = accent ? `${text.trim()} ${accent.trim()}` : text.trim();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('.st-word', el);
      if (!words.length) return;

      gsap.set(words, { opacity: mode === 'scrub' ? 0.18 : 0, y: 12, force3D: true });

      if (mode === 'scrub') {
        gsap.to(words, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.075,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'top 56%',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });
      } else {
        gsap.to(words, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      }
    }, ref);

    scheduleScrollTriggerRefresh();

    return () => {
      ctx.revert();
    };
  }, [text, accent, mode]);

  const Tag = as;

  return (
    <Tag ref={ref} aria-label={fullLabel} className={className}>
      {mainWords.map((word, idx) => (
        <Fragment key={`m-${idx}-${word}`}>
          <span aria-hidden="true" className="st-word inline-block will-change-transform">
            {word}
          </span>
          {idx < mainWords.length - 1 || accentWords.length > 0 ? ' ' : null}
        </Fragment>
      ))}
      {accentWords.length > 0 && (
        <em className={accentClassName}>
          {accentWords.map((word, idx) => (
            <Fragment key={`a-${idx}-${word}`}>
              <span aria-hidden="true" className="st-word inline-block will-change-transform">
                {word}
              </span>
              {idx < accentWords.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </em>
      )}
    </Tag>
  );
});
