'use client'
import { useState } from 'react'
import { Select } from '@/components/select'
import type { Message } from '@/lib/drop-email'

export function Preview({
  messages,
  confirmationCount,
}: {
  messages: (Message & { label: string })[]
  confirmationCount: number
}) {
  const [index, setIndex] = useState(0)
  const [view, setView] = useState('Desktop')
  const message = messages[index]
  return (
    <>
      <h1 className="text-2xl font-medium">Drop emails</h1>
      <p className="my-3 text-sm">
        New signups receive one confirmation. Release emails are drafts. No follow-ups are scheduled.
      </p>
      <div className="admin-card p-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label className="grid min-w-0 gap-1 text-xs">
            Email
            <Select className="admin-input" value={index} onChange={(e) => setIndex(Number(e.target.value))}>
              {['Signup confirmation', 'Drafts'].map((group, i) => (
                <optgroup key={group} label={group}>
                  {messages.map(
                    ({ label }, j) =>
                      j < confirmationCount === (i === 0) && (
                        <option key={j} value={j}>
                          {label}
                        </option>
                      ),
                  )}
                </optgroup>
              ))}
            </Select>
          </label>
          <div className="flex gap-1" role="group" aria-label="Email preview">
            {['Desktop', 'Mobile', 'Text'].map((mode) => (
              <button
                key={mode}
                aria-pressed={mode === view}
                onClick={() => setView(mode)}
                className="rounded px-3 py-2 text-sm aria-pressed:bg-ink aria-pressed:text-white"
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-4 text-base font-medium">{message.subject}</p>
        <p className="my-2 text-xs">
          {index < confirmationCount ? 'Confirmation · Sample data' : 'Draft only'} · Links disabled in preview
        </p>
        {view === 'Text' ? (
          <pre className="whitespace-pre-wrap wrap-anywhere text-sm">{message.text}</pre>
        ) : (
          <iframe
            key={index}
            sandbox=""
            title="Email preview"
            className={`pointer-events-none mx-auto block w-full ${view === 'Mobile' ? 'max-w-[390px]' : ''}`}
            height={1140}
            srcDoc={message.html}
          />
        )}
      </div>
    </>
  )
}
