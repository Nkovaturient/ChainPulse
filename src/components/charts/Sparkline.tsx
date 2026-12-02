/** Tiny dependency-free sparkline. No recharts bundle on the marketing pages. */
export default function Sparkline({
  data,
  up = true,
  width = 72,
  height = 22,
  className = '',
  strokeWidth = 1.4,
}: {
  data: number[];
  up?: boolean;
  width?: number;
  height?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const points = data.filter((n) => Number.isFinite(n));
  if (points.length < 2) {
    return <svg width={width} height={height} className={className} aria-hidden />;
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const pad = 2;

  const coords = points.map((v, i) => {
    const x = pad + (i / (points.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (v - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });

  const line = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  const area = `${line} L${width - pad} ${height} L${pad} ${height} Z`;
  const color = up ? '#2f7a5c' : '#a8453a';
  const id = `spark-${up ? 'u' : 'd'}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
