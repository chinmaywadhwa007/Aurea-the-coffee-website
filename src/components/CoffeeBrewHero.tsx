import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface BrewStageInfo {
  step: string;
  label: string;
  meta: string;
}

export const BREW_STAGES: BrewStageInfo[] = [
  { step: '01', label: 'Warming the Brass', meta: '93°C · Gooseneck Ready' },
  { step: '02', label: 'Golden Bloom Pour', meta: '40 ml · Releasing Aromatics' },
  { step: '03', label: 'Slow Extraction', meta: '93°C · Amber Crema Swirl' },
  { step: '04', label: 'Ready to Serve', meta: '240 ml · V60 Single-Origin' },
];

interface CoffeeBrewHeroProps {
  onStageChange?: (stageIdx: number) => void;
  progressBarRef?: React.RefObject<HTMLDivElement | null>;
  replaySignal?: number;
}

export function CoffeeBrewHero({
  onStageChange,
  progressBarRef,
  replaySignal = 0,
}: CoffeeBrewHeroProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const kettleRef = useRef<SVGGElement>(null);
  const streamRef = useRef<SVGPathElement>(null);
  const streamGlowRef = useRef<SVGPathElement>(null);
  const ripple1Ref = useRef<SVGEllipseElement>(null);
  const ripple2Ref = useRef<SVGEllipseElement>(null);
  const groundsRef = useRef<SVGGElement>(null);
  const liquidRef = useRef<SVGRectElement>(null);
  const cremaRef = useRef<SVGGElement>(null);
  const drop1Ref = useRef<SVGCircleElement>(null);
  const drop2Ref = useRef<SVGCircleElement>(null);
  const drop3Ref = useRef<SVGCircleElement>(null);
  const sheenRef = useRef<SVGRectElement>(null);
  const aromaRingRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progressEl = progressBarRef?.current ?? null;

    const ctx = gsap.context(() => {
      // Exact SVG pivot for the kettle: (296, 106)
      // At rotation: -22°, spout tip (204,100) lands at exact (208.5, 134.9)
      if (prefersReduced) {
        gsap.set(kettleRef.current, { x: 0, y: 0, rotation: -22, svgOrigin: '296 106' });
        gsap.set(liquidRef.current, { scaleY: 0.85, transformOrigin: '50% 100%' });
        gsap.set(cremaRef.current, { y: -62, opacity: 1 });
        gsap.set([streamRef.current, streamGlowRef.current], { opacity: 0.85, scaleY: 1 });
        if (progressEl) gsap.set(progressEl, { scaleX: 1 });
        onStageChange?.(3);
        return;
      }

      const kettle = kettleRef.current;
      const stream = streamRef.current;
      const streamGlow = streamGlowRef.current;
      const ripple1 = ripple1Ref.current;
      const ripple2 = ripple2Ref.current;
      const grounds = groundsRef.current;
      const liquid = liquidRef.current;
      const crema = cremaRef.current;
      const drops = [drop1Ref.current, drop2Ref.current, drop3Ref.current];
      const sheen = sheenRef.current;
      const aromaRing = aromaRingRef.current;

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.35,
        defaults: { force3D: true },
      });

      // Initial resting states
      gsap.set(kettle, { x: 38, y: -10, rotation: 0, opacity: 0, svgOrigin: '296 106' });
      gsap.set([stream, streamGlow], { scaleY: 0, opacity: 0, svgOrigin: '208 135' });
      gsap.set([ripple1, ripple2], { scale: 0.25, opacity: 0, svgOrigin: '210 236' });
      gsap.set(grounds, { y: 6, scaleY: 0.92, svgOrigin: '210 288' });
      gsap.set(liquid, { scaleY: 0.04, svgOrigin: '210 412' });
      gsap.set(crema, { y: 0, opacity: 0 });
      gsap.set(drops, { y: 0, opacity: 0 });
      gsap.set(sheen, { x: -160, opacity: 0 });
      gsap.set(aromaRing, { scale: 0.65, opacity: 0, svgOrigin: '210 356' });
      if (progressEl) gsap.set(progressEl, { scaleX: 0 });

      // Stage 1: Brushed-brass kettle enters smoothly & tilts into pouring angle (-22°)
      tl.call(() => onStageChange?.(0))
        .to(kettle, {
          x: 0,
          y: 0,
          rotation: -22,
          opacity: 1,
          duration: 1.35,
          ease: 'power3.out',
        })

        // Stage 2: Continuous water stream emerges smoothly from spout into coffee bed
        .call(() => onStageChange?.(1))
        .to(
          [stream, streamGlow],
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.38,
            ease: 'power2.out',
          },
          '-=0.12'
        )
        .to(
          grounds,
          {
            y: -2,
            scaleY: 1.06,
            duration: 1.1,
            ease: 'power2.out',
          },
          '<0.05'
        )
        .to(
          ripple1,
          {
            scale: 1.45,
            opacity: 0.72,
            duration: 0.72,
            repeat: 4,
            ease: 'sine.out',
          },
          '<'
        )
        .to(
          ripple2,
          {
            scale: 1.25,
            opacity: 0.52,
            duration: 0.72,
            delay: 0.34,
            repeat: 4,
            ease: 'sine.out',
          },
          '<'
        )

        // Stage 3: Steady falling droplets & rising carafe coffee with golden crema meniscus
        .call(() => onStageChange?.(2))
        .to(
          drops,
          {
            y: 86,
            opacity: 1,
            duration: 0.54,
            stagger: { each: 0.24, repeat: 6 },
            ease: 'power2.in',
          },
          '<'
        )
        .to(crema, { opacity: 1, duration: 0.35, ease: 'power1.out' }, '<0.15')
        .to(
          liquid,
          {
            scaleY: 0.92,
            duration: 3.1,
            ease: 'power1.inOut',
          },
          '<0.05'
        )
        .to(
          crema,
          {
            y: -66,
            duration: 3.1,
            ease: 'power1.inOut',
          },
          '<'
        )

        // Stage 4: Stream stops cleanly from bottom, kettle levels & withdraws, glass sheen sweeps
        .to(
          [stream, streamGlow],
          {
            scaleY: 0,
            opacity: 0,
            svgOrigin: '210 236',
            duration: 0.36,
            ease: 'power2.in',
          },
          '-=0.3'
        )
        .to([ripple1, ripple2], { opacity: 0, duration: 0.3 }, '<')
        .to(
          kettle,
          {
            rotation: 0,
            x: 42,
            y: -10,
            opacity: 0,
            duration: 1.05,
            ease: 'power2.inOut',
          },
          '<0.05'
        )
        .call(() => onStageChange?.(3))
        .to(
          sheen,
          { x: 185, opacity: 0.45, duration: 0.95, ease: 'power2.inOut' },
          '-=0.35'
        )
        .to(
          aromaRing,
          {
            scale: 1.5,
            opacity: 0,
            duration: 1.2,
            startAt: { scale: 0.6, opacity: 0.48 },
            ease: 'power2.out',
          },
          '<'
        )
        // Serene hold displaying the finished carafe
        .to({}, { duration: 1.45 })
        // Soft reset
        .to([liquid, crema], { opacity: 0, duration: 0.48, ease: 'power1.inOut' })
        .set(grounds, { y: 6, scaleY: 0.92 })
        .set(liquid, { scaleY: 0.04, opacity: 1 })
        .set(crema, { y: 0, opacity: 0 });

      // Single pure GPU tween driving progress bar (zero JS onUpdate callbacks!)
      if (progressEl) {
        tl.fromTo(
          progressEl,
          { scaleX: 0 },
          { scaleX: 1, duration: tl.duration(), ease: 'none' },
          0
        );
      }

      // Pause the infinite hero timeline & CSS steam when scrolled off-screen
      const svgNode = rootRef.current;
      let observer: IntersectionObserver | null = null;
      if (svgNode && typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              svgNode.classList.remove('cup-paused');
              tl.resume();
            } else {
              svgNode.classList.add('cup-paused');
              tl.pause();
            }
          },
          { rootMargin: '60px' }
        );
        observer.observe(svgNode);
      }

      return () => {
        observer?.disconnect();
      };
    }, rootRef);

    return () => ctx.revert();
  }, [onStageChange, progressBarRef, replaySignal]);

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 420 520"
      className="h-full w-full select-none"
      role="img"
      aria-label="Minimalist luxury pour-over coffee brewing animation"
    >
      <defs>
        <linearGradient id="cbBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--surface-glass-top)" />
          <stop offset="55%" stopColor="var(--surface-card)" />
          <stop offset="100%" stopColor="var(--surface-glass-bot)" />
        </linearGradient>

        <linearGradient id="cbSun" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6CFA0" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E6CFA0" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="cbBrass" x1="0%" y1="0%" x2="100%" y2="12%">
          <stop offset="0%" stopColor="#7C5E23" />
          <stop offset="28%" stopColor="#CFA95E" />
          <stop offset="50%" stopColor="#F2E4BE" />
          <stop offset="76%" stopColor="#B8934A" />
          <stop offset="100%" stopColor="#6D501B" />
        </linearGradient>

        <linearGradient id="cbBrassFlat" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7A5B22" />
          <stop offset="46%" stopColor="#EBD399" />
          <stop offset="100%" stopColor="#896828" />
        </linearGradient>

        <linearGradient id="cbStream" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF8E6" />
          <stop offset="50%" stopColor="#E7C271" />
          <stop offset="100%" stopColor="#C18C49" />
        </linearGradient>

        <linearGradient id="cbCoffee" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8D491D" />
          <stop offset="48%" stopColor="#52250E" />
          <stop offset="100%" stopColor="#261106" />
        </linearGradient>

        <linearGradient id="cbCrema" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#AD7738" />
          <stop offset="46%" stopColor="#E5BB72" />
          <stop offset="100%" stopColor="#9A682B" />
        </linearGradient>

        <linearGradient id="cbSheen" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <clipPath id="cbCarafeClip">
          <path d="M168 300 L252 300 L264 334 Q278 375 266 402 Q257 411 210 411 Q163 411 154 402 Q142 375 156 334 Z" />
        </clipPath>

        <clipPath id="cbDripperClip">
          <path d="M150 210 L270 210 L221 290 Q210 294 199 290 Z" />
        </clipPath>
      </defs>

      {/* Studio backdrop & subtle diagonal sunlight rays */}
      <rect width="420" height="520" fill="url(#cbBg)" />
      <polygon points="0,0 165,0 296,420 82,420" fill="url(#cbSun)" />
      <polygon points="212,0 282,0 420,310 340,340" fill="url(#cbSun)" opacity="0.5" />

      {/* Completion aroma ring */}
      <circle
        ref={aromaRingRef}
        cx="210"
        cy="356"
        r="54"
        fill="none"
        stroke="#C9A55A"
        strokeWidth="1.2"
        opacity="0"
      />

      {/* Two-tier Calacatta stone plinth */}
      <ellipse cx="210" cy="416" rx="106" ry="10" fill="rgba(42,25,16,0.075)" />
      <rect x="64" y="412" width="292" height="16" rx="2.5" fill="var(--surface-card)" stroke="var(--border-gold-strong)" strokeWidth="1" />
      <rect x="44" y="428" width="332" height="20" rx="3" fill="var(--surface-champagne)" stroke="var(--border-gold)" strokeWidth="1" />
      <path d="M90 420 Q158 415 232 423 T336 418" fill="none" stroke="rgba(184,147,74,0.26)" strokeWidth="0.9" />
      <path d="M76 439 Q172 434 272 442" fill="none" stroke="rgba(184,147,74,0.18)" strokeWidth="0.8" />

      {/* Grounded roasted coffee beans on marble */}
      <g transform="translate(106 408) rotate(-18)">
        <ellipse cx="0" cy="0" rx="7.5" ry="5" fill="#4B2E1E" />
        <path d="M-5.5 0 Q0 1.8 5.5 -0.8" fill="none" stroke="#C69656" strokeWidth="0.9" strokeLinecap="round" />
      </g>
      <g transform="translate(123 410) rotate(16)">
        <ellipse cx="0" cy="0" rx="6.5" ry="4.5" fill="#361E12" />
        <path d="M-4.5 0 Q0 -1.5 4.5 0.9" fill="none" stroke="#A67A40" strokeWidth="0.8" strokeLinecap="round" />
      </g>
      <g transform="translate(308 409) rotate(22)">
        <ellipse cx="0" cy="0" rx="7" ry="4.8" fill="#4A2B18" />
        <path d="M-5 0 Q0 1.5 5 -0.8" fill="none" stroke="#C69656" strokeWidth="0.8" strokeLinecap="round" />
      </g>

      {/* Pure CSS GPU steam wisps (zero JS frame cost) */}
      <g fill="none" stroke="#C9A55A" strokeWidth="1.25" strokeLinecap="round">
        <path className="steam-wisp" d="M186 198 C180 184, 192 172, 186 158" />
        <path className="steam-wisp steam-wisp-delay-1" d="M234 198 C229 184, 240 172, 234 158" />
      </g>

      {/* ==================================================================
          Water Pour Stream (layered strictly BEHIND kettle spout & V60 rim!)
          Starts at exact tilted spout tip (208.5, 135) -> coffee bed (210, 236)
          ================================================================== */}
      <path
        ref={streamGlowRef}
        d="M208.5 135 C208 172, 210 206, 210 237"
        fill="none"
        stroke="rgba(233,199,123,0.34)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        ref={streamRef}
        d="M208.5 135 C208 172, 210 206, 210 237"
        fill="none"
        stroke="url(#cbStream)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* ==================================================================
          Fluted Crystal Carafe
          ================================================================== */}
      <g>
        <path
          d="M254 316 C284 318, 291 362, 266 384"
          fill="none"
          stroke="#B8934A"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M254 316 C284 318, 291 362, 266 384"
          fill="none"
          stroke="var(--surface-card)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        <path
          d="M166 298 L254 298 L266 334 Q280 376 268 404 Q258 413 210 413 Q162 413 152 404 Q140 376 154 334 Z"
          fill="rgba(255,255,255,0.44)"
          stroke="#B8934A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        <g clipPath="url(#cbCarafeClip)">
          <rect ref={liquidRef} x="130" y="340" width="160" height="72" fill="url(#cbCoffee)" />
          <g ref={cremaRef}>
            <path
              d="M126 406 Q160 400 190 406 T254 406 T300 406 L300 416 L126 416 Z"
              fill="url(#cbCrema)"
            />
          </g>
          <rect
            ref={sheenRef}
            x="140"
            y="290"
            width="50"
            height="130"
            fill="url(#cbSheen)"
            transform="skewX(-16)"
          />
        </g>

        {/* Amber dripping stream */}
        <g fill="#B36B2A">
          <circle ref={drop1Ref} cx="210" cy="296" r="3" />
          <circle ref={drop2Ref} cx="210" cy="296" r="2.5" />
          <circle ref={drop3Ref} cx="210" cy="296" r="2.9" />
        </g>

        {/* Vertical crystal glass fluting */}
        <g stroke="rgba(255,255,255,0.44)" strokeWidth="1.1">
          <line x1="176" y1="308" x2="165" y2="402" />
          <line x1="194" y1="308" x2="188" y2="405" />
          <line x1="226" y1="308" x2="232" y2="405" />
          <line x1="244" y1="308" x2="255" y2="402" />
        </g>

        {/* Brushed gold collar ring */}
        <rect x="160" y="294" width="100" height="6.5" rx="3.2" fill="url(#cbBrassFlat)" />
      </g>

      {/* ==================================================================
          Fluted V60 Glass Dripper & Coffee Bed (Rim at y=208 — 54px clear air!)
          ================================================================== */}
      <g>
        {/* Pleated white paper filter */}
        <polygon points="154,209 166,194 210,198 254,194 266,209" fill="#FDFCF8" stroke="#D8CCB5" strokeWidth="1" />

        {/* Dripper handle */}
        <path
          d="M256 222 C280 222, 280 258, 240 264"
          fill="none"
          stroke="#B8934A"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M256 222 C280 222, 280 258, 240 264"
          fill="none"
          stroke="var(--surface-card)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Glass cone */}
        <path
          d="M148 208 L272 208 L222 292 Q210 296 198 292 Z"
          fill="rgba(255,255,255,0.58)"
          stroke="#B8934A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        <g clipPath="url(#cbDripperClip)">
          <g ref={groundsRef}>
            <path d="M160 235 L260 235 L222 294 L198 294 Z" fill="#4B2B17" />
            <ellipse cx="210" cy="236" rx="46" ry="6.5" fill="#704221" />
            <ellipse cx="210" cy="235" rx="34" ry="4" fill="#AE7940" opacity="0.68" />
          </g>
          <g stroke="rgba(184,147,74,0.36)" strokeWidth="1" fill="none">
            <path d="M164 212 Q182 248 202 288" />
            <path d="M188 212 Q198 250 206 289" />
            <path d="M232 212 Q222 250 214 289" />
            <path d="M256 212 Q238 248 218 288" />
          </g>
        </g>

        {/* Concentric bloom ripples */}
        <ellipse ref={ripple1Ref} cx="210" cy="236" rx="24" ry="4" fill="none" stroke="#E8CF92" strokeWidth="1.2" />
        <ellipse ref={ripple2Ref} cx="210" cy="236" rx="16" ry="2.8" fill="none" stroke="#FFF6DE" strokeWidth="1" />

        {/* Gold dripper rim */}
        <line x1="146" y1="208" x2="274" y2="208" stroke="#B8934A" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* ==================================================================
          Brushed-Brass Gooseneck Kettle (High, unobstructed, exact svgOrigin!)
          Pivot: (296, 106) · Tilted -22° spout tip lands at (208.5, 134.9)
          ================================================================== */}
      <g ref={kettleRef}>
        {/* Gooseneck spout curving cleanly from lower-left body (268,134) to (204,100) */}
        <path
          d="M268 134 C242 136, 232 122, 222 110 C216 103, 210 100, 204 100"
          fill="none"
          stroke="url(#cbBrass)"
          strokeWidth="6.8"
          strokeLinecap="round"
        />
        <path
          d="M268 132 C243 134, 233 120, 223 108 C217 101, 211 99, 205 99"
          fill="none"
          stroke="#F5E7C6"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Sleek walnut counter-balanced handle */}
        <path
          d="M326 88 C354 88, 358 132, 332 138"
          fill="none"
          stroke="#2A1C12"
          strokeWidth="6.2"
          strokeLinecap="round"
        />
        <path
          d="M326 88 C354 88, 358 132, 332 138"
          fill="none"
          stroke="#856527"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Stagg-inspired cylindrical brass kettle body */}
        <path
          d="M268 78 L324 78 L328 140 Q328 147 296 147 Q264 147 264 140 Z"
          fill="url(#cbBrass)"
          stroke="#7A5B22"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />

        {/* Flat inset lid & walnut knob */}
        <ellipse cx="296" cy="78" rx="28" ry="4.5" fill="url(#cbBrassFlat)" stroke="#7A5B22" strokeWidth="1" />
        <rect x="291.5" y="67" width="9" height="9" rx="2" fill="#2A1C12" stroke="#C9A55A" strokeWidth="0.8" />
        <ellipse cx="296" cy="66" rx="6.5" ry="2.4" fill="#4B3220" />

        {/* Metallic specular stripe */}
        <path d="M280 82 L278 141" stroke="#FFF6DC" strokeWidth="3.2" strokeLinecap="round" opacity="0.34" />
      </g>
    </svg>
  );
}
