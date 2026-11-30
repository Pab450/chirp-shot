import type { ReactNode } from "react";


/** Flat ink pictograms for the four "How it works" steps. Same 48px grid, 2.5px stroke, round joins. */
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg className="step-icon" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/** A bird on a perch, with motion arcs: the sensor wakes. */
export function WakeIcon() {
  return (
    <Frame>
      <path d="M12 30c0-6 4.3-10.5 10-10.5 3.7 0 6.4 1.9 7.7 4.7l3.8 1.2-3.7 1.7C29 32 24.8 35 20 35h-8z" fill="currentColor" />
      <path d="M6 39h30" {...stroke} />
      <path d="M36 14a9 9 0 0 1 0 12M40.5 10a15 15 0 0 1 0 20" {...stroke} />
    </Frame>
  );
}

/** Three stacked frames: the burst of photos. */
export function BurstIcon() {
  return (
    <Frame>
      <rect x="16" y="8" width="24" height="18" rx="3" {...stroke} />
      <rect x="12" y="14" width="24" height="18" rx="3" {...stroke} fill="var(--paper)" />
      <rect x="8" y="20" width="24" height="18" rx="3" fill="currentColor" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="20" cy="29" r="4.5" fill="var(--paper)" />
    </Frame>
  );
}

/** A magnifier over a bird: the detection check. */
export function CheckIconLarge() {
  return (
    <Frame>
      <circle cx="21" cy="21" r="12" {...stroke} />
      <path d="M30 30l10 10" {...stroke} strokeWidth="4" />
      <path d="M14 24c0-3.6 2.6-6.3 6-6.3 2.2 0 3.8 1.1 4.6 2.8l2.3.7-2.2 1c-.4 2.6-2.9 4.6-5.7 4.6H14z" fill="currentColor" />
    </Frame>
  );
}

/** A chat bubble holding a photo: posted to the group. */
export function PostIcon() {
  return (
    <Frame>
      <path d="M8 12a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H20l-8 7v-7a4 4 0 0 1-4-4z" {...stroke} />
      <path d="M14 28l6-7 5 5 3-3 6 5" {...stroke} />
      <circle cx="28" cy="15.5" r="2.5" fill="currentColor" />
    </Frame>
  );
}
