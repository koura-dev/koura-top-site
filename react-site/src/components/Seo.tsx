import { useEffect } from 'react'

type SeoProps = {
  title: string
  description: string
  path: string
  jsonLd?: Record<string, unknown>
}

export function Seo({ title, description, path, jsonLd }: SeoProps) {
  useEffect(() => {
    document.title = title
    const setMeta = (name: string, content: string) => {
      let element = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute('name', name)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
    }
    setMeta('description', description)
    setMeta('robots', 'index,follow,max-image-preview:large')

    const setProperty = (property: string, content: string) => {
      let element = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute('property', property)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
    }
    setProperty('og:title', title)
    setProperty('og:description', description)
    setProperty('og:type', 'website')
    setProperty('og:locale', 'ar_EG')
    setProperty('og:image', 'https://koura.top/assets/img/og.png')
    setProperty('og:url', `https://koura.top${path}`)

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', `https://koura.top${path}`)

    if (jsonLd) {
      let script = document.querySelector<HTMLScriptElement>('script[data-react-jsonld]')
      if (!script) {
        script = document.createElement('script')
        script.type = 'application/ld+json'
        script.setAttribute('data-react-jsonld', 'true')
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(jsonLd)
    }
  }, [description, jsonLd, path, title])

  return null
}
