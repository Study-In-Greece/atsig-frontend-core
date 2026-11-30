import { useQuasar } from 'quasar'
import { ref } from 'vue'

/**
 * A file in a preview dialog (an iframe), or in a new tab on a phone. `openFile`: a URL
 * (e.g. a signed storage URL); `openBlob`: a file of the browser (its object URL is
 * revoked when another opens, or a minute after a new tab opened it).
 */
export function useFilePreview() {
  const $q = useQuasar()
  const previewDialog = ref(false)
  const iframeUrl = ref<string | null>(null)
  const activeBlobUrl = ref<string | null>(null)

  function openFile(url: string) {
    if ($q.platform.is.mobile) {
      // A signed storage URL: the new tab gets no access to this page
      window.open(url, '_blank', 'noopener')
    } else {
      iframeUrl.value = url
      previewDialog.value = true
    }
  }

  function closePreview() {
    previewDialog.value = false
    iframeUrl.value = null
  }

  function openBlob(blob: Blob | File) {
    cleanup()

    const url = URL.createObjectURL(blob)
    activeBlobUrl.value = url

    if ($q.platform.is.mobile) {
      window.open(url, '_blank')
      setTimeout(() => cleanup(), 60000)
    } else {
      iframeUrl.value = url
      previewDialog.value = true
    }
  }

  function cleanup() {
    if (activeBlobUrl.value) {
      URL.revokeObjectURL(activeBlobUrl.value)
      activeBlobUrl.value = null
    }
    iframeUrl.value = null
  }

  return { previewDialog, iframeUrl, openFile, closePreview, openBlob }
}
