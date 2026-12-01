import { useQuasar } from 'quasar'

import { hasAllowedExtension, isFileTooLarge, MAX_UPLOAD_MB } from '../upload'

/** The texts of the app (the core knows no keys of its messages) */
export interface FileUploadMessages {
  /** A file larger than the limit; `size` is the limit, e.g. `5MB` */
  tooLarge: (name: string, size: string) => string
  /** A file of a type that is not accepted */
  wrongType: (name: string) => string
}

export interface UseFileUploadOptions {
  /** Default: the limit of the APIs (5) */
  maxSizeMB?: number
  /** Default: `.pdf`, `.jpg`, `.jpeg`, `.png` */
  allowedExtensions?: readonly string[]
  messages: FileUploadMessages
}

/** What a `q-file` reports in `@rejected` */
export interface RejectedEntry {
  file: File
  failedPropValidation: string
}

/**
 * The limits of a file field: `maxSizeBytes` and `acceptString` for the `max-file-size`
 * and `accept` of a `q-file`, `handleRejected` for its `@rejected` (a message for each
 * file it refused), and `validateFile` for a file chosen in another way.
 */
export function useFileUpload(options: UseFileUploadOptions) {
  const $q = useQuasar()

  const maxSizeMB = options.maxSizeMB ?? MAX_UPLOAD_MB
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  const allowedExtensions = options.allowedExtensions ?? ['.pdf', '.jpg', '.jpeg', '.png']
  const acceptString = allowedExtensions.join(', ')
  const size = `${maxSizeMB}MB`

  const warn = (message: string) => $q.notify({ color: 'negative', icon: 'warning', message })

  function handleRejected(entries: RejectedEntry[]) {
    for (const entry of entries) {
      if (entry.failedPropValidation === 'max-file-size') {
        warn(options.messages.tooLarge(entry.file.name, size))
      } else if (entry.failedPropValidation === 'accept') {
        warn(options.messages.wrongType(entry.file.name))
      }
    }
  }

  /** The file is within the limits; a message for the first one it breaks */
  function validateFile(file: File | null | undefined): boolean {
    if (!file) return false
    if (isFileTooLarge(file, maxSizeBytes)) {
      warn(options.messages.tooLarge(file.name, size))
      return false
    }
    if (!hasAllowedExtension(file, allowedExtensions)) {
      warn(options.messages.wrongType(file.name))
      return false
    }
    return true
  }

  return { maxSizeMB, maxSizeBytes, acceptString, handleRejected, validateFile }
}
