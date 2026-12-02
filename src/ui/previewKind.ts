// What a file preview shows: an image is laid out by its size, anything else (a PDF) fills
// the dialog.
const IMAGE_EXTENSION = /\.(png|jpe?g|gif|webp|bmp|svg|avif)$/i

/**
 * Whether the URL is of an image, from the end of its path (the query of a signed URL is
 * ignored). The storage keys end with the extension of the file, the `blob:` URL of a file
 * made in the browser (the PDF of an application) has none: that one is a document.
 */
export function isImageUrl(url: string | null | undefined): boolean {
  if (!url) return false
  try {
    return IMAGE_EXTENSION.test(new URL(url, 'http://localhost').pathname)
  } catch {
    return false
  }
}
