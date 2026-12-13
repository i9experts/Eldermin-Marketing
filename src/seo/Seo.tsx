import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { OG_IMAGE, SITE_URL, pageMeta } from './meta'

/**
 * Keeps <head> in step with the current route after the first load. The first load already has the right
 * tags in its static HTML (scripts/prerender.mjs writes them from the same pageMeta()), so this only matters
 * for in-app navigation and for client-only pages such as /wizard.
 */
export default function Seo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const m = pageMeta(pathname)
    const url = m.path ? `${SITE_URL}${m.path}` : null
    document.title = m.title
    setMeta('name', 'description', m.description)
    setMeta('name', 'robots', m.noindex ? 'noindex, follow' : null)
    setMeta('property', 'og:title', m.title)
    setMeta('property', 'og:description', m.description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', OG_IMAGE)
    setMeta('name', 'twitter:title', m.title)
    setMeta('name', 'twitter:description', m.description)
    setCanonical(url)
    setJsonLd(m.jsonLd)
  }, [pathname])
  return null
}

function setMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (content === null) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(url: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!url) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = url
}

function setJsonLd(items?: object[]) {
  document.head.querySelectorAll('script[data-seo="jsonld"]').forEach((s) => s.remove())
  for (const item of items || []) {
    const s = document.createElement('script')
    s.type = 'application/ld+json'
    s.dataset.seo = 'jsonld'
    s.textContent = JSON.stringify(item)
    document.head.appendChild(s)
  }
}
