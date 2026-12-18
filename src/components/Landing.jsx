import { useEffect, useRef } from 'react'
import '../css/landing.css'
import { openProject, openPost } from '../lib/router.js'
import { useData } from '../context/DataContext.jsx'
import { useText } from '../lib/uiText.js'
import DashShowcase from './DashShowcase.jsx'
import LandingScene from './LandingScene.jsx'
import SkillsCarousel from './SkillsCarousel.jsx'
import '../css/home2026.css'
import { prefersReducedMotion } from '../lib/intro.js'

const Landing = () => {
  const { t } = useText()
  const rootRef = useRef(null)
  const reduced = useRef(prefersReducedMotion())
  const { fetchPosts } = useData()

  useEffect(() => {
    const root = rootRef.current
    if (!root || reduced.current) return undefined
    let frame = 0
    let ev = null
    const apply = () => {
      frame = 0
      if (!ev) return
      const card = ev.target.closest?.('.sk, .ds-card')
      if (card) {
        const box = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${(ev.clientX - box.left).toFixed(0)}px`)
        card.style.setProperty('--my', `${(ev.clientY - box.top).toFixed(0)}px`)
      }
      ev = null
    }
    const move = e => {
      if (e.pointerType !== 'mouse') return
      ev = e
      if (!frame) frame = requestAnimationFrame(apply)
    }
    root.addEventListener('pointermove', move, { passive: true })
    return () => {
      root.removeEventListener('pointermove', move)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  return (
    <div className="landing" ref={rootRef}>

      <LandingScene />

      <section className="home-intro">
        <h2 className="home-intro-title">
          {t('landing.title').split('<br />').map((line, i) => (
            <span key={i} className="home-intro-line"><span style={{ '--li': i }}>{line}</span></span>
          ))}
        </h2>
        <p className="home-intro-sub">
          {t('landing.sub')}
        </p>
      </section>

      <SkillsCarousel />

      <DashShowcase onRepo={openProject} onPost={openPost} />

    </div>
  )
}

export default Landing
