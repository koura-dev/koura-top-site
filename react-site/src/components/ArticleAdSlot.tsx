import { useEffect, useRef, useState } from 'react'
import { articleAd, isArticleAdConfigured } from '../config/ads'

const ADSENSE_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'

type Ad = { id: number; title: string; image_url: string; target_url: string }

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

/** The AdSense unit, only when a slot id is configured. */
function AdsenseUnit() {
  const holder = useRef<HTMLDivElement>(null)
  const mobile = useIsMobile()
  const allowed = isArticleAdConfigured() && (!mobile || articleAd.showOnMobile)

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

/**
 * The ad slot inside an article body. Shows the shop's own ad when one is active
 * in the admin, and the AdSense unit under it when a slot id is configured.
 * Renders nothing at all when neither exists, so the article closes up.
 */
export function ArticleAdSlot() {
  const [ad, setAd] = useState<Ad | null>(null)

  useEffect(() => {
    fetch('/api/public/ads')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ads?: Ad[] } | null) => {
        if (data?.ads?.length) setAd(data.ads[0])
      })
      .catch(() => undefined)
  }, [])

  const adsense = isArticleAdConfigured()
  if (!ad && !adsense) return null

  return (
    <div className="article-ads">
      {ad ? (
        <figure className="my-10">
          <a
            href={ad.target_url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="block overflow-hidden rounded-2xl border border-white/10 transition hover:border-orange-400/40"
          >
            <img
              src={ad.image_url}
              alt={ad.title || 'إعلان'}
              loading="lazy"
              className="block h-auto w-full object-cover"
              style={{ aspectRatio: '1200 / 630' }}
            />
          </a>
          <figcaption className="mt-2 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
            إعلان
          </figcaption>
        </figure>
      ) : null}
      <AdsenseUnit />
    </div>
  )
}
