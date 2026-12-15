'use client'

import { useEffect, useRef, useState } from 'react'
import { track } from '@/lib/analytics/tracker'
import { SIZES, type MeasurementRow, type Size } from '@/content/products'

type Unit = 'cm' | 'in'
const fmt = (cm: number, unit: Unit) => (unit === 'cm' ? `${cm}` : `${Math.round((cm / 2.54) * 4) / 4}`)

/** Recommend a size from a body chest measurement, using the "Fits body chest" ranges. */
export function recommendSize(rows: MeasurementRow[], chestCm: number) {
  const fit = rows.find((r) => r.range)
  if (!fit?.range || !Number.isFinite(chestCm)) return null
  const [xsLo] = fit.range.XS
  const [, xxlHi] = fit.range.XXL
  if (chestCm < xsLo - 4) return { size: null, note: 'below' as const }
  if (chestCm > xxlHi + 4) return { size: null, note: 'above' as const }
  let best: Size = 'M'
  let bestD = Infinity
  for (const s of SIZES) {
    const [lo, hi] = fit.range[s]
    const d = Math.abs(chestCm - (lo + hi) / 2)
    if (d < bestD) {
      bestD = d
      best = s
    }
  }
  const idx = SIZES.indexOf(best)
  return { size: best, closer: idx > 0 ? SIZES[idx - 1] : null, note: 'ok' as const }
}

