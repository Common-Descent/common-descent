import { z } from 'zod'
export const editorialSchema = z.object({
  category: z.string().trim().min(1).max(80),
  summary: z.string().trim().min(1).max(600),
  story: z.string().trim().max(6000),
  fit: z.string().trim().max(600),
  fabric: z.string().trim().max(600),
  care: z.string().trim().max(1000),
  images: z
    .array(
      z.object({
        src: z.string().regex(/^\/media\/[a-f0-9-]{36}$/),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        label: z.string().trim().min(1).max(64),
        alt: z.string().trim().min(1).max(300),
      }),
    )
    .max(16),
})
export type Editorial = z.infer<typeof editorialSchema>
