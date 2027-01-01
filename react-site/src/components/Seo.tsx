import { useEffect } from 'react'

type SeoProps = {
  title: string
  description: string
  path: string
  keywords?: string
  type?: 'website' | 'article'
  jsonLd?: Record<string, unknown>
}

const SITE_URL = 'https://koura.top'
const OG_IMAGE = `${SITE_URL}/assets/img/og.png`

const DEFAULT_KEYWORDS_AR =
  'شركة برمجة في مصر, تصميم مواقع في مصر, تطوير تطبيقات, برمجة أنظمة مخصصة, متاجر إلكترونية, منصة تعليمية, برنامج إدارة جيم, Qoura, KOURA, تصميم UI/UX'
const DEFAULT_KEYWORDS_EN =
  'software company Egypt, web development Egypt, mobile app development, custom software, UI UX design, gym management software, Qoura, KOURA'

function buildAlternates(path: string) {
  const normalized = path.endsWith('/') ? path : `${path}/`
  const isEn = normalized.startsWith('/en/')
  const arPath = isEn ? normalized.replace(/^\/en\//, '/ar/') : normalized
  const enPath = isEn ? normalized : normalized.replace(/^\/ar\//, '/en/')
  return {
    canonical: `${SITE_URL}${normalized}`,
    arUrl: `${SITE_URL}${arPath}`,
    enUrl: `${SITE_URL}${enPath}`,
    isEn,
  }
}

function buildBreadcrumb(path: string, title: string, isEn: boolean) {
  const parts = path.split('/').filter(Boolean)
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: isEn ? 'Home' : 'الرئيسية',
      item: `${SITE_URL}/${isEn ? 'en' : 'ar'}/`,
    },
  ]
  if (parts.length > 1) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: title.split('|')[0].trim(),
      item: `${SITE_URL}${path.endsWith('/') ? path : `${path}/`}`,
    })
  }
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }
}

function buildGraph(input: {
  path: string
  title: string
  description: string
  type: 'website' | 'article'
  jsonLd?: Record<string, unknown>
  isEn: boolean
  canonical: string
}) {
  const { path, title, description, type, jsonLd, isEn, canonical } = input
  return [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'KOURA',
        alternateName: 'قوره للبرمجيات',
        url: SITE_URL,
        logo: `${SITE_URL}/icons/icon-512.png`,
        image: OG_IMAGE,
        telephone: '+201145237482',
        email: 'koura.software@gmail.com',
        areaServed: 'EG',
        sameAs: [
          'https://www.facebook.com/share/1Dnbn1jvce/',
          'https://www.linkedin.com/in/mohmed-koura-56662b423',
          'https://www.instagram.com/kourasoftware',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'KOURA',
        inLanguage: isEn ? 'en' : 'ar',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildBreadcrumb(path, title, isEn),
      jsonLd ?? {
        '@type': type === 'article' ? 'Article' : 'WebPage',
        name: title,
        description,
        url: canonical,
        inLanguage: isEn ? 'en' : 'ar',
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
    ]
}

export function Seo({
  title,
  description,
  path,
  keywords,
  type = 'website',
  jsonLd,
}: SeoProps) {
  const { canonical, arUrl, isEn } = buildAlternates(path)

  useEffect(() => {
    // Prerendered pages carry any SEO override the admin saved for this route.
    const override = (window as unknown as { __KOURA_SEO__?: { title?: string; description?: string } }).__KOURA_SEO__
    const finalTitle = override?.title || title
    const finalDescription = override?.description || description
    document.title = finalTitle

    const setMeta = (name: string, content: string) => {
      let element = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute('name', name)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
    }

    const setProperty = (property: string, content: string) => {
      let element = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute('property', property)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
    }

    const setLink = (rel: string, href: string, hreflang?: string) => {
      const selector = hreflang
        ? `link[rel="${rel}"][hreflang="${hreflang}"]`
        : `link[rel="${rel}"]:not([hreflang])`
      let element = document.querySelector<HTMLLinkElement>(selector)
      if (!element) {
        element = document.createElement('link')
        element.setAttribute('rel', rel)
        if (hreflang) element.setAttribute('hreflang', hreflang)
        document.head.appendChild(element)
      }
      element.setAttribute('href', href)
    }

    setMeta('description', finalDescription)
    setMeta('keywords', keywords ?? (isEn ? DEFAULT_KEYWORDS_EN : DEFAULT_KEYWORDS_AR))
    setMeta('robots', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1')
    setMeta('theme-color', '#09090d')
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', finalTitle)
    setMeta('twitter:description', finalDescription)
    setMeta('twitter:image', OG_IMAGE)

    setProperty('og:site_name', 'KOURA')
    setProperty('og:title', finalTitle)
    setProperty('og:description', finalDescription)
    setProperty('og:type', type)
    setProperty('og:locale', isEn ? 'en_US' : 'ar_EG')
    setProperty('og:locale:alternate', isEn ? 'ar_EG' : 'en_US')
    setProperty('og:image', OG_IMAGE)
    setProperty('og:image:alt', title)
    setProperty('og:url', canonical)

    setLink('canonical', canonical)
    setLink('alternate', arUrl, 'ar')
    setLink('alternate', arUrl, 'x-default')

  }, [description, keywords, path, title, type])

  const graph = buildGraph({ path, title, description, type, jsonLd, isEn, canonical })

  return (
    <script
      type="application/ld+json"
      data-react-jsonld="true"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) }}
    />
  )
}
