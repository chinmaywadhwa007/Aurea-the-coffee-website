import { memo, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Bookmark } from 'lucide-react';
import {
  emitListReceive,
  subscribeSaveFlight,
  type SaveFlightEvent,
} from '../utils/saveFlightBus';

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300] as const;

function quadBezier(t: number, p0: number, p1: number, p2: number): number {
  const u = 1 - t;
  return u * u * p0 + 2 * u * t * p1 + t * t * p2;
}

interface FlightInstanceProps {
  flight: SaveFlightEvent;
  onComplete: (id: number) => void;
}

const FlightInstance = memo(function FlightInstance({ flight, onComplete }: FlightInstanceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const trail1Ref = useRef<HTMLDivElement>(null);
  const trail2Ref = useRef<HTMLDivElement>(null);
  const originRingRef = useRef<HTMLDivElement>(null);
  const sparkRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const targetEl = document.querySelector<HTMLElement>('[data-saved-list-target="true"]');
    const targetRect = targetEl?.getBoundingClientRect();

    const endX = targetRect
      ? targetRect.left + targetRect.width * 0.72
      : window.innerWidth - 64;
    const endY = targetRect ? targetRect.top + targetRect.height * 0.5 : 38;

    const { startX, startY } = flight;
    const dx = endX - startX;
    const dy = endY - startY;
    const distance = Math.hypot(dx, dy);

    // Graceful lofted Bézier control point arching upward toward the header pill
    const arcLift = Math.min(180, Math.max(70, distance * 0.28));
    const ctrlX = startX + dx * 0.42;
    const ctrlY = Math.min(startY, endY) - arcLift;

    const duration = Math.min(0.68, Math.max(0.46, 0.36 + distance / 2400));
    let receivedFired = false;

    const ctx = gsap.context(() => {
      // 1. Expanding origin gold halo ring
      if (originRingRef.current) {
        gsap.fromTo(
          originRingRef.current,
          {
            x: startX,
            y: startY,
            scale: 0.55,
            opacity: 0.85,
            force3D: true,
          },
          {
            scale: 2.25,
            opacity: 0,
            duration: 0.42,
            ease: 'power2.out',
            force3D: true,
          }
        );
      }

      // 2. Radial 6-spark micro-burst at the clicked bookmark button
      SPARK_ANGLES.forEach((deg, idx) => {
        const spark = sparkRefs.current[idx];
        if (!spark) return;
        const rad = (deg * Math.PI) / 180;
        const radius = idx % 2 === 0 ? 28 : 21;
        gsap.fromTo(
          spark,
          {
            x: startX,
            y: startY,
            scale: 0.3,
            opacity: 1,
            force3D: true,
          },
          {
            x: startX + Math.cos(rad) * radius,
            y: startY + Math.sin(rad) * radius,
            scale: 0,
            opacity: 0,
            duration: 0.44,
            ease: 'power2.out',
            force3D: true,
          }
        );
      });

      // 3. Parabolic flight of the golden bookmark orb + 2 trailing shimmer echoes
      const proxy = { t: 0 };
      const positionNode = (
        el: HTMLDivElement | null,
        rawT: number,
        isMain: boolean
      ) => {
        if (!el) return;
        const t = Math.max(0, Math.min(1, rawT));
        const x = quadBezier(t, startX, ctrlX, endX);
        const y = quadBezier(t, startY, ctrlY, endY);
        const scale = isMain
          ? t < 0.25
            ? 0.8 + (t / 0.25) * 0.34
            : 1.14 - ((t - 0.25) / 0.75) * 0.62
          : (1 - t * 0.55) * 0.7;
        const opacity =
          rawT <= 0.01
            ? 0
            : t > 0.88
              ? Math.max(0, (1 - t) / 0.12)
              : isMain
                ? 1
                : 0.58;
        const rotate = isMain ? (1 - t) * -14 + t * 10 : 0;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`;
        el.style.opacity = opacity.toFixed(3);
      };

      positionNode(orbRef.current, 0, true);
      positionNode(trail1Ref.current, 0, false);
      positionNode(trail2Ref.current, 0, false);

      gsap.to(proxy, {
        t: 1,
        duration,
        ease: 'power2.inOut',
        onUpdate: () => {
          positionNode(orbRef.current, proxy.t, true);
          positionNode(trail1Ref.current, proxy.t - 0.065, false);
          positionNode(trail2Ref.current, proxy.t - 0.13, false);

          if (!receivedFired && proxy.t >= 0.9) {
            receivedFired = true;
            emitListReceive();
          }
        },
        onComplete: () => {
          if (!receivedFired) {
            receivedFired = true;
            emitListReceive();
          }
          onComplete(flight.id);
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [flight, onComplete]);

  return (
    <div ref={rootRef} aria-hidden="true">
      {/* Origin expanding gold ring */}
      <div
        ref={originRingRef}
        className="fixed left-0 top-0 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold will-change-transform"
        style={{ opacity: 0 }}
      />

      {/* Origin radial micro-sparks */}
      {SPARK_ANGLES.map((deg, idx) => (
        <span
          key={deg}
          ref={(el) => {
            sparkRefs.current[idx] = el;
          }}
          className={`fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform ${
            idx % 2 === 0
              ? 'h-1.5 w-1.5 bg-[#D4B772]'
              : 'h-1 w-1 bg-[#B8934A]'
          }`}
          style={{ opacity: 0 }}
        />
      ))}

      {/* Soft trailing golden shimmer dots */}
      <div
        ref={trail2Ref}
        className="fixed left-0 top-0 h-2.5 w-2.5 rounded-full bg-[#E8CC8C] shadow-[0_0_10px_rgba(212,175,99,0.55)] will-change-transform"
        style={{ opacity: 0 }}
      />
      <div
        ref={trail1Ref}
        className="fixed left-0 top-0 h-3.5 w-3.5 rounded-full bg-[#D4B772] shadow-[0_0_12px_rgba(184,147,74,0.65)] will-change-transform"
        style={{ opacity: 0 }}
      />

      {/* Main flying golden bookmark orb */}
      <div
        ref={orbRef}
        className="gold-bar fixed left-0 top-0 grid h-7 w-7 place-items-center rounded-full border border-[#F3DFAD] text-white shadow-[0_8px_22px_rgba(184,147,74,0.52)] will-change-transform"
        style={{ opacity: 0 }}
      >
        <Bookmark className="h-3.5 w-3.5" fill="currentColor" strokeWidth={2} />
      </div>
    </div>
  );
});

export const SaveFlightOverlay = memo(function SaveFlightOverlay() {
  const [flights, setFlights] = useState<SaveFlightEvent[]>([]);

  useEffect(() => {
    return subscribeSaveFlight((event) => {
      setFlights((prev) => [...prev.slice(-4), event]);
    });
  }, []);

  const handleComplete = useCallback((id: number) => {
    setFlights((prev) => prev.filter((item) => item.id !== id));
  }, []);

  if (flights.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[110] overflow-hidden" aria-hidden="true">
      {flights.map((flight) => (
        <FlightInstance key={flight.id} flight={flight} onComplete={handleComplete} />
      ))}
    </div>
  );
});
