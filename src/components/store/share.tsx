'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

export function Share({ title, slug, photo }: { title: string; slug?: string; photo?: string }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')
  const [file, setFile] = useState<File>()
  const asset = photo ?? '/social/' + (slug ?? 'chapter-one') + '-story.jpg'

  async function open() {
    setUrl(new URL(slug ? '/products/' + slug : '/', window.location.origin).href)
    setMessage('')
    modal.current?.showModal()
    if (!navigator.canShare || file) return
    try {
      const res = await fetch(asset)
      if (!res.ok) throw new Error()
      const attachment = new File([await res.blob()], photo ? 'common-descent.webp' : asset.split('/').pop()!, {
        type: photo ? 'image/webp' : 'image/jpeg',
      })
      if (navigator.canShare({ files: [attachment] })) setFile(attachment)
    } catch {
      setMessage('The story image could not load. Try opening Share again.')
    }
  }

  async function share(data: ShareData) {
    try {
      await navigator.share(data)
      modal.current?.close()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError'))
        setMessage('Sharing failed. Use Copy link or Save image.')
    }
  }
  return (
    <>
      <button
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs"
        data-track="share:open"
        onClick={open}
        aria-label={'Share ' + title}
      >
        <svg
          width="17"
          height="19"
          viewBox="0 0 20 22"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <path d="M6 9H2v12h16V9h-4M10 15V1m-5 5 5-5 5 5" />
        </svg>
        Share
      </button>
      <dialog
        ref={modal}
        aria-label="Share this look"
        className="m-auto max-h-[90dvh] w-[min(92vw,420px)] bg-paper p-6 text-left text-neutral-900 backdrop:bg-black/50"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        {url && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="font-serif text-3xl">{title}</p>
              <button className="min-h-11 text-xs underline" onClick={() => modal.current?.close()}>
                Close
              </button>
            </div>
            <Image
              unoptimized
              loading="eager"
              src={asset}
              width={1080}
              height={1920}
              alt={title + ' story preview'}
              className="mx-auto h-[32dvh] w-auto"
            />
            <p className="my-4 text-center text-xs">
              {photo ? 'Collection photograph' : 'Portrait image for Instagram Stories and TikTok'}
            </p>
            <div className="grid divide-y divide-black/10 text-center text-sm [&>*]:py-3.5">
              {file && (
                <button data-track="share:image" onClick={() => share({ files: [file] })}>
                  Share image
                </button>
              )}
              <a href={asset} download data-track="share:save">
                Save image{!photo && ' · 1080 × 1920'}
              </a>
              {typeof navigator.share === 'function' && (
                <button onClick={() => share({ title, url })} data-track="share:native">
                  Share link
                </button>
              )}
              <button
                data-track="share:copy"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url)
                    setMessage('Link copied')
                  } catch {
                    setMessage('Copy this link manually — ' + url)
                  }
                }}
              >
                Copy link
              </button>
              <a
                target="_blank"
                rel="noopener noreferrer"
                data-track="share:x"
                href={
                  'https://twitter.com/intent/tweet?' + new URLSearchParams({ text: title + ' · Common Descent', url })
                }
              >
                Post on X
              </a>
            </div>
            <p role="status" className="break-all text-sm">
              {message}
            </p>
          </div>
        )}
      </dialog>
    </>
  )
}
