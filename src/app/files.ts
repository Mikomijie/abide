/* Turns a chosen file into something small enough to send. */

const MAX_PDF = 3_000_000
const LONGEST_SIDE = 1600

async function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error ?? new Error('read failed'))
    reader.readAsDataURL(blob)
  })
}

/** The PDF without its data: prefix, or null when it is too big to send. */
export async function readPdfFile(file: File): Promise<string | null> {
  if (file.size > MAX_PDF) return null
  const url = await base64(file)
  return url.slice(url.indexOf(',') + 1)
}

/** Shrinks a phone photo to a small JPEG, so it costs little data. Throws when it is not a picture. */
export async function shrinkPhoto(file: File): Promise<string> {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(picture.width * scale)
  canvas.height = Math.round(picture.height * scale)
  canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}
