import { describe, expect, it } from 'vitest'

import { isImageUrl } from '../src/ui/previewKind'

describe('isImageUrl', () => {
  it('is true for the images of the storage', () => {
    expect(isImageUrl('https://files.example/applications/1/docs/abc123.jpg')).toBe(true)
    expect(isImageUrl('https://files.example/applicants/u/photo.PNG')).toBe(true)
    expect(isImageUrl('https://files.example/a/b/scan.jpeg')).toBe(true)
    expect(isImageUrl('https://files.example/a/b/scan.webp')).toBe(true)
  })

  it('ignores the query of a signed URL', () => {
    expect(isImageUrl('https://files.example/a/b/scan.png?X-Amz-Signature=abc.pdf&x=1')).toBe(true)
    expect(isImageUrl('https://files.example/a/b/doc.pdf?X-Amz-Signature=abc.png')).toBe(false)
    expect(isImageUrl('https://files.example/a/b/scan.png#page=1')).toBe(true)
  })

  it('is false for a document and for a file made in the browser', () => {
    expect(isImageUrl('https://files.example/a/b/doc.pdf')).toBe(false)
    expect(isImageUrl('https://files.example/a/b/file')).toBe(false)
    expect(isImageUrl('blob:https://app.example/6b0d2c1e-0000-4000-8000-000000000000')).toBe(false)
  })

  it('is false for nothing', () => {
    expect(isImageUrl(null)).toBe(false)
    expect(isImageUrl(undefined)).toBe(false)
    expect(isImageUrl('')).toBe(false)
  })
})
