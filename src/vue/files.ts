/** A Blob as a File (e.g. a PDF an API sent), named `customName` or at random */
export function blobToFile(
  blob: Blob,
  fileType: string = 'application/pdf',
  fileExtension: string = 'pdf',
  customName?: string
): File {
  const name = customName || Math.random().toString(36).slice(2, 7)
  return new File([blob], `${name}.${fileExtension}`, { type: fileType })
}

/** The browser saves the file (a link that is clicked and removed) */
export function downloadFileFromBlob(file: File | Blob, fileName?: string) {
  const blobUrl = window.URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = blobUrl
  link.download = fileName || (file instanceof File ? file.name : 'download')
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(blobUrl)
}

/** A URL of the file for an <iframe> (revoke it with URL.revokeObjectURL when done) */
export function getIframeUrlFromBlob(file: File | Blob): string {
  return window.URL.createObjectURL(file)
}
