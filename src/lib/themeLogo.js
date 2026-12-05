import { useSyncExternalStore } from 'react'

const subscribe = callback => {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

const read = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'

export const useResolvedTheme = () => useSyncExternalStore(subscribe, read)

export const logoFor = (repo, theme) => {
  const fallback = repo.readmeImage
  const html = repo.readmeHtml?.slice(0, 5000)
  if (!fallback || !html) return fallback
  const body = new DOMParser().parseFromString(html, 'text/html').body
  const absolute = src => new URL(src, `https://raw.githubusercontent.com/${repo.full_name}/HEAD/`).href

  const source = body.querySelector('picture')?.querySelector(`source[media*="${theme}"]`)
  if (source && body.querySelector('img')?.closest('picture')) {
    return absolute(source.getAttribute('srcset').split(/[\s,]+/)[0])
  }

  if (fallback.includes('-mode-only')) {
    const match = body.querySelector(`img[src$="#gh-${theme}-mode-only"]`)
    if (match) return absolute(match.getAttribute('src'))
  }

  return fallback
}
