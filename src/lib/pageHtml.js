const revealBlocks = root => {
  ;[...root.children].forEach((el, i) => {
    el.setAttribute('data-reveal', 'soon')
    el.style.setProperty('--i', i < 4 ? i : 0)
  })
}

const isImageOnly = el => el?.tagName === 'P' && el.querySelector('img') && !el.textContent.trim()
const isTitle = el => el?.tagName === 'H1' || el?.querySelector(':scope > h1')

const stripHeader = root => {
  const first = root.firstElementChild
  const rule = root.querySelector(':scope > hr')
  if (first?.getAttribute('align') === 'center' && rule) {
    while (root.firstElementChild !== rule) root.firstElementChild.remove()
    rule.remove()
    return
  }
  while (isImageOnly(root.firstElementChild)) root.firstElementChild.remove()
  if (isTitle(root.firstElementChild)) root.firstElementChild.remove()
}

const parse = html => new DOMParser().parseFromString(html, 'text/html').body

export const readmeBlocks = html => {
  const body = parse(html)
  const root = body.querySelector('article') ?? body
  stripHeader(root)
  revealBlocks(root)
  return body.innerHTML
}

export const postBlocks = html => {
  const body = parse(html)
  body.querySelectorAll('img').forEach(img => {
    if (!/^(https?:|data:)/.test(img.getAttribute('src') ?? '')) img.remove()
  })
  revealBlocks(body)
  return body.innerHTML
}
