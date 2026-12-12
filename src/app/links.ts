/* Recording and live session links. */

/** A tidy https address, or null when it is not one. People often leave out the https part. */
export function cleanLink(text: string): string | null {
  const value = text.trim()
  if (!value) return null
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    return url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}

/** The address of a small player, for the sites that allow one inside another page. */
export function playerFor(link: string): string | null {
  const url = new URL(link)
  const host = url.hostname.replace(/^(www|m)\./, '')
  const parts = url.pathname.split('/').filter(Boolean)
  let id: string | null | undefined = null
  if (host === 'youtu.be') id = parts[0]
  else if (host === 'youtube.com') id = url.searchParams.get('v') ?? (['live', 'shorts', 'embed'].includes(parts[0] ?? '') ? parts[1] : null)
  if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`
  if (host === 'vimeo.com' && /^\d+$/.test(parts[0] ?? '')) return `https://player.vimeo.com/video/${parts[0]}`
  return null
}
