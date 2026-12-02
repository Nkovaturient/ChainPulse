'use client';

/**
 * AnimatedNumber — odometer digits for live prices.
 * Uses @number-flow/react (web component, ~6kb) and falls back to plain text
 * when the browser lacks support or the user prefers reduced motion.
 */

import NumberFlow, { useCanAnimate } from '@number-flow/react';

export function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const canAnimate = useCanAnimate();

  if (!canAnimate) {
    return (
      <span className={className}>
        {prefix}
        {value.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })}
        {suffix}
      </span>
    );
  }

  return (
    <NumberFlow
      className={className}
      value={value}
      prefix={prefix}
      suffix={suffix}
      format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }}
      willChange
    />
  );
}

export default AnimatedNumber;
