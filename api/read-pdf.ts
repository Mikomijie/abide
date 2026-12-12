import { extractText, getDocumentProxy } from 'unpdf'
import { z } from 'zod'
import { Problem, route } from '../server/http.js'

/*
 * POST /api/read-pdf: a PDF in, its text out. No AI. It runs here so a phone
 * does not have to download a PDF reader of more than 1MB. Nothing is stored.
 */

// Vercel accepts 4.5MB a request, and base64 adds a third: about 3MB of PDF.
const MAX = 4_200_000
const MAX_PAGES = 60
const body = z.object({ pdf: z.string().max(MAX).regex(/^[A-Za-z0-9+/]+=*$/) })

export const POST = route(MAX + 1000, async (input) => {
  const parsed = body.safeParse(input)
  if (!parsed.success) throw new Problem('bad_request', 400)
  const bytes = Buffer.from(parsed.data.pdf, 'base64')
  if (bytes.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Problem('unreadable', 422)

  let pages: string[]
  try {
    const document = await getDocumentProxy(new Uint8Array(bytes))
    if (document.numPages > MAX_PAGES) throw new Problem('too_long', 413)
    pages = (await extractText(document)).text
  } catch (error) {
    throw error instanceof Problem ? error : new Problem('unreadable', 422)
  }
  const text = pages
    .map((p) => p.trim())
    .join('\n\n')
    .trim()
  // A scanned PDF has pictures of words, not words.
  if (text.length < 20) throw new Problem('unreadable', 422)
  return { text: text.slice(0, 60_000) }
})
