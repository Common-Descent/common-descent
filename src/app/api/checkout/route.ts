export function POST() {
  return Response.json({ error: 'Chapter One is a preview. Orders are closed.' }, { status: 403 })
}
