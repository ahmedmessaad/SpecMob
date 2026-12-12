// lib/share.ts
// Share the current page. navigator.clipboard only exists on HTTPS (or localhost) and can
// be blocked by permissions, so it is never the only path:
//   1. native share sheet (phones)   2. Clipboard API   3. hidden-textarea copy (works on http / LAN)
export type ShareResult = 'shared' | 'copied' | 'failed'

function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    ta.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export async function shareUrl(opts: { url?: string; title?: string } = {}): Promise<ShareResult> {
  const url = opts.url ?? window.location.href

  // Native sheet only on touch devices; on desktop a copied link is what people expect.
  const isTouch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
  if (isTouch && typeof navigator.share === 'function') {
    try {
      await navigator.share({ url, title: opts.title })
      return 'shared'
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return 'failed' // user closed the sheet
      // otherwise fall through to copy
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url)
      return 'copied'
    }
  } catch {
    // fall through
  }

  return legacyCopy(url) ? 'copied' : 'failed'
}
