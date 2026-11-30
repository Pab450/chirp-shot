import { useEffect, useState } from "react";

/**
 * Index of the step the reader is looking at: the last section whose top has passed
 * a line 40% down the screen. Falls back to `initial` until the first scroll event.
 */
export function useStepInView(ids: readonly string[], initial: number): number {
  const [index, setIndex] = useState(initial);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.4;
      let seen = 0;
      ids.forEach((id, position) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) seen = position;
      });
      setIndex(seen);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids]);

  return index;
}
