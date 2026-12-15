export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-48 rounded bg-ink/10" />
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="admin-card h-24" />
        ))}
      </div>
      <div className="admin-card mt-4 h-80" />
    </div>
  )
}
