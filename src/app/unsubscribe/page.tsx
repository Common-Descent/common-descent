import { LeaveList } from './leave-list'
export const metadata = { title: 'Email preferences | Common Descent', robots: { index: false, follow: false } }
export default function Page() {
  return (
    <main className="mx-auto max-w-lg px-6 py-24 text-center">
      <h1 className="font-serif text-5xl">Email preferences</h1>
      <LeaveList />
    </main>
  )
}
