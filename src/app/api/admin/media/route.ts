import sharp from 'sharp'
import { requireAdmin } from '@/lib/admin/auth'

export async function POST(request: Request) {
  if (!request.headers.get('origin') || new URL(request.headers.get('origin')!).host !== request.headers.get('host'))
    return new Response(null, { status: 403 })
  const { supabase } = await requireAdmin()
  const length = Number(request.headers.get('content-length'))
  if (!length || length > 12 * 1024 * 1024) return new Response('Select a photo under 12 MB.', { status: 413 })
  const input = await request.arrayBuffer()
  let photo
  try {
    const img = sharp(input, { limitInputPixels: 50000000 })
    const meta = await img.metadata()
    if (!['jpeg', 'png', 'webp'].includes(meta.format) || (meta.pages ?? 1) > 1) throw Error()
    photo = await img
      .rotate()
      .resize(2200, 2600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer({ resolveWithObject: true })
  } catch {
    return new Response('Choose a valid JPEG, PNG or WebP up to 50 megapixels.', { status: 400 })
  }
  if (photo.data.length > 2097152) return new Response('Please reduce the image dimensions.', { status: 413 })
  const { data, error } = await supabase
    .from('product_media')
    .insert({ content: '\\x' + photo.data.toString('hex'), width: photo.info.width, height: photo.info.height })
    .select('id,width,height')
    .single()
  if (error) return new Response(error.message, { status: 500 })
  return Response.json({ src: '/media/' + data.id, width: data.width, height: data.height })
}
