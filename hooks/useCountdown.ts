"use client";

import { useState, useEffect } from "react";

export interface CountdownValues {
  days: string;
  hours: string;
  mins: string;
  secs: string;
}

function compute(target: Date): CountdownValues {
  const s = Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000));
  const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return {
    days: pad(s / 86400),
    hours: pad((s % 86400) / 3600),
    mins: pad((s % 3600) / 60),
    secs: pad(s % 60),
  };
}

/**
 * Stable zeros used as the SSR/hydration-safe initial value.
 * React renders this on both server and client, so hydration always matches.
 * The real countdown is computed inside `useEffect` (client-only).
 */
const ZERO: CountdownValues = {
  days: "00",
  hours: "00",
  mins: "00",
  secs: "00",
};

/**
 * Returns a live countdown to `target`, ticking every second.
 * All values are zero-padded strings (e.g. "03").
 *
 * Initialises with stable zeros to avoid SSR/client hydration mismatches
 * caused by `Date.now()` differing between server render and client hydration.
 */
export function useCountdown(target: Date): CountdownValues {
  const [values, setValues] = useState<CountdownValues>(ZERO);

  useEffect(() => {
    // Compute immediately so the real values appear on first paint.
    setValues(compute(target));
    const timer = setInterval(() => setValues(compute(target)), 1000);
    return () => clearInterval(timer);
  }, [target]);

  return values;
}
