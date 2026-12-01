import { describe, expect, it } from 'vitest'
import {
  hasAllowedExtension,
  isFileTooLarge,
  isPartialSaveError,
  MAX_UPLOAD_BYTES,
  PartialSaveError,
  saveOrRetry,
  withPartialSave,
} from '../src/upload'

describe('isFileTooLarge', () => {
  it('the limit of the APIs: 5 MB is allowed, one byte more is not', () => {
    expect(MAX_UPLOAD_BYTES).toBe(5 * 1024 * 1024)
    expect(isFileTooLarge({ size: MAX_UPLOAD_BYTES })).toBe(false)
    expect(isFileTooLarge({ size: MAX_UPLOAD_BYTES + 1 })).toBe(true)
    expect(isFileTooLarge({ size: 11 }, 10)).toBe(true)
  })
})

describe('hasAllowedExtension', () => {
  const pdf = ['.pdf']
  it('by the end of the name, whatever its case', () => {
    expect(hasAllowedExtension({ name: 'call.pdf' }, pdf)).toBe(true)
    expect(hasAllowedExtension({ name: 'CALL.PDF' }, pdf)).toBe(true)
    expect(hasAllowedExtension({ name: 'call.pdf.exe' }, pdf)).toBe(false)
    expect(hasAllowedExtension({ name: 'call' }, pdf)).toBe(false)
    expect(hasAllowedExtension({ name: 'photo.JPG' }, ['.pdf', '.jpg'])).toBe(true)
  })
})

describe('withPartialSave', () => {
  it('the uploads of a saved record: their result, or a PartialSaveError with the record', async () => {
    const saved: { id: number; file?: string } = { id: 1 }
    await expect(withPartialSave(saved, async () => ({ id: 1, file: 'x' }))).resolves.toEqual({
      id: 1,
      file: 'x',
    })
    const cause = new Error('upload')
    const error = await withPartialSave({ id: 7 }, async () => {
      throw cause
    }).catch((e: unknown) => e)
    expect(isPartialSaveError(error)).toBe(true)
    expect((error as PartialSaveError).entity).toEqual({ id: 7 })
    expect((error as PartialSaveError).cause).toBe(cause)
  })
})

describe('saveOrRetry', () => {
  it('creates without an id, updates with one', async () => {
    const calls: string[] = []
    const create = async () => (calls.push('create'), { id: 3 })
    const update = async (id: number | string) => (calls.push(`update ${id}`), { id: Number(id) })
    await expect(saveOrRetry({}, create, update)).resolves.toEqual({ id: 3 })
    await expect(saveOrRetry({ id: 3 }, create, update)).resolves.toEqual({ id: 3 })
    expect(calls).toEqual(['create', 'update 3'])
  })

  it('only the file failed: the id is kept, null, and the next save updates that record', async () => {
    const data: { id?: number | string } = {}
    const calls: string[] = []
    const create = async () => {
      calls.push('create')
      throw new PartialSaveError({ id: 9 }, new Error('upload'))
    }
    const update = async (id: number | string) => (calls.push(`update ${id}`), { id: Number(id) })
    await expect(saveOrRetry(data, create, update)).resolves.toBeNull()
    expect(data.id).toBe(9)
    await expect(saveOrRetry(data, create, update)).resolves.toEqual({ id: 9 })
    expect(calls).toEqual(['create', 'update 9'])
  })

  it('any other error is thrown as it is (nothing kept)', async () => {
    const data: { id?: number | string } = {}
    const failure = new Error('400')
    await expect(
      saveOrRetry(
        data,
        async () => {
          throw failure
        },
        async () => ({ id: 1 })
      )
    ).rejects.toBe(failure)
    expect(data.id).toBeUndefined()
  })
})
