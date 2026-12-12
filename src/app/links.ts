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

const YOUTUBE = /^(youtu\.be|((www|m)\.)?youtube\.com)$/
const FACEBOOK = /^(fb\.watch|((www|web|m)\.)?facebook\.com)$/
const ZOOM = /^([a-z0-9-]+\.)?zoom\.us$/

/** A session link is YouTube, Facebook or Zoom. Returns the https address, or null. */
export function sessionLink(text: string): string | null {
  const link = cleanLink(text)
  if (!link) return null
  const url = new URL(link)
  url.protocol = 'https:'
  const ok = [YOUTUBE, FACEBOOK, ZOOM].some((host) => host.test(url.hostname))
  return ok && !url.username && !url.port ? url.href : null
}

/** The address of a small player inside the page: YouTube and Facebook only. No other site is ever framed. */
export function playerFor(link: string): string | null {
  const url = new URL(link)
  const parts = url.pathname.split('/').filter(Boolean)
  if (FACEBOOK.test(url.hostname)) return `https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(url.href)}`
  if (!YOUTUBE.test(url.hostname)) return null
  const id =
    url.hostname === 'youtu.be'
      ? parts[0]
      : (url.searchParams.get('v') ?? (['live', 'shorts', 'embed'].includes(parts[0] ?? '') ? parts[1] : null))
  return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null
}
