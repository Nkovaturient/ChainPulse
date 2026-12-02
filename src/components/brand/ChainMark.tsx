'use client';

/** ChainPulse mark — a pulse trace through three nodes. Scales cleanly on paper or ink. */
export default function ChainMark({
  className = 'h-6 w-6',
  strokeWidth = 1.7,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden
      className={className}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="4.5" cy="14" r="2.1" />
      <circle cx="23.5" cy="14" r="2.1" />
      <path d="M6.6 14h3.1l2.6-6.4 3.4 12.8 2.5-6.4h3.2" />
    </svg>
  );
}

export function Wordmark({
  className = '',
  markClass = 'h-6 w-6 text-ink',
}: {
  className?: string;
  markClass?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <ChainMark className={markClass} />
      <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.03em]">
        ChainPulse
      </span>
    </span>
  );
}
