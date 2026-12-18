import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}

/**
 * Smoothly tweens numeric readouts directly on the DOM node via GSAP
 * (zero React re-renders per frame, respects prefers-reduced-motion).
 */
export const AnimatedNumber = memo(function AnimatedNumber({
  value,
  suffix = '',
  className,
  duration = 0.42,
}: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef(value);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || currentRef.current === value) {
      currentRef.current = value;
      el.textContent = `${Math.round(value)}${suffix}`;
      return;
    }

    const proxy = { val: currentRef.current };
    const tween = gsap.to(proxy, {
      val: value,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        currentRef.current = proxy.val;
        el.textContent = `${Math.round(proxy.val)}${suffix}`;
      },
      onComplete: () => {
        currentRef.current = value;
        el.textContent = `${Math.round(value)}${suffix}`;
      },
    });

    return () => {
      tween.kill();
    };
  }, [value, suffix, duration]);

  return (
    <span ref={spanRef} className={className}>
      {Math.round(value)}
      {suffix}
    </span>
  );
});
