interface RadarSeries {
  label: string;
  values: number[];
  stroke: string;
  fill: string;
  dashed?: boolean;
}

interface FlavorRadarProps {
  axes: string[];
  primary: RadarSeries;
  secondary?: RadarSeries | null;
  size?: number;
}

export function FlavorRadar({ axes, primary, secondary = null, size = 264 }: FlavorRadarProps) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.34;
  const rings = [0.25, 0.5, 0.75, 1];
  const stepAngle = (Math.PI * 2) / axes.length;
  const startAngle = -Math.PI / 2;

  const point = (index: number, factor: number): [number, number] => {
    const angle = startAngle + index * stepAngle;
    return [cx + Math.cos(angle) * maxR * factor, cy + Math.sin(angle) * maxR * factor];
  };

  const polygonPoints = (vals: number[]) =>
    vals
      .map((val, i) => {
        const clamped = Math.max(0.08, Math.min(1, val / 100));
        const [x, y] = point(i, clamped);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="h-auto w-full max-w-[264px]"
        role="img"
        aria-label={`Radar chart comparing ${primary.label}${secondary ? ` and ${secondary.label}` : ''}`}
      >
        {/* Concentric hairline gold rings */}
        {rings.map((ring) => (
          <polygon
            key={ring}
            points={axes.map((_, i) => point(i, ring).map((n) => n.toFixed(1)).join(',')).join(' ')}
            fill="none"
            stroke="var(--border-gold)"
            strokeWidth={ring === 1 ? 1.2 : 0.8}
          />
        ))}

        {/* Radial spokes */}
        {axes.map((axis, i) => {
          const [x, y] = point(i, 1);
          const [lx, ly] = point(i, 1.26);
          const anchor = lx < cx - 8 ? 'end' : lx > cx + 8 ? 'start' : 'middle';
          return (
            <g key={axis}>
              <line
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="var(--border-gold)"
                strokeWidth={0.8}
              />
              <text
                x={lx}
                y={ly + 4}
                textAnchor={anchor}
                fill="var(--text-secondary)"
                fontSize={11}
                fontWeight={500}
                letterSpacing="0.06em"
              >
                {axis.toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Secondary comparison polygon */}
        {secondary && (
          <g>
            <polygon
              points={polygonPoints(secondary.values)}
              fill={secondary.fill}
              stroke={secondary.stroke}
              strokeWidth={1.6}
              strokeDasharray={secondary.dashed ? '4 3' : undefined}
            />
            {secondary.values.map((val, i) => {
              const [x, y] = point(i, Math.max(0.08, Math.min(1, val / 100)));
              return <circle key={i} cx={x} cy={y} r={3} fill={secondary.stroke} />;
            })}
          </g>
        )}

        {/* Primary polygon */}
        <g>
          <polygon
            points={polygonPoints(primary.values)}
            fill={primary.fill}
            stroke={primary.stroke}
            strokeWidth={2}
          />
          {primary.values.map((val, i) => {
            const [x, y] = point(i, Math.max(0.08, Math.min(1, val / 100)));
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={3.5}
                fill={primary.stroke}
                stroke="var(--surface-card)"
                strokeWidth={1.2}
              />
            );
          })}
        </g>
      </svg>

      {/* Compact legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-[0.76rem]">
        <span className="inline-flex items-center gap-2 text-ink">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: primary.stroke }} />
          {primary.label}
        </span>
        {secondary && (
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <span
              className="h-2.5 w-2.5 rounded-full border"
              style={{ borderColor: secondary.stroke, backgroundColor: secondary.fill }}
            />
            {secondary.label}
          </span>
        )}
      </div>
    </div>
  );
}
