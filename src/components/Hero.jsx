import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import '../css/splash.css'
import '../css/hero.css'
import VltLogo from './VltLogo.jsx'
import { isIntroPlayed, markIntroPlayed, prefersReducedMotion, whenFontsReady } from '../lib/intro.js'
import { IN_SECONDS, OUT_SECONDS, PRESENT_DROP, PRESENT_SCALE, SETTLED_SCALE, SETTLED_DROP, INTRO_SCALE, playPhase } from '../lib/motion.js'
import { useText } from '../lib/uiText.js'

const NAME = ['lorenzo', 'veronesi']
const COLLAPSE_SECONDS = 1.3
const HOLD_SECONDS = 1.4
const AUTO_REPLAY_MS = 60000
const GLINT_EVERY_MS = 6000
const GLINT_MS = 2600
const ROLE_LINE = 24.96
const STACK_BASE = 184
const STACK_TOP = 91
const MAX_SCALE = 2.4
const MAX_WIDTH_VW = 0.5
const MAX_HEIGHT_VH = 0.36

const modalOpen = () => !!document.querySelector('.modal-overlay, .amo-overlay, .rmo-overlay, .bpm-overlay, .lmo-overlay')

const Hero = ({ onReady }) => {
  const { t } = useText()
  const roles = t('hero.sub').split(' · ')
  const reduced = useRef(prefersReducedMotion()).current
  const first = useRef(!isIntroPlayed() && !reduced).current
  const [ready, setReady] = useState(false)
  const [phase, setPhase] = useState(reduced ? 'settled' : 'in')
  const [intro, setIntro] = useState(first)
  const [glint, setGlint] = useState(false)
  const sectionRef = useRef(null)
  const rootRef = useRef(null)
  const zoomRef = useRef(null)
  const hold = useRef(first ? COLLAPSE_SECONDS + HOLD_SECONDS : HOLD_SECONDS)

  useEffect(() => {
    let alive = true
    whenFontsReady().then(() => alive && setReady(true))
    return () => { alive = false }
  }, [])

  useLayoutEffect(() => {
    if (!ready) return undefined
    const section = sectionRef.current
    const root = rootRef.current

    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      const width = window.innerWidth
      const nameFont = Math.min(Math.max(1.5 * rem, 0.04 * width), 2.2 * rem)
      const uFinal = nameFont / 32
      const nav = document.querySelector('.navbar')?.offsetHeight ?? 0
      const full = Math.max(window.innerHeight - nav, 320)
      const uNow = root.querySelector('.logo').offsetWidth / 80 || uFinal
      const natural = [...root.querySelectorAll('.role')].reduce((sum, role) => sum + role.offsetWidth, 0) / uNow
      const lineWidth = Math.min(640 * uFinal, width - 2 * rem)
      const lines = Math.max(1, Math.ceil((natural * uFinal * 1.04) / lineWidth))
      const groupWidth = (Math.max(root.querySelector('.name').offsetWidth, root.querySelector('.slogan').offsetWidth) / uNow) * uFinal
      const groupHeight = (STACK_BASE + ROLE_LINE * lines) * uFinal
      const scale = Math.max(1, Math.min(MAX_SCALE, (width * MAX_WIDTH_VW) / groupWidth, (window.innerHeight * MAX_HEIGHT_VH) / groupHeight))
      const uBig = uFinal * scale
      const pad = 1.75 * rem
      const height = (STACK_BASE + ROLE_LINE * lines) * uFinal + 2 * pad
      section.style.setProperty('--hu-final', `${uFinal}px`)
      section.style.setProperty('--hu-big', `${uBig}px`)
      section.style.setProperty('--hero-nat', `${height}px`)
      section.style.setProperty('--hero-full', `${full}px`)
      section.style.setProperty('--hero-nav', `${nav}px`)
      const hsFinal = pad + STACK_TOP * uFinal - height / 2
      section.style.setProperty('--hs-final', `${hsFinal}px`)
      return { uFinal, uBig, height, full, nav, hsFinal }
    }

    const shift = () => {
      const logo = root.querySelector('.logo')
      const text = root.querySelector('.vlt-text')
      const u = logo.offsetWidth / 80
      const spacing = parseFloat(getComputedStyle(text).letterSpacing) || 0
      const reach = ((text.offsetLeft + text.offsetWidth - spacing - logo.offsetWidth) * PRESENT_SCALE) / u
      root.style.setProperty('--pair-shift', `calc(${-reach / 2} * var(--u))`)
    }

    const m = measure()
    shift()
    let animations = []
    if (first) {
      const k = m.uFinal / m.uBig
      const end = m.hsFinal + (m.nav / 2) * k
      const timing = { duration: COLLAPSE_SECONDS * 1000, delay: IN_SECONDS * 1000, easing: 'cubic-bezier(0.45, 0, 0.15, 1)', fill: 'both' }
      const height = section.animate({ height: [`${m.full}px`, `${m.height}px`] }, timing)
      const zoom = zoomRef.current.animate({ transform: ['translateY(0px) scale(1)', `translateY(${end}px) scale(${k})`] }, timing)
      animations = [height, zoom]
      height.onfinish = () => {
        flushSync(() => setIntro(false))
        animations.forEach(animation => animation.cancel())
      }
    }
    let width = window.innerWidth
    const onResize = () => {
      if (window.innerWidth === width) return
      width = window.innerWidth
      measure()
    }
    window.addEventListener('resize', onResize)
    return () => {
      animations.forEach(animation => animation.cancel())
      window.removeEventListener('resize', onResize)
    }
  }, [ready])

  useLayoutEffect(() => {
    if (!ready || reduced) return undefined
    const name = { in: 'in', settled: 'settle', leave: 'leave' }[phase]
    if (!name) return undefined
    const animations = playPhase(rootRef.current, name)
    return () => animations.forEach(animation => animation.cancel())
  }, [ready, reduced, phase])

  useEffect(() => {
    if (!ready || reduced) return undefined
    const next = {
      in: ['present', IN_SECONDS],
      present: ['settled', hold.current],
      leave: ['in', OUT_SECONDS],
    }[phase]
    if (!next) return undefined
    const timer = setTimeout(() => {
      if (phase === 'present') hold.current = HOLD_SECONDS
      setPhase(next[0])
    }, next[1] * 1000)
    return () => clearTimeout(timer)
  }, [ready, reduced, phase])

  useEffect(() => {
    if (!ready) return undefined
    if (!first) {
      markIntroPlayed()
      onReady?.()
      return undefined
    }
    const root = document.documentElement
    const setPaused = paused => {
      root.classList.toggle('hero-intro', paused)
      document.querySelectorAll('svg.net').forEach(svg => (paused ? svg.pauseAnimations() : svg.unpauseAnimations()))
    }
    setPaused(true)
    window.scrollTo(0, 0)
    document.body.style.overflow = 'hidden'
    const timers = [
      setTimeout(() => { markIntroPlayed(); onReady?.() }, IN_SECONDS * 1000),
      setTimeout(() => { document.body.style.overflow = ''; setPaused(false) }, (IN_SECONDS + COLLAPSE_SECONDS) * 1000),
    ]
    return () => {
      timers.forEach(clearTimeout)
      document.body.style.overflow = ''
      setPaused(false)
    }
  }, [ready])

  const replay = useCallback(() => {
    if (phase === 'settled' && !reduced) setPhase('leave')
  }, [phase, reduced])

  useEffect(() => {
    if (phase !== 'settled' || reduced) return undefined
    let id
    const schedule = () => {
      id = setTimeout(() => {
        const rect = sectionRef.current?.getBoundingClientRect()
        const visible = document.visibilityState === 'visible' && rect && rect.bottom > 0 && rect.top < window.innerHeight
        if (visible && !modalOpen()) replay()
        else schedule()
      }, AUTO_REPLAY_MS)
    }
    schedule()
    return () => clearTimeout(id)
  }, [phase, reduced, replay])

  useEffect(() => {
    if (phase !== 'settled' || reduced) {
      setGlint(false)
      return undefined
    }
    const timer = setTimeout(() => setGlint(value => !value), glint ? GLINT_MS : GLINT_EVERY_MS)
    return () => clearTimeout(timer)
  }, [phase, reduced, glint])

  if (!ready) return <section ref={sectionRef} className="hero is-waiting" aria-hidden="true" />

  return (
    <section
      ref={sectionRef}
      className={`hero${first ? ' is-first' : ''}${intro ? ' is-intro' : ''}`}
      style={{ '--move-at': `${IN_SECONDS}s` }}
      aria-label={`${NAME.join(' ')} · ${t('hero.label')}`}
    >
      <div ref={zoomRef} className="hero-zoom">
      <div
        ref={rootRef}
        className="splash"
        data-phase={phase}
        data-ready="true"
        style={{
          '--present-scale': PRESENT_SCALE,
          '--settled-scale': SETTLED_SCALE,
          '--settled-drop': SETTLED_DROP,
          '--intro-scale': INTRO_SCALE,
          '--present-dy': `calc(${PRESENT_DROP} * var(--u))`,
        }}
      >
        <div className={glint ? 'composition is-glint' : 'composition'}>
          <p className="label">{t('hero.label')}</p>
          <div
            className="logo"
            role={phase === 'settled' ? 'button' : undefined}
            tabIndex={phase === 'settled' ? 0 : undefined}
            aria-label={phase === 'settled' ? t('hero.replay') : undefined}
            onClick={replay}
            onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && replay()}
          >
            <VltLogo size="calc(80 * var(--u))" scripted />
          </div>
          <h1 className="name" aria-label={NAME.join(' ')}>
            {NAME.map((word, i) => (
              <span className="word" key={word} aria-hidden="true">
                {i > 0 && <span className="gap" />}
                <span className="mask">
                  <span className="initial">{word[0]}</span>
                </span>
                <span className="rest">{word.slice(1)}</span>
              </span>
            ))}
          </h1>
          <p className="slogan" aria-label={t('hero.aria')}>
            <span className="slogan-from" aria-hidden="true">{t('hero.from')}</span>
            <span className="slogan-strong" aria-hidden="true">{t('hero.a')}</span>
            <span className="slogan-to" aria-hidden="true">{t('hero.to')}</span>
            <span className="slogan-strong" aria-hidden="true">{t('hero.b')}</span>
          </p>
          <p className="roles" aria-label={t('hero.sub')}>
            {roles.map((role, i) => (
              <span key={role} className="role" aria-hidden="true">
                {role}
                {i < roles.length - 1 && <span className="role-sep">·</span>}
              </span>
            ))}
          </p>
        </div>
      </div>
      </div>
    </section>
  )
}

export default Hero
