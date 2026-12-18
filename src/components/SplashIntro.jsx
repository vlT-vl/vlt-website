import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import '../css/splash.css'
import '../css/splashintro.css'
import VltLogo from './VltLogo.jsx'
import { whenFontsReady } from '../lib/intro.js'
import { IN_SECONDS, PRESENT_DROP, PRESENT_SCALE, playPhase } from '../lib/motion.js'
import { useText } from '../lib/uiText.js'

const NAME = ['lorenzo', 'veronesi']
const FADE_MS = 800

const SplashIntro = ({ onDone }) => {
  const { t } = useText()
  const roles = t('hero.sub').split(' · ')
  const [ready, setReady] = useState(false)
  const [phase, setPhase] = useState('in')
  const [leaving, setLeaving] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    let alive = true
    whenFontsReady().then(() => alive && setReady(true))
    return () => { alive = false }
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add('hero-intro')
    document.querySelectorAll('svg.net').forEach(svg => svg.pauseAnimations())
    window.scrollTo(0, 0)
    document.body.style.overflow = 'hidden'
    return () => {
      root.classList.remove('hero-intro')
      document.querySelectorAll('svg.net').forEach(svg => svg.unpauseAnimations())
      document.body.style.overflow = ''
    }
  }, [])

  useLayoutEffect(() => {
    if (!ready) return
    const root = rootRef.current
    const logo = root.querySelector('.logo')
    const text = root.querySelector('.vlt-text')
    const spacing = parseFloat(getComputedStyle(text).letterSpacing) || 0
    const reach = (text.offsetLeft + text.offsetWidth - spacing - logo.offsetWidth) * PRESENT_SCALE
    root.style.setProperty('--pair-shift', `${-reach / 2}px`)
  }, [ready])

  useLayoutEffect(() => {
    if (!ready) return undefined
    const animations = playPhase(rootRef.current, phase)
    return () => animations.forEach(animation => animation.cancel())
  }, [ready, phase])

  useEffect(() => {
    if (!ready) return undefined
    const timer = setTimeout(() => {
      setPhase('present')
      setLeaving(true)
      onDone()
    }, IN_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [ready, onDone])

  return (
    <div className={`splash-intro${leaving ? ' is-leaving' : ''}`} aria-hidden="true">
      <div
        ref={rootRef}
        className="splash"
        data-phase={phase}
        data-ready={ready}
        style={{
          '--present-scale': PRESENT_SCALE,
          '--present-dy': `calc(${PRESENT_DROP} * var(--u))`,
        }}
      >
        <div className="composition">
          <p className="label">{t('hero.label')}</p>
          <div className="logo">
            <VltLogo size="calc(80 * var(--u))" scripted />
          </div>
          <h1 className="name">
            {NAME.map((word, i) => (
              <span className="word" key={word}>
                {i > 0 && <span className="gap" />}
                <span className="mask">
                  <span className="initial">{word[0]}</span>
                </span>
                <span className="rest">{word.slice(1)}</span>
              </span>
            ))}
          </h1>
          <p className="slogan">
            <span className="slogan-from">{t('hero.from')}</span>
            <span className="slogan-strong">{t('hero.a')}</span>
            <span className="slogan-to">{t('hero.to')}</span>
            <span className="slogan-strong">{t('hero.b')}</span>
          </p>
          <p className="roles">
            {roles.map((role, i) => (
              <span key={role} className="role">
                {role}
                {i < roles.length - 1 && <span className="role-sep">·</span>}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}

export { FADE_MS }
export default SplashIntro
