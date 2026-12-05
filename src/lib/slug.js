const MAX_LENGTH = 32
const MAX_WORDS = 4

const SKIP = new Set(('a ad al alla allo ai agli alle con da dal dalla de dei del della delle di e ed gli i il in la le lo ' +
  'mia mio mie miei nostri nostro nostra per su sul sulla tra un una uno come the of for to and on my our an').split(' '))

export const shortSlug = slug => {
  const words = slug.toLowerCase().split('-').filter(Boolean)
  const meaningful = words.filter(w => !SKIP.has(w))
  const picked = []
  for (const word of meaningful.length ? meaningful : words) {
    if (picked.length === MAX_WORDS || [...picked, word].join('-').length > MAX_LENGTH) break
    picked.push(word)
  }
  return picked.join('-') || slug.slice(0, MAX_LENGTH)
}

export const shortSlugs = posts => {
  const taken = new Set()
  const map = new Map()
  const oldestFirst = [...posts].sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt))
  for (const { slug } of oldestFirst) {
    const base = shortSlug(slug)
    let candidate = base
    for (let n = 2; taken.has(candidate); n++) candidate = `${base}-${n}`
    taken.add(candidate)
    map.set(slug, candidate)
  }
  return map
}
