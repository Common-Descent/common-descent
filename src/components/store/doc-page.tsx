import type { ReactNode } from 'react'

export type DocSection = { id: string; title: string; body: ReactNode }

/** Long-form page (client care, privacy): sticky index on desktop, readable measure. */
export function DocPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
}: {
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
  updated?: string
  sections: DocSection[]
}) {
  return (
    <div className="pt-24 md:pt-[104px]">
      <header className="mx-auto max-w-[1600px] px-5 pb-14 pt-14 md:px-10 md:pb-20 md:pt-20">
        <p className="eyebrow text-taupe">{eyebrow}</p>
        <h1 className="display mt-4 max-w-4xl text-[clamp(3rem,7vw,6.5rem)]">{title}</h1>
        {intro && <div className="mt-6 max-w-2xl text-[15px] leading-relaxed text-ink/70">{intro}</div>}
        {updated && <p className="eyebrow mt-6 !text-[10px] text-taupe">Last updated {updated}</p>}
      </header>

      <div className="mx-auto grid grid-cols-1 max-w-[1600px] gap-12 border-t border-ink/15 px-5 pb-32 pt-12 md:grid-cols-12 md:px-10 md:pt-16">
        <nav aria-label="On this page" className="md:col-span-3">
          <ol className="flex gap-x-6 gap-y-2 overflow-x-auto text-sm no-scrollbar md:sticky md:top-32 md:flex-col">
            {sections.map((s, i) => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="group flex items-baseline gap-3 text-ink/60 transition-colors hover:text-ink">
                  <span className="tabular text-[11px] text-taupe">{String(i + 1).padStart(2, '0')}</span>
                  <span className="link-line">{s.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 space-y-20 md:col-span-8 md:col-start-5">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-32">
              <h2 className="display text-4xl md:text-5xl">{s.title}</h2>
              <div className="doc-body mt-6 max-w-[68ch] space-y-4 text-[15px] leading-relaxed text-ink/75">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
