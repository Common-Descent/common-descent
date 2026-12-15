type MarkProps = { className?: string; title?: string; decorative?: boolean }

function Mark({ kind, className = '', title = 'Common Descent', decorative }: MarkProps & { kind: string }) {
  return (
    <span
      className={`mark mark-${kind} ${className}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative ? true : undefined}
    />
  )
}

/** Stacked “common / descent” wordmark. Takes the current text colour. */
export const Wordmark = (p: MarkProps) => <Mark kind="wordmark" {...p} />

/** Horse-and-carriage emblem. Takes the current text colour. */
export const Emblem = (p: MarkProps) => <Mark kind="emblem" title="Common Descent emblem" {...p} />

/** Emblem above wordmark. */
export const Lockup = (p: MarkProps) => <Mark kind="lockup" {...p} />
