import { useSyncExternalStore } from 'react'
import { shortSlug, shortSlugs } from './slug.js'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const listeners = new Set()
const emit = () => listeners.forEach(l => l())

const read = () => {
  const path = window.location.pathname
  const local = BASE && path.startsWith(BASE) ? path.slice(BASE.length) : path
  return local.replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/'
}

const restore = y => {
  let tries = 0
  const step = () => {
    window.scrollTo({ top: y, behavior: 'instant' })
    if (Math.abs(window.scrollY - y) > 2 && tries++ < 90) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
window.addEventListener('popstate', e => { emit(); restore(e.state?.y ?? 0) })

const subscribe = l => { listeners.add(l); return () => listeners.delete(l) }

export const urlFor = path => `${BASE}${path}`

export const navigate = path => {
  if (path !== read()) {
    window.history.replaceState({ ...window.history.state, y: window.scrollY }, '')
    window.history.pushState({ internal: true }, '', urlFor(path))
    emit()
  }
  window.scrollTo({ top: 0, behavior: 'instant' })
}

export const goBack = fallback => {
  if (window.history.state?.internal) window.history.back()
  else navigate(fallback)
}

export const projectPath = repo => `/projects/${encodeURIComponent(repo.name)}`
let postSlugs = new Map()
export const registerPosts = posts => { postSlugs = shortSlugs(posts) }

export const postPath = post => `/blog/${encodeURIComponent(postSlugs.get(post.slug) ?? shortSlug(post.slug))}`
export const openProject = repo => navigate(projectPath(repo))
export const openPost = post => navigate(postPath(post))

const SECTIONS = { '/': 'home', '/about': 'about', '/vlt': 'vlt', '/projects': 'projects', '/online': 'online', '/blog': 'blog' }

export const pathFor = view => Object.keys(SECTIONS).find(k => SECTIONS[k] === view) ?? '/'

const decode = s => { try { return decodeURIComponent(s) } catch { return s } }

export const useRoute = () => {
  const path = useSyncExternalStore(subscribe, read)
  const detail = path.match(/^\/(projects|blog)\/([^/]+)$/)
  if (detail) return { path, view: detail[1], id: decode(detail[2]) }
  return { path, view: SECTIONS[path] ?? 'home', id: null }
}
