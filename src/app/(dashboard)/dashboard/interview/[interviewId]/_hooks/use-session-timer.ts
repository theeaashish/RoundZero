"use client";

import { useEffect, useRef, useState } from "react";

/** Formats a duration in seconds as `mm:ss`. Minutes are not capped at 60. */
export function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

/**
 * Elapsed interview time in seconds. Seeded once per session ID from the
 * persisted `durationSec` so a resumed session picks up where it left off
 * without resetting on background refetches, then ticks once a second only
 * while the interview is actually running.
 */
export function useSessionTimer(
  source: { id?: string; durationSec: number } | null | undefined,
  isRunning: boolean,
) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const seededKeyRef = useRef<string | null>(null);
  const sourceId = source?.id;
  const sourceDurationSec = source?.durationSec;

  useEffect(() => {
    if (sourceDurationSec === undefined) {
      seededKeyRef.current = null;
      return;
    }

    const seedKey = sourceId ?? "__seeded__";
    if (seededKeyRef.current === seedKey) {
      return;
    }

    seededKeyRef.current = seedKey;
    setElapsedSeconds(sourceDurationSec);
  }, [sourceId, sourceDurationSec]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  return elapsedSeconds;
}