export function SizeGuide({
  slug,
  name,
  fitNote,
  rows,
  open,
  onClose,
  sizes,
  selected,
  onSelect,
}: {
  slug: string
  name: string
  fitNote: string
  rows: MeasurementRow[]
  open: boolean
  onClose: () => void
  sizes: Size[]
  selected: Size | null
  onSelect: (s: Size) => void
}) {
  const [unit, setUnit] = useState<Unit>('cm')
  const [tab, setTab] = useState<'chart' | 'measure'>('chart')
  const [chest, setChest] = useState('')
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const chestCm = unit === 'cm' ? parseFloat(chest) : parseFloat(chest) * 2.54
  const rec = chest ? recommendSize(rows, chestCm) : null
  const garmentRows = rows.filter((r) => !r.approx)
  const fitRow = rows.find((r) => r.range)

  const advise = () => {
    if (!rec) return
    track('size_advisor', { product: slug, props: { chest_cm: Math.round(chestCm), result: rec.size ?? rec.note } })
  }

  return (
    <div className={`fixed inset-0 z-50 ${open ? 'visible' : 'invisible'}`} aria-hidden={!open}>
      <button
        tabIndex={-1}
        aria-label="Close size guide"
        onClick={onClose}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
        data-track-ignore
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Size guide — ${name}`}
        className={`absolute inset-y-0 right-0 flex w-full max-w-[640px] flex-col bg-ivory transition-transform duration-500 ease-[var(--ease-lux)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-ink/10 px-6">
          <p className="eyebrow">Size guide</p>
          <button ref={closeRef} onClick={onClose} className="eyebrow link-line">
            Close
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-10 pt-8">
          <h2 className="display text-4xl">{name}</h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-taupe">{fitNote}</p>

          <div className="mt-8 flex items-end justify-between border-b border-ink/15 max-[390px]:flex-col-reverse max-[390px]:gap-2">
            <div className="flex gap-6 max-[390px]:w-full max-[390px]:justify-between" role="tablist">
              {(['chart', 'measure'] as const).map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`eyebrow -mb-px min-h-11 border-b transition-colors ${tab === t ? 'border-ink' : 'border-transparent text-taupe'}`}
                >
                  {t === 'chart' ? 'Measurements' : 'How to measure'}
                </button>
              ))}
            </div>
            <div className="mb-2 flex border border-ink/20 p-0.5" role="group" aria-label="Units">
              {(['cm', 'in'] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  aria-pressed={unit === u}
                  className={`eyebrow min-w-10 py-2 !text-xs transition-colors ${unit === u ? 'bg-ink text-ivory' : ''}`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {tab === 'chart' ? (
            <>
              <div className="-mx-6 mt-6 overflow-x-auto px-6">
                <table className="tabular w-full min-w-[520px] text-sm">
                  <caption className="sr-only">Finished garment measurements in {unit}</caption>
                  <thead>
                    <tr className="text-left">
                      <th className="eyebrow py-3 pr-4 font-medium text-taupe">Garment, {unit}</th>
                      {sizes.map((s) => (
                        <th key={s} className="py-3 text-center">
                          <button
                            onClick={() => onSelect(s)}
                            className={`eyebrow h-8 w-11 transition-colors ${selected === s ? 'bg-ink text-ivory' : 'hover:bg-bone'}`}
                            aria-pressed={selected === s}
                          >
                            {s}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {garmentRows.map((r) => (
                      <tr key={r.name} className="border-t border-ink/10">
                        <th scope="row" className="py-3 pr-4 text-left font-normal">
                          {r.name}
                          <span className="block text-[11px] text-taupe">{r.how}</span>
                        </th>
                        {sizes.map((s) => (
                          <td key={s} className={`py-3 text-center ${selected === s ? 'bg-bone/70 font-medium' : ''}`}>
                            {fmt(r.values[s], unit)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {fitRow?.range && (
                      <tr className="border-t border-ink/10 text-taupe">
                        <th scope="row" className="py-3 pr-4 text-left font-normal">
                          Fits body chest
                          <span className="block text-[11px]">Approximate, for the intended relaxed fit</span>
                        </th>
                        {sizes.map((s) => (
                          <td key={s} className={`py-3 text-center text-xs ${selected === s ? 'bg-bone/70 text-ink' : ''}`}>
                            {fmt(fitRow.range![s][0], unit)}–{fmt(fitRow.range![s][1], unit)}
                          </td>
                        ))}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-xs text-taupe">
                Garments measured flat, after finishing. Flat widths are half the circumference. Allow ±1 cm.
              </p>
            </>
          ) : (
            <ol className="mt-6 space-y-5 text-sm leading-relaxed">
              {[
                ['Chest', 'Measure around the fullest part of your chest, under the arms, keeping the tape level and relaxed.'],
                ['Compare a favourite', 'Lay a top you love flat and measure straight across, 2.5 cm below the armholes. Compare it with “Chest (flat)”.'],
                ['Length', 'From the highest point of the shoulder, beside the collar, straight down to the hem.'],
                ['Sleeve', 'From the shoulder seam along the outside of the arm to the end of the cuff.'],
              ].map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[2rem_1fr] gap-2">
                  <span className="serif text-xl italic text-taupe">{i + 1}</span>
                  <span>
                    <span className="font-medium">{t}.</span> {d}
                  </span>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-10 bg-paper p-6">
            <p className="eyebrow">Find your size</p>
            <p className="mt-2 text-sm text-taupe">Enter your body chest measurement and we’ll suggest a size for the intended fit.</p>
            <div className="mt-4 flex gap-2">
              <label htmlFor="advisor-chest" className="sr-only">
                Chest measurement in {unit}
              </label>
              <input
                id="advisor-chest"
                inputMode="decimal"
                placeholder={unit === 'cm' ? 'e.g. 100' : 'e.g. 39'}
                value={chest}
                onChange={(e) => setChest(e.target.value.replace(/[^0-9.]/g, ''))}
                onBlur={advise}
                className="field max-w-[160px] bg-ivory"
              />
              <span className="eyebrow flex items-center px-2 text-taupe">{unit}</span>
            </div>
            {rec && (
              <div className="mt-4 text-sm" aria-live="polite">
                {rec.size && sizes.includes(rec.size) ? (
                  <div className="flex flex-wrap items-center gap-4">
                    <p>
                      We suggest <span className="serif text-2xl">{rec.size}</span>
                      {rec.closer && <span className="text-taupe"> — or {rec.closer} for a closer fit.</span>}
                    </p>
                    <button
                      onClick={() => {
                        advise()
                        onSelect(rec.size!)
                        onClose()
                      }}
                      className="btn btn-ink h-10 px-5"
                    >
                      Select {rec.size}
                    </button>
                  </div>
                ) : (
                  <p className="text-taupe">
                    We can’t suggest an offered size for this measurement. Contact client care for help.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
