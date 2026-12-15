'use client'
import { Select } from '@/components/select'
import Image from 'next/image'
import { useState, useTransition } from 'react'
import { updateProduct, type FormState } from '@/app/admin/actions'
import { getContent, SIZES, type ProductImage } from '@/content/products'
import type { ProductRow } from '@/lib/admin/data'
export type EditableProduct = ProductRow

export function ProductEditor({ product: p }: { product?: ProductRow }) {
  const seed = p && getContent(p.slug)
  const e = p?.editorial
  const [images, setImages] = useState<ProductImage[]>(e?.images ?? [])
  const [busy, setBusy] = useState(false)
  const [pending, start] = useTransition()
  const [state, setState] = useState<FormState>({})
  const units = Object.values(p?.inventory ?? {}).reduce((a, b) => a + b, 0)
  async function upload(files: File[]) {
    setBusy(true)
    setState({})
    try {
      for (const file of files) {
        const res = await fetch('/api/admin/media', { method: 'POST', body: file })
        if (res.redirected) throw Error('Sign in again before uploading.')
        if (!res.ok) throw Error(await res.text())
        const img = await res.json()
        setImages((prev) => [...prev, { ...img, alt: '', label: prev.length ? 'Detail' : 'Front' }])
      }
    } catch (err) {
      setState({ error: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setBusy(false)
    }
  }
  function field(name: string, label: string, value?: string | number, area = false, required = true) {
    return (
      <label className="admin-label">
        {label}
        {area ? (
          <textarea className="admin-input mt-1" rows={3} name={name} defaultValue={value} required={required} />
        ) : (
          <input
            name={name}
            className="admin-input mt-1"
            required={required}
            readOnly={!!p && name === 'slug'}
            defaultValue={value}
          />
        )}
      </label>
    )
  }
  return (
    <form
      key={p?.updated_at}
      onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const data = new FormData(form)
        start(async () => {
          const result = await updateProduct({}, data)
          setState(result)
          if (result.ok && !p) {
            form.reset()
            setImages([])
          }
        })
      }}
    >
      <fieldset disabled={pending || busy} className="grid min-w-0 gap-4 text-sm">
        <input type="hidden" name="revision" value={p?.updated_at ?? ''} />
        <label className="admin-label grid gap-1">
          Visibility
          <Select className="admin-input" name="status" defaultValue={p?.status ?? 'archived'}>
            <option value="archived">Draft · hidden</option>
            <option value="waitlist">Coming soon · public</option>
          </Select>
        </label>
        <p>{Object.keys(p?.inventory ?? {}).length ? units + ' units recorded' : 'Stock uncounted'}</p>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((s) => (
            <div key={s}>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="sizes" value={s} defaultChecked={p?.sizes.includes(s) ?? true} />
                {s}
              </label>
              <input
                aria-label={s + ' stock'}
                className="admin-input mt-1"
                name={s}
                type="number"
                min={0}
                max={9999999}
                placeholder="—"
                defaultValue={p?.inventory[s]}
              />
            </div>
          ))}
        </div>
        <p className="text-xs">Check offered sizes. Blank means uncounted. Enter 0 for no stock.</p>
        <details open={!p}>
          <summary className="cursor-pointer font-medium">Product details</summary>
          <div className="mt-4 grid gap-3">
            {field('name', 'Product name', p?.name)}
            {field('slug', 'URL slug · lowercase with hyphens', p?.slug)}
            {field('style_code', 'Style code', p?.style_code)}
            {field('colorway', 'Colour', p?.colorway)}
            {field('category', 'Category', e?.category ?? seed?.category)}
            {field('summary', 'Description', e?.summary ?? seed?.summary, true)}
            {field('story', 'Story', e?.story ?? seed?.story.join('\n'), true, false)}
            {field('fabric', 'Fabric note · replaces material list', e?.fabric, false, false)}
            {field('fit', 'Fit', e?.fit ?? seed?.fit.note, true, false)}
            {field('care', 'Care', e?.care ?? seed?.care.join('\n'), true, false)}
            {field('price', 'Internal price (USD)', (p?.price_cents ?? 0) / 100)}
            {field('sort_order', 'Display order', p?.sort_order ?? 0)}
            <label>
              <input type="checkbox" name="featured" defaultChecked={p?.featured} /> Featured
            </label>
          </div>
        </details>
        <p className="font-medium">Gallery · {images.length || (seed ? 'originals' : 'empty')}</p>
        {seed && <p className="text-xs">Uploading replaces the original gallery. Remove all uploads to restore it.</p>}
        <input type="hidden" name="images" value={JSON.stringify(images)} />
        {images.map((img, i) => (
          <div className="grid gap-2 border-t border-ink/20 pt-3" key={img.src}>
            <Image
              src={img.src + '?preview'}
              alt={img.alt}
              unoptimized
              width={110}
              height={130}
              className="h-28 w-auto"
            />
            {(['alt', 'label'] as const).map((k) => (
              <label key={k}>
                {k === 'alt' ? 'Describe the image' : 'View label'}
                <input
                  required
                  className="admin-input"
                  value={img[k]}
                  onChange={(ev) =>
                    setImages(images.map((item, j) => (i === j ? { ...item, [k]: ev.target.value } : item)))
                  }
                />
              </label>
            ))}
            <div className="flex gap-4">
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = [...images]
                    next.splice(i, 1)
                    next.splice(i - 1, 0, img)
                    setImages(next)
                  }}
                >
                  Move up
                </button>
              )}
              <button type="button" onClick={() => setImages(images.filter((x) => x.src !== img.src))}>
                Remove
              </button>
            </div>
          </div>
        ))}
        <label className="text-xs">
          Add photos · JPEG, PNG or WebP · 12 MB each
          <input
            type="file"
            multiple
            accept="image/jpeg,image/webp,image/png"
            className="mt-2 w-full file:mr-2 file:bg-bone file:p-2"
            onChange={(ev) => {
              void upload(Array.from(ev.target.files ?? []))
              ev.target.value = ''
            }}
          />
        </label>
        <button className="admin-btn bg-ink text-ivory" type="submit">
          {busy ? 'Uploading…' : pending ? 'Saving…' : p ? 'Save changes' : 'Create piece'}
        </button>
        <p role="status" className={state.error ? 'text-oxblood' : ''}>
          {state.error ?? state.message}
        </p>
      </fieldset>
    </form>
  )
}
