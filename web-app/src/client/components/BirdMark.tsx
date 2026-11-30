/** The chirp-shot mark: a small perched bird, drawn as one shape. */
export function BirdMark({ size = 28 }: { size?: number }) {
  return (
    <svg className="bird-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M8 19c0-5 3.6-9 8.5-9 3.1 0 5.4 1.6 6.5 4l3 1-3 1.4c-.6 4.3-4.2 7.6-8.7 7.6H8z" fill="currentColor" />
      <circle cx="19.5" cy="14.2" r="1.3" fill="var(--millet)" />
      <path d="M13 23.2v3.3M17 23.2v3.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
