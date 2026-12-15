import type { ComponentProps } from 'react'

/** Keep the native picker and reserve space for a consistently inset arrow. */
export function Select({ className = '', ...props }: ComponentProps<'select'>) {
  return (
    <span className="relative block min-w-0">
      <select
        {...props}
        className={`block w-full cursor-pointer appearance-none truncate pr-11 disabled:cursor-default forced-colors:appearance-auto ${className}`}
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 forced-colors:hidden"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="m3 6 5 5 5-5" />
      </svg>
    </span>
  )
}
