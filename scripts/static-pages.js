import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { shortSlugs } from '../src/lib/slug.js'

const SITE_NAME = 'Veronesi Lorenzo | vlT'

const readJson = (file, key) => {
  if (!existsSync(file)) return []
  const data = JSON.parse(readFileSync(file, 'utf8'))
  return Array.isArray(data) ? data : (data[key] ?? [])
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const safeSegment = s => typeof s === 'string' && /^[\w.-]+$/.test(s) && s !== '.' && s !== '..'

const render = (template, { title, description, image, url, type }) => {
  const tags = [
    description && `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    description && `<meta property="og:description" content="${esc(description)}" />`,
    url && `<meta property="og:url" content="${esc(url)}" />`,
    url && `<link rel="canonical" href="${esc(url)}" />`,
    image && `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
  ].filter(Boolean).join('\n  ')
  return template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace('</head>', () => `  ${tags}\n</head>`)
}

export default function staticPages() {
  let outDir
  let base
  let publicDir
  return {
    name: 'vlt-static-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
      base = config.base
      publicDir = config.publicDir
    },
    closeBundle() {
      const index = join(outDir, 'index.html')
      if (!existsSync(index)) return
      const template = readFileSync(index, 'utf8')
      const repos = readJson(join(publicDir, 'projects.json'), 'repos')
      const posts = readJson(join(publicDir, 'posts.json'), 'posts')
      const site = repos.find(r => r.name === 'vlt-website')?.pagesUrl
      const absolute = path => site ? new URL(`${base}${path}/`.replace(/^\//, ''), site.replace(/\/?$/, '/')).href : null

      const write = (path, meta) => {
        const dir = join(outDir, path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), render(template, { type: 'website', ...meta, url: absolute(path) }))
      }

      write('about', { title: `About Me | vlT` })
      write('vlt', { title: `About vlT | vlT` })
      write('online', { title: `Portals | vlT` })
      write('projects', { title: `Projects | vlT` })
      write('blog', { title: `Blog | vlT` })

      for (const repo of repos) {
        if (!safeSegment(repo.name)) continue
        write(`projects/${repo.name}`, {
          title: `${repo.name} | vlT`,
          description: repo.description,
          image: /^https:\/\//.test(repo.readmeImage ?? '') ? repo.readmeImage : null,
        })
      }

      const slugs = shortSlugs(posts)
      for (const post of posts) {
        const slug = slugs.get(post.slug)
        if (!safeSegment(slug)) continue
        write(`blog/${slug}`, {
          type: 'article',
          title: `${post.title} | vlT`,
          description: post.brief,
          image: post.coverImage?.url,
        })
      }

      writeFileSync(join(outDir, '404.html'), template)
    },
  }
}
