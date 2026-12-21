import { useEffect, useRef, useState } from 'react'
import '../css/online.css'
import NxgetLogo from './NxgetLogo.jsx'
import PmxLogo from './PmxLogo.jsx'
import NexthLogo from './NexthLogo.jsx'
import ExamgridLogo from './ExamgridLogo.jsx'
import StadiaUnlockLogo from './StadiaUnlockLogo.jsx'
import { siteLabel } from './SitePill.jsx'
import { useReveal } from '../lib/useReveal.js'
import { useText } from '../lib/uiText.js'
import { prefersReducedMotion } from '../lib/intro.js'
import { FiArrowUpRight, FiLock } from 'react-icons/fi'

const REPLAY_AFTER = 2800

const SITES = [
  {
    id: 'nxget',
    url: 'https://nxget.it',
    accent: '#b23b3f',
    Logo: ({ n }) => <NxgetLogo key={n} stacked animated />,
  },
  {
    id: 'pmxtools',
    url: 'https://pmxtools.it',
    accent: '#e57000',
    Logo: ({ n }) => <PmxLogo key={n} className="online-pmx" speed={0.6} />,
  },
  {
    id: 'nexhub',
    url: 'https://vlt-vl.github.io/nex-tech-hub/',
    accent: '#5b5bd6',
    restricted: true,
    Logo: ({ n }) => <NexthLogo key={n} iconSize={72} />,
  },
  {
    id: 'examgrid',
    url: 'https://vlt-vl.github.io/examgrid/',
    accent: '#b23b3f',
    restricted: true,
    Logo: ({ n }) => <ExamgridLogo key={n} className="al-lg" />,
  },
  {
    id: 'stadia',
    url: 'https://vlt-vl.github.io/stadia-unlock/',
    accent: '#f13f54',
    Logo: ({ n }) => <StadiaUnlockLogo key={n} layout="stacked" size="large" />,
  },
]

const OnlineCard = ({ site, index }) => {
  const { t } = useText()
  const ref = useRef(null)
  const last = useRef(0)
  const [seen, setSeen] = useState(false)
  const [n, setN] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node || seen) return undefined
    let timer
    const show = () => { last.current = performance.now(); setSeen(true) }
    const arm = () => {
      if (!node.classList.contains('is-in')) return false
      clearTimeout(timer)
      timer = setTimeout(show, ((index % 2) * 0.18 + 0.55) * 1000)
      return true
    }
    if (prefersReducedMotion() || !('MutationObserver' in window)) { show(); return undefined }
    const mo = new MutationObserver(() => { if (arm()) mo.disconnect() })
    if (arm()) return () => clearTimeout(timer)
    mo.observe(node, { attributes: true, attributeFilter: ['class'] })
    return () => { mo.disconnect(); clearTimeout(timer) }
  }, [seen, index])

  const replay = () => {
    if (!seen || prefersReducedMotion()) return
    const now = performance.now()
    if (now - last.current < REPLAY_AFTER) return
    last.current = now
    setN(v => v + 1)
  }

  const onMove = e => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <a
      ref={ref}
      className="online-card"
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ '--card-accent': site.accent, '--i': (index % 2) + 1 }}
      data-reveal
      onPointerEnter={replay}
      onFocus={replay}
      onPointerMove={onMove}
      aria-label={`${t('common.openSite')}: ${siteLabel(site.url)}${site.restricted ? ` (${t('online.private')})` : ''}`}
    >
      {site.restricted && (
        <span className="online-private">
          <FiLock aria-hidden="true" />
          {t('online.private')}
        </span>
      )}
      <div className="online-stage">
        <div className="online-logo" aria-hidden="true">{seen && <site.Logo n={n} />}</div>
      </div>
      <div className="online-body">
        <span className="online-kind">{t(`online.${site.id}.kind`)}</span>
        <h3 className="online-name">{t(`online.${site.id}.name`)}</h3>
        <p className="online-desc">{t(`online.${site.id}.desc`)}</p>
        <span className="online-link">
          <span className="online-url">{siteLabel(site.url)}</span>
          <FiArrowUpRight className="online-arrow" aria-hidden="true" />
        </span>
      </div>
    </a>
  )
}

const OnlineView = () => {
  const { t } = useText()
  const rootRef = useReveal()

  return (
    <div className="projects online" ref={rootRef}>
      <section className="projects-intro" data-reveal>
        <span className="section-eyebrow">{t('online.eyebrow')}</span>
        <h2 className="projects-title">{t('online.title')}</h2>
        <p className="projects-sub">{t('online.sub')}</p>
      </section>
      <div className="online-wrap">
        <div className="online-grid">
          {SITES.map((s, i) => <OnlineCard key={s.id} site={s} index={i} />)}
        </div>
      </div>
    </div>
  )
}

export default OnlineView
