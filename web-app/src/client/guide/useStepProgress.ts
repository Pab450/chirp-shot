import { useCallback, useState } from "react";

const STORAGE_KEY = "chirp-shot.guide.setup.done";

function readDone(): number[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((value): value is number => Number.isInteger(value)) : [];
  } catch {
    return []; // private mode or damaged value: start with no step ticked
  }
}

/** Ticked setup steps, kept on this phone so the guide resumes where the reader stopped. */
export function useStepProgress() {
  const [done, setDone] = useState<ReadonlySet<number>>(() => new Set(readDone()));

  const toggle = useCallback((index: number) => {
    setDone((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // Storage full or blocked: the ticks still work for this visit.
      }
      return next;
    });
  }, []);

  return { done, toggle };
}
