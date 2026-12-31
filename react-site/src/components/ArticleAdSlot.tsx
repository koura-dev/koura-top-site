import { useEffect, useRef, useState } from 'react'
import { articleAd, isArticleAdConfigured } from '../config/ads'

const ADSENSE_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'

function useIsMobile() {
  const [mobile, setMobile] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia('(max-width: 767px)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return mobile
}

/**
 * One ad slot, rendered only inside an article body. Renders nothing at all
 * unless src/config/ads.ts is filled in.
 */
export function ArticleAdSlot() {
  const holder = useRef<HTMLDivElement>(null)
  const mobile = useIsMobile()
  const configured = isArticleAdConfigured()
  const allowed = configured && (!mobile || articleAd.showOnMobile)

  useEffect(() => {
    if (!allowed || !holder.current) return
    const node = holder.current
    if (articleAd.snippet) {
      node.innerHTML = articleAd.snippet
      node.querySelectorAll('script').forEach((old) => {
        const fresh = document.createElement('script')
        for (const attr of Array.from(old.attributes)) fresh.setAttribute(attr.name, attr.value)
        fresh.text = old.textContent || ''
        old.replaceWith(fresh)
      })
      return
    }
    if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      const script = document.createElement('script')
      script.src = ADSENSE_SRC
      script.async = true
      script.crossOrigin = 'anonymous'
      script.setAttribute('data-ad-client', articleAd.client)
      document.head.appendChild(script)
    }
    const ins = document.createElement('ins')
    ins.className = 'adsbygoogle'
    ins.style.display = 'block'
    ins.setAttribute('data-ad-client', articleAd.client)
    ins.setAttribute('data-ad-slot', articleAd.slot)
    ins.setAttribute('data-ad-format', 'auto')
    ins.setAttribute('data-full-width-responsive', 'true')
    node.appendChild(ins)
    try {
      ;((window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle ||= []).push({})
    } catch {
      /* the network script was blocked; the reserved box simply stays empty */
    }
    return () => {
      node.replaceChildren()
    }
  }, [allowed])

  if (!allowed) return null

  return (
    <div
      className="article-ad my-10 flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]"
      style={{ minHeight: mobile ? articleAd.reservedHeight.mobile : articleAd.reservedHeight.desktop }}
      aria-hidden="true"
      ref={holder}
    />
  )
}
