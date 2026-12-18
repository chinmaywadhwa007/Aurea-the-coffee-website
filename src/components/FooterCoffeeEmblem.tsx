import { memo, useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Interactive animated coffee ritual medallion for the footer:
 * rotating coffee-belt compass ring, falling golden espresso droplet,
 * crema ripple, drifting steam wisps, and subtly breathing roasted beans.
 * Automatically pauses all GPU/GSAP motion when scrolled out of viewport.
 */
export const FooterCoffeeEmblem = memo(function FooterCoffeeEmblem() {
  const rawId = useId().replace(/:/g, '');
  const stageGradId = `ft-stage-${rawId}`;
  const goldGradId = `ft-gold-${rawId}`;
  const cremaGradId = `ft-crema-${rawId}`;

  const wrapRef = useRef<HTMLButtonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dropRef = useRef<SVGCircleElement>(null);
  const rippleRef = useRef<SVGEllipseElement>(null);
  const aromaRingRef = useRef<SVGCircleElement>(null);
  const beanLeftRef = useRef<SVGGElement>(null);
  const beanRightRef = useRef<SVGGElement>(null);
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const drop = dropRef.current;
      const ripple = rippleRef.current;
      const aromaRing = aromaRingRef.current;
      const beanLeft = beanLeftRef.current;
      const beanRight = beanRightRef.current;

      // Primary falling espresso droplet -> crema surface ripple -> outer aroma halo
      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.4,
        defaults: { force3D: true },
      });

      gsap.set(drop, { y: -16, scale: 0.75, opacity: 0, svgOrigin: '74 52' });
      gsap.set(ripple, { scale: 0.35, opacity: 0, svgOrigin: '74 71' });
      gsap.set(aromaRing, { scale: 0.78, opacity: 0, svgOrigin: '74 74' });

      tl.to(drop, { opacity: 0.95, scale: 1, duration: 0.25, ease: 'power1.out' })
        .to(drop, { y: 18, duration: 0.52, ease: 'power2.in' }, '<0.08')
        .to(drop, { opacity: 0, scale: 0.4, duration: 0.14 })
        .to(
          ripple,
          {
            scale: 1.32,
            opacity: 0.85,
            duration: 0.55,
            ease: 'sine.out',
          },
          '-=0.14'
        )
        .to(ripple, { scale: 1.55, opacity: 0, duration: 0.45, ease: 'power1.out' })
        .to(
          aromaRing,
          {
            scale: 1.14,
            opacity: 0.45,
            duration: 0.7,
            ease: 'power2.out',
          },
          '-=0.85'
        )
        .to(aromaRing, { scale: 1.28, opacity: 0, duration: 0.65, ease: 'power1.inOut' });

      // Gentle breathing tilt on flanking roasted coffee beans
      const beanTl = gsap.timeline({
        repeat: -1,
        yoyo: true,
        defaults: { force3D: true, ease: 'sine.inOut', duration: 2.8 },
      });

      beanTl
        .to(beanLeft, { y: -2.5, rotation: -6, svgOrigin: '36 105' }, 0)
        .to(beanRight, { y: -2, rotation: 6, svgOrigin: '112 105' }, 0.4);

      // Pause all SVG & GSAP motion when scrolled off-screen
      let observer: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              svg.classList.remove('footer-paused');
              tl.resume();
              beanTl.resume();
            } else {
              svg.classList.add('footer-paused');
              tl.pause();
              beanTl.pause();
            }
          },
          { rootMargin: '80px' }
        );
        observer.observe(svg);
      }

      return () => {
        observer?.disconnect();
      };
    }, svgRef);

    return () => ctx.revert();
  }, [pulseCount]);

  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <button
      ref={wrapRef}
      type="button"
      onClick={() => setPulseCount((n) => n + 1)}
      title="Replay espresso droplet pulse"
      aria-label="Animated AURÉA espresso ritual emblem — click to pulse"
      className="group relative grid h-[112px] w-[112px] shrink-0 place-items-center rounded-full border gold-border bg-white/80 p-1 shadow-[0_12px_32px_rgba(184,147,74,0.12)] transition-[transform,border-color,box-shadow] duration-300 hover:scale-[1.03] hover:border-gold hover:shadow-[0_16px_38px_rgba(184,147,74,0.2)] active:scale-[0.98] sm:h-[138px] sm:w-[138px]"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 148 148"
        className="h-full w-full select-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={stageGradId} cx="46%" cy="38%" r="65%">
            <stop offset="0%" stopColor="var(--surface-glass-top)" />
            <stop offset="100%" stopColor="var(--surface-glass-bot)" />
          </radialGradient>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9C7834" />
            <stop offset="50%" stopColor="#DEC078" />
            <stop offset="100%" stopColor="#8A6725" />
          </linearGradient>
          <linearGradient id={cremaGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8E5824" />
            <stop offset="50%" stopColor="#DDA95E" />
            <stop offset="100%" stopColor="#7A481B" />
          </linearGradient>
        </defs>

        {/* Inner porcelain dial */}
        <circle cx="74" cy="74" r="56" fill={`url(#${stageGradId})`} stroke="var(--border-gold)" strokeWidth="1" />

        {/* Slowly rotating Coffee-Belt compass ring */}
        <g className="footer-compass-ring">
          <circle
            cx="74"
            cy="74"
            r="65"
            fill="none"
            stroke="var(--border-gold-strong)"
            strokeWidth="0.9"
            strokeDasharray="2 5"
          />
          {ticks.map((deg) => (
            <line
              key={deg}
              x1="74"
              y1={deg % 90 === 0 ? '5' : '8'}
              x2="74"
              y2="12"
              stroke={deg % 90 === 0 ? '#B8934A' : 'var(--border-gold-strong)'}
              strokeWidth={deg % 90 === 0 ? '1.4' : '0.9'}
              strokeLinecap="round"
              transform={`rotate(${deg} 74 74)`}
            />
          ))}
        </g>

        {/* Expanding golden aroma ring */}
        <circle
          ref={aromaRingRef}
          cx="74"
          cy="74"
          r="46"
          fill="none"
          stroke="#C9A55A"
          strokeWidth="1"
          opacity="0"
        />

        {/* Delicate rising golden steam ribbons */}
        <g fill="none" stroke="#C6A45D" strokeWidth="1.25" strokeLinecap="round">
          <path className="steam-wisp" d="M62 62 C58 53, 66 47, 62 38" />
          <path className="steam-wisp steam-wisp-delay-1" d="M74 59 C70 49, 78 43, 74 33" />
          <path className="steam-wisp steam-wisp-delay-2" d="M86 62 C82 53, 90 47, 86 38" />
        </g>

        {/* Falling amber espresso droplet */}
        <circle ref={dropRef} cx="74" cy="52" r="2.7" fill="#A96426" />

        {/* Saucer shadow & porcelain saucer */}
        <ellipse cx="74" cy="109" rx="34" ry="5.2" fill="rgba(42,25,16,0.09)" />
        <ellipse
          cx="74"
          cy="104.5"
          rx="36"
          ry="6.8"
          fill="var(--surface-card)"
          stroke={`url(#${goldGradId})`}
          strokeWidth="1.25"
        />
        <ellipse cx="74" cy="104" rx="22" ry="3.2" fill="none" stroke="var(--border-gold)" strokeWidth="0.9" />

        {/* Cup handle */}
        <path
          d="M97 76 C111 76, 111 94, 94 95"
          fill="none"
          stroke={`url(#${goldGradId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M97 76 C111 76, 111 94, 94 95"
          fill="none"
          stroke="var(--surface-card)"
          strokeWidth="1.7"
          strokeLinecap="round"
        />

        {/* Sculpted porcelain cup body */}
        <path
          d="M49 71 L53 95 Q55 103 74 103 Q93 103 95 95 L99 71 Z"
          fill="var(--surface-card)"
          stroke={`url(#${goldGradId})`}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />

        {/* Vertical porcelain sheen */}
        <path
          d="M56 75 L59 95"
          stroke="rgba(184,147,74,0.2)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Golden espresso crema surface inside rim */}
        <ellipse cx="74" cy="71" rx="25" ry="5.5" fill={`url(#${cremaGradId})`} />
        <ellipse
          cx="74"
          cy="71"
          rx="25"
          ry="5.5"
          fill="none"
          stroke={`url(#${goldGradId})`}
          strokeWidth="1.6"
        />

        {/* Expanding crema impact ripple */}
        <ellipse
          ref={rippleRef}
          cx="74"
          cy="71"
          rx="14"
          ry="3.1"
          fill="none"
          stroke="#F7E5B8"
          strokeWidth="1.1"
        />

        {/* Two flanking roasted coffee beans */}
        <g ref={beanLeftRef} transform="translate(36 105) rotate(-24)">
          <ellipse cx="0" cy="0" rx="5.5" ry="3.7" fill="#4B2C1A" stroke="#8C6332" strokeWidth="0.5" />
          <path d="M-3.8 0 Q0 1.4 3.8 -0.6" fill="none" stroke="#D2A760" strokeWidth="0.75" strokeLinecap="round" />
        </g>
        <g ref={beanRightRef} transform="translate(112 105) rotate(22)">
          <ellipse cx="0" cy="0" rx="5.2" ry="3.5" fill="#3B2113" stroke="#8C6332" strokeWidth="0.5" />
          <path d="M-3.6 0 Q0 -1.2 3.6 0.6" fill="none" stroke="#C69656" strokeWidth="0.75" strokeLinecap="round" />
        </g>
      </svg>
    </button>
  );
});
