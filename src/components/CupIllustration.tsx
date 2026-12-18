import { memo, useEffect, useId, useRef, useState } from 'react';
import type { CupLayer, CupShape, GarnishType } from '../types/coffee';

interface CupIllustrationProps {
  layers: CupLayer[];
  cupShape?: CupShape;
  garnish?: GarnishType;
  size?: 'card' | 'large';
  label?: string;
  showSteam?: boolean;
  showFizz?: boolean;
  /** 'hover' pauses infinite SVG animations until card/cup hover (default for card size); 'always' pauses only when off-screen */
  ambientMotion?: 'always' | 'hover' | 'none';
  /** Smoothly transitions liquid layer heights and colors when ingredients change */
  animateLayers?: boolean;
}

export const CupIllustration = memo(function CupIllustration({
  layers,
  cupShape = 'porcelain',
  garnish = null,
  size = 'card',
  label = 'Layered coffee cup illustration',
  showSteam,
  showFizz,
  ambientMotion,
  animateLayers = false,
}: CupIllustrationProps) {
  const rawId = useId();
  const clipId = `cup-clip-${rawId.replace(/:/g, '')}`;
  const isLarge = size === 'large';
  const motionMode = ambientMotion ?? (isLarge ? 'always' : 'hover');
  const svgRef = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (motionMode !== 'always') return;
    const node = svgRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '80px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [motionMode]);

  const width = isLarge ? 196 : 148;
  const height = isLarge ? 182 : 138;

  let innerPath = 'M36 42 L45 96 Q49 112 75 112 Q101 112 105 96 L114 42 Z';
  let outerPath = 'M34 40 L43 97 Q47 115 75 115 Q103 115 107 97 L116 40';
  let rimPath = 'M34 40 L116 40';
  let handlePath: string | null = 'M113 52 C131 52, 130 86, 106 86';
  let liquidTop = 45;
  let liquidBottom = 112;

  if (cupShape === 'demitasse') {
    innerPath = 'M46 46 L56 102 Q58 112 75 112 Q92 112 94 102 L104 46 Z';
    outerPath = 'M44 44 L54 103 Q56 115 75 115 Q94 115 96 103 L106 44';
    rimPath = 'M44 44 L106 44';
    handlePath = 'M103 54 C122 54, 122 86, 97 86';
    liquidTop = 48;
    liquidBottom = 112;
  } else if (cupShape === 'gibraltar') {
    innerPath = 'M44 36 L52 108 Q53 114 75 114 Q97 114 98 108 L106 36 Z';
    outerPath = 'M42 34 L50 110 Q51 117 75 117 Q99 117 100 110 L108 34';
    rimPath = 'M42 34 L108 34';
    handlePath = null;
    liquidTop = 39;
    liquidBottom = 113;
  } else if (cupShape === 'tallGlass') {
    innerPath = 'M47 22 L53 114 Q54 118 75 118 Q96 118 97 114 L103 22 Z';
    outerPath = 'M45 20 L51 115 Q52 121 75 121 Q98 121 99 115 L105 20';
    rimPath = 'M45 20 L105 20';
    handlePath = null;
    liquidTop = 26;
    liquidBottom = 117;
  } else if (cupShape === 'carafe') {
    innerPath = 'M58 26 L62 48 L44 98 Q42 114 75 114 Q108 114 106 98 L88 48 L92 26 Z';
    outerPath = 'M56 24 L60 48 L42 99 Q40 117 75 117 Q110 117 108 99 L90 48 L94 24';
    rimPath = 'M56 24 L94 24';
    handlePath = 'M94 56 C106 58, 108 72, 97 76';
    liquidTop = 58;
    liquidBottom = 114;
  }

  const isCold = garnish === 'ice' || garnish === 'citrus';
  const renderSteam = showSteam ?? !isCold;
  const renderFizz = showFizz ?? garnish === 'citrus';

  const totalRatio = layers.reduce((sum, l) => sum + l.ratio, 0) || 1;
  const zoneH = liquidBottom - liquidTop;
  let yCursor = liquidBottom;

  const rects = layers.map((layer, index) => {
    const hPx = (layer.ratio / totalRatio) * zoneH;
    yCursor -= hPx;
    return (
      <rect
        key={animateLayers ? `layer-slot-${index}` : `${layer.color}-${index}`}
        className={animateLayers ? 'cup-layer-animated' : undefined}
        x={28}
        y={Number(yCursor.toFixed(1))}
        width={94}
        height={Number((hPx + 0.9).toFixed(1))}
        fill={layer.color}
      />
    );
  });

  const steamBaseY = cupShape === 'carafe' ? 20 : cupShape === 'tallGlass' ? 16 : 36;
  const svgMotionClass =
    motionMode === 'hover'
      ? 'cup-ambient-hover'
      : motionMode === 'none' || !inView
        ? 'cup-paused'
        : undefined;

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox="0 0 150 132"
      role="img"
      aria-label={label}
      className={svgMotionClass}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={innerPath} />
        </clipPath>
      </defs>

      {/* Delicate animated steam wisps for hot pours */}
      {renderSteam && (
        <g fill="none" stroke="#C6A664" strokeWidth={1.25} strokeLinecap="round" opacity={0.7}>
          <path
            className="steam-wisp"
            d={`M64 ${steamBaseY} C61 ${steamBaseY - 8}, 67 ${steamBaseY - 13}, 64 ${steamBaseY - 20}`}
          />
          <path
            className="steam-wisp steam-wisp-delay-1"
            d={`M75 ${steamBaseY - 2} C72 ${steamBaseY - 10}, 78 ${steamBaseY - 15}, 75 ${steamBaseY - 22}`}
          />
          <path
            className="steam-wisp steam-wisp-delay-2"
            d={`M86 ${steamBaseY} C83 ${steamBaseY - 8}, 89 ${steamBaseY - 13}, 86 ${steamBaseY - 20}`}
          />
        </g>
      )}

      {cupShape === 'demitasse' && (
        <ellipse cx={75} cy={119} rx={44} ry={7} fill="var(--surface-card)" stroke="#B8934A" strokeWidth={1.2} />
      )}
      {cupShape === 'porcelain' && (
        <ellipse cx={75} cy={119} rx={50} ry={7} fill="var(--surface-card)" stroke="#B8934A" strokeWidth={1.2} />
      )}
      {cupShape === 'gibraltar' && (
        <rect x={52} y={117} width={46} height={4} rx={2} fill="var(--surface-champagne)" stroke="#B8934A" strokeWidth={1} />
      )}
      {cupShape === 'tallGlass' && (
        <ellipse cx={75} cy={123} rx={34} ry={4.5} fill="rgba(184,147,74,0.18)" />
      )}
      {cupShape === 'carafe' && (
        <rect x={54} y={47} width={42} height={10} rx={2} fill="#B8934A" fillOpacity={0.22} stroke="#B8934A" strokeWidth={1} />
      )}

      {handlePath && (
        <>
          <path d={handlePath} fill="none" stroke="#B8934A" strokeWidth={4} strokeLinecap="round" />
          <path d={handlePath} fill="none" stroke="var(--surface-card)" strokeWidth={2} strokeLinecap="round" />
        </>
      )}

      <path d={outerPath} fill="var(--surface-card)" stroke="#B8934A" strokeWidth={1.35} strokeLinejoin="round" />

      <g clipPath={`url(#${clipId})`}>
        {rects}
        {garnish === 'ice' && (
          <g>
            <rect
              x={57}
              y={liquidTop + 14}
              width={16}
              height={16}
              rx={3}
              transform={`rotate(-11 65 ${liquidTop + 22})`}
              fill="rgba(255,255,255,0.48)"
              stroke="rgba(255,255,255,0.82)"
              strokeWidth={0.8}
            />
            <rect
              x={75}
              y={liquidTop + 24}
              width={15}
              height={15}
              rx={3}
              transform={`rotate(14 82 ${liquidTop + 31})`}
              fill="rgba(255,255,255,0.4)"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth={0.8}
            />
            <rect
              x={61}
              y={liquidTop + 40}
              width={14}
              height={14}
              rx={2.5}
              transform={`rotate(6 68 ${liquidTop + 47})`}
              fill="rgba(255,255,255,0.34)"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth={0.7}
            />
          </g>
        )}
        {renderFizz && (
          <g fill="rgba(255,255,255,0.85)">
            <circle className="tonic-bubble" cx={62} cy={102} r={1.6} />
            <circle className="tonic-bubble" style={{ animationDelay: '0.7s' }} cx={74} cy={108} r={1.2} />
            <circle className="tonic-bubble" style={{ animationDelay: '1.4s' }} cx={86} cy={98} r={1.5} />
            <circle className="tonic-bubble" style={{ animationDelay: '2.0s' }} cx={69} cy={92} r={1.1} />
          </g>
        )}
        <rect x={49} y={18} width={6} height={106} fill="rgba(255,255,255,0.16)" transform="skewX(5)" />
      </g>

      {garnish === 'cocoa' && (
        <g>
          <circle cx={64} cy={liquidTop + 3} r={1.3} fill="#6D4325" opacity={0.75} />
          <circle cx={71} cy={liquidTop + 1} r={1.1} fill="#4B2C18" opacity={0.7} />
          <circle cx={78} cy={liquidTop + 4} r={1.4} fill="#6D4325" opacity={0.75} />
          <circle cx={85} cy={liquidTop + 2} r={1.1} fill="#4B2C18" opacity={0.7} />
          <circle cx={74} cy={liquidTop - 1} r={1.0} fill="#8C5932" opacity={0.65} />
        </g>
      )}
      {garnish === 'cardamom' && (
        <g>
          <ellipse
            cx={67}
            cy={liquidTop + 4}
            rx={4.2}
            ry={2.2}
            transform={`rotate(-18 67 ${liquidTop + 4})`}
            fill="#8BA16E"
            stroke="#53683B"
            strokeWidth={0.6}
          />
          <ellipse
            cx={81}
            cy={liquidTop + 5}
            rx={3.8}
            ry={2.0}
            transform={`rotate(24 81 ${liquidTop + 5})`}
            fill="#9AB07A"
            stroke="#53683B"
            strokeWidth={0.6}
          />
        </g>
      )}
      {garnish === 'citrus' && (
        <g>
          <circle cx={94} cy={liquidTop + 2} r={11} fill="#F29E38" stroke="#D97A18" strokeWidth={1} />
          <circle cx={94} cy={liquidTop + 2} r={8} fill="#F7C266" />
          <line x1={87} y1={liquidTop + 2} x2={101} y2={liquidTop + 2} stroke="#FFF4D9" strokeWidth={0.8} />
          <line x1={94} y1={liquidTop - 5} x2={94} y2={liquidTop + 9} stroke="#FFF4D9" strokeWidth={0.8} />
        </g>
      )}
      {garnish === 'goldLeaf' && (
        <g>
          <path d={`M68 ${liquidTop + 2} l4 -3 l3 2 l-2 4 z`} fill="#D4B772" stroke="#9D7731" strokeWidth={0.5} />
          <path d={`M78 ${liquidTop + 5} l3 -2 l2 3 l-4 1 z`} fill="#E6CD8B" stroke="#9D7731" strokeWidth={0.4} />
        </g>
      )}

      <path d={rimPath} fill="none" stroke="#B8934A" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
});
