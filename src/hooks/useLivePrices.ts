'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PriceData } from '@/types';

const REFRESH_MS = 45_000;

/**
 * Shared live-price feed for marketing + product surfaces.
 * One timer per consumer; the API is already cached server-side.
 */
export function useLivePrices() {
  const [prices, setPrices] = useState<PriceData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/prices/live');
      if (res.ok) {
        const { prices: data } = (await res.json()) as { prices: PriceData[] };
        setPrices(data);
        setLastUpdated(new Date());
      }
    } catch {
      /* network blip — keep the previous snapshot */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    timer.current = setInterval(() => void refresh(), REFRESH_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [refresh]);

  return { prices, loading, lastUpdated, refresh };
}

/** "$64,120" / "$3.42" — chosen by magnitude, not by symbol. */
export function formatUsd(n: number) {
  return n >= 1000
    ? `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
    : `$${n.toFixed(2)}`;
}

/** Decimals an animated odometer should show for a given price. */
export function priceDecimals(n: number) {
  if (n >= 1000) return 0;
  if (n >= 1) return 2;
  return 4;
}
