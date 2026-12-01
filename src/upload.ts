// The files a user uploads: the limits of the APIs, and the save of a record with a
// file that may fail on its own.

/** The largest file the APIs take (applications-api, programmes-api): 5 MB */
export const MAX_UPLOAD_MB = 5
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024

/** The file is larger than `maxBytes` (default: the limit of the APIs) */
export function isFileTooLarge(file: { size: number }, maxBytes = MAX_UPLOAD_BYTES): boolean {
  return file.size > maxBytes
}

/** The name of the file ends in one of `extensions` (`.pdf`, ...), whatever the case */
export function hasAllowedExtension(file: { name: string }, extensions: readonly string[]) {
  const dot = file.name.lastIndexOf('.')
  if (dot < 0) return false
  const extension = file.name.slice(dot).toLowerCase()
  return extensions.some((allowed) => allowed.toLowerCase() === extension)
}

/**
 * The entity was saved (POST or PUT succeeded) but a file upload that belongs to it
 * failed. `entity` is the saved record, so the caller can keep its `id` and retry with
 * a PUT instead of creating a second record.
 */
export class PartialSaveError<T = unknown> extends Error {
  entity: T
  override cause: unknown

  constructor(entity: T, cause: unknown) {
    super('The record was saved but its file could not be uploaded')
    this.name = 'PartialSaveError'
    this.entity = entity
    this.cause = cause
  }
}

export function isPartialSaveError(error: unknown): error is PartialSaveError {
  return error instanceof PartialSaveError
}

/**
 * Runs the file uploads of an already saved entity. If one of them fails, the error is
 * wrapped in a PartialSaveError that carries the saved entity.
 */
export async function withPartialSave<T>(entity: T, uploads: () => Promise<T>): Promise<T> {
  try {
    return await uploads()
  } catch (error) {
    throw new PartialSaveError(entity, error)
  }
}

/**
 * Create or update with a safe retry. While `data.id` is empty it creates; after the
 * record was saved but its file upload failed, the id is written to `data`, so the next
 * call updates the same record instead of creating a duplicate.
 *
 * Returns the saved entity, or `null` when only the file upload failed (the record
 * itself is saved). Any other error is thrown as it is.
 */
export async function saveOrRetry<T extends { id?: number | string }>(
  data: { id?: number | string },
  create: () => Promise<T>,
  update: (id: number | string) => Promise<T>
): Promise<T | null> {
  try {
    return data.id ? await update(data.id) : await create()
  } catch (error) {
    if (isPartialSaveError(error)) {
      const id = (error.entity as T).id
      if (id !== undefined) data.id = id
      return null
    }
    throw error
  }
}
