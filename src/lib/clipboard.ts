export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const textArea = document.createElement('textarea')
      textArea.value = text
      textArea.style.position = 'fixed'
      textArea.style.left = '-9999px'
      document.body.appendChild(textArea)
      textArea.select()
      const succeeded = document.execCommand('copy')
      document.body.removeChild(textArea)
      return succeeded
    } catch {
      return false
    }
  }
}

/**
 * Copies a PNG blob (or a pending blob) to the clipboard. Prefer passing a
 * Promise<Blob>: Safari only allows clipboard.write within the original user
 * gesture, so the ClipboardItem must be constructed before any await.
 */
export async function copyImageToClipboard(blob: Blob | Promise<Blob>): Promise<boolean> {
  try {
    const item = new ClipboardItem({ 'image/png': blob })
    await navigator.clipboard.write([item])
    return true
  } catch {
    // Older Chromium versions reject promise-valued ClipboardItems; retry
    // with the resolved blob.
    try {
      const resolved = await blob
      const item = new ClipboardItem({ 'image/png': resolved })
      await navigator.clipboard.write([item])
      return true
    } catch {
      return false
    }
  }
}
