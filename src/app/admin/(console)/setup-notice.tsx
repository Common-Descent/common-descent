export function SetupNotice() {
  const steps = [
    {
      title: 'Add your Supabase keys',
      body: (
        <>
          Copy <code>.env.example</code> to <code>.env.local</code> and fill in{' '}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> and <code>SUPABASE_SECRET_KEY</code> from Supabase → Project
          Settings → API Keys. Add the same variables in Vercel.
        </>
      ),
    },
    {
      title: 'Create the database',
      body: (
        <>
          In the Supabase SQL editor, run <code>supabase/migrations/20261214000000_init.sql</code>, then{' '}
          <code>supabase/seed.sql</code>.
        </>
      ),
    },
    {
      title: 'Create your admin login',
      body: (
        <>
          In Supabase → Authentication → Users, add a user with a password. Then run:
          <pre className="mt-2 overflow-x-auto rounded-md bg-[var(--viz-plane)] p-3 text-[12px]">
            {`insert into public.admins (user_id, email)\nselect id, email from auth.users where email = 'you@yourdomain.com';`}
          </pre>
        </>
      ),
    },
    { title: 'Restart the dev server', body: <>Then sign in at /admin/login.</> },
  ]
  return (
    <div className="mx-auto max-w-2xl py-10">
      <h1 className="serif text-[34px] leading-none text-ink">Finish setup</h1>
      <p className="mt-3 text-sm text-[var(--viz-ink-2)]">
        The storefront is running on local data. Connect Supabase to start collecting visitors, product views, clicks and
        waitlist signups.
      </p>
      <ol className="mt-8 space-y-4">
        {steps.map((s, i) => (
          <li key={s.title} className="admin-card flex gap-4 p-5 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] text-white">
              {i + 1}
            </span>
            <div className="min-w-0 [&_code]:rounded [&_code]:bg-[var(--viz-plane)] [&_code]:px-1 [&_code]:text-[12px]">
              <p className="font-medium text-ink">{s.title}</p>
              <div className="mt-1 text-[var(--viz-ink-2)]">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
