import { useState, useEffect, useRef } from 'react'
import '../css/skills.css'
import { useText } from '../lib/uiText.js'
import { themed } from '../lib/themed.js'
import { prefersReducedMotion } from '../lib/intro.js'
import {
  TbServer, TbCode, TbBrandPowershell, TbBox, TbHexagon, TbApi,
  TbPalette, TbSparkles, TbBrandAdobe, TbMovie, TbVectorSpline, TbBounceRight, TbEaseInOut, TbVectorBezier2,
} from 'react-icons/tb'
import { SiGo, SiGnubash, SiCss, SiReact, SiNodedotjs, SiSvg, SiPython, SiRancher, SiRedhat } from 'react-icons/si'
import svgDesigner from '../res/svgdesigner.svg'
import { vendorIcon } from '../lib/vendorIcons.js'
import {
  WHAT_REST_MS, WHAT_EXPAND_MS, WHAT_TEXT_START_MS, WHAT_PARAGRAPH_PAUSE_MS, WHAT_TEXT_END_MS,
  WHAT_REVEAL_DELAY_MS, WHAT_REVEAL_STAGGER_MS, WHAT_REVEAL_MS, WHAT_PILL_MS,
} from '../lib/timing.js'

const whatSections = [
  {
    id: 'infra',
    icon: TbServer,
    accent: themed('#22D3EE'),
    tags: [
      { label: 'VMware vSphere 8', color: '#7CC242' },
      { label: 'VMware Cloud Foundation', color: '#7CC242' },
      { label: 'Proxmox VE', color: '#E57000' },
      { label: 'Nutanix AHV', color: '#8FBF3F' },
      { label: 'Kubernetes · K3s', color: '#4C8DF6' },
      { label: 'KubeVirt', icon: TbBox, color: '#5FB4E8' },
      { label: 'Harvester', icon: SiRancher, color: '#30BA78' },
      { label: 'OKD', icon: SiRedhat, color: '#EE0000' },
      { label: 'Red Hat Linux', color: '#F0524F' },
      { label: 'Docker', color: '#2496ED' },
      { label: 'Windows Server', color: '#3AA0F0' },
      { label: 'Ansible', color: '#F25C54' },
    ],
  },
  {
    id: 'dev',
    icon: TbCode,
    accent: themed('#4ADE80'),
    tags: [
      { label: 'Go', icon: SiGo, color: '#00ADD8' },
      { label: 'React · Vite', icon: SiReact, color: '#61DAFB' },
      { label: 'nex', icon: TbHexagon, color: '#007BFF' },
      { label: 'nex web', icon: TbHexagon, color: '#00D4FF' },
      { label: 'Node.js', icon: SiNodedotjs, color: '#6CC24A' },
      { label: 'API REST', icon: TbApi, color: '#FB923C' },
      { label: 'PowerShell', icon: TbBrandPowershell, color: '#5391FE' },
      { label: 'Bash', icon: SiGnubash, color: '#6FC04B' },
      { label: 'Python', icon: SiPython, color: '#4B8BBE' },
    ],
  },
  {
    id: 'design',
    icon: TbVectorSpline,
    accent: themed('#E879F9'),
    tags: [
      { label: 'UI Design', icon: TbPalette, color: '#E879F9' },
      { label: 'SVG Designer Studio', image: svgDesigner, color: '#4A6CFF' },
      { label: 'SVG', icon: SiSvg, color: '#FFB13B' },
      { label: 'Branding', icon: TbSparkles, color: '#F43F5E' },
      { label: 'Illustrator', icon: TbBrandAdobe, color: '#FF9A00' },
      { label: 'CSS · Animation', icon: SiCss, color: '#4F8CFF' },
      { label: 'Motion Design', icon: TbMovie, color: '#A78BFA' },
      { label: 'SVG Animation', icon: TbVectorBezier2, color: '#2DD4BF' },
      { label: 'Micro-interactions', icon: TbBounceRight, color: '#FB923C' },
      { label: 'Easing · Timing', icon: TbEaseInOut, color: '#22D3EE' },
    ],
  },
]

const SCROLL_SPEED = 0.015
const RESUME_MS = 700
const FIT_BASE_MS = 4500
const FIT_WORD_MS = 140
const USER_HOLD_MS = 4000
const READ_LINE = 0.35


const Tags = ({ s, trackRef }) => {
  const half = Math.ceil(s.tags.length / 2)
  const rows = trackRef ? [s.tags.slice(0, half), s.tags.slice(half)] : [s.tags]
  return (
    <div className="what-tags">
      {rows.map((row, r) => (
        <div
          className="what-tags-track"
          data-row={r}
          key={r}
          ref={trackRef ? el => trackRef(el, r) : undefined}
          style={{ '--n': row.length }}
        >
          {[...row, ...row].map((tag, k) => {
            const Icon = tag.image ? null : tag.icon ?? vendorIcon({ name: tag.label, issuer: '' })
            const dup = k >= row.length
            return (
              <span
                key={k}
                className="what-tag"
                data-dup={dup ? 'true' : undefined}
                aria-hidden={dup ? true : undefined}
                style={{ '--ti': (k % row.length) + r * half, '--pc': themed(tag.color) }}
              >
                {tag.image
                  ? <img className="what-tag-icon what-tag-img" src={tag.image} alt="" />
                  : <Icon className="what-tag-icon" />}
                {tag.label}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

const ease = x => -(Math.cos(Math.PI * x) - 1) / 2

const buildTimeline = (el, fromPos, startWait) => {
  const overflow = el.scrollHeight - el.clientHeight
  if (overflow <= 1) {
    const words = el.textContent.split(/\s+/).length
    return { fit: true, overflow, startWait, from: 0, segs: [], total: startWait + FIT_BASE_MS + words * FIT_WORD_MS }
  }
  const pad = parseFloat(getComputedStyle(el).paddingTop) || 0
  const stops = [...el.children].slice(1).map(c => c.offsetTop - pad)
  const pts = [...stops.filter(v => v > fromPos + 24 && v < overflow - 24), overflow]
  const segs = []
  let from = fromPos
  pts.forEach(to => {
    segs.push({ from, to, dur: ((to - from) / SCROLL_SPEED), pause: to === overflow ? WHAT_TEXT_END_MS : WHAT_PARAGRAPH_PAUSE_MS })
    from = to
  })
  const total = startWait + segs.reduce((n, g) => n + g.dur + g.pause, 0)
  return { fit: false, overflow, startWait, from: fromPos, segs, total }
}

const posAt = (tl, t) => {
  let at = t - tl.startWait
  if (at <= 0) return tl.from
  for (const g of tl.segs) {
    if (at < g.dur) return g.from + (g.to - g.from) * ease(at / g.dur)
    at -= g.dur
    if (at < g.pause) return g.to
    at -= g.pause
  }
  return tl.segs[tl.segs.length - 1].to
}


const SkillsCarousel = () => {
  const { t } = useText()
  const [active, setActive] = useState(0)
  const scrollers = useRef([])
  const bars = useRef([])
  const fills = useRef([])
  const tracks = useRef([])
  const stageRef = useRef(null)
  const intent = useRef(0)
  const hold = useRef(0)
  const hover = useRef({ focused: false, focusAt: 0 })
  const reduced = useRef(prefersReducedMotion())

  const pausedNow = () => {
    const h = hover.current
    return h.focused && performance.now() - h.focusAt < WHAT_REST_MS
  }

  useEffect(() => () => clearTimeout(intent.current), [])

  useEffect(() => {
    const el = scrollers.current[active]
    if (!el) return undefined
    const fill = fills.current[active]
    const bar = bars.current[active]
    const paras = [...el.children]
    el.scrollTop = 0
    paras.forEach(c => c.classList.remove('is-read'))
    if (bar) bar.style.opacity = '0'
    if (reduced.current) return undefined
    hold.current = 0
    let raf = 0
    let last = performance.now()
    const startedAt = last
    let tl = buildTimeline(el, 0, WHAT_TEXT_START_MS)
    let cachedMarquees = []
    const marquees = () => {
      if (!cachedMarquees.length) {
        cachedMarquees = (tracks.current[active] ?? []).flatMap(node => (node ? node.getAnimations().filter(x => x.animationName.startsWith('whatMarquee')) : []))
      }
      return cachedMarquees
    }
    let dirty = true
    let offsets = []
    const measure = () => {
      dirty = false
      offsets = paras.map(c => [c.offsetLeft, c.offsetTop, c.offsetHeight])
    }
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { dirty = true })
    if (ro) ro.observe(el)
    let pausedFlag = ''
    const loopDur = () => marquees().reduce((m, a) => {
      const d = a.effect?.getComputedTiming().duration
      return Number.isFinite(d) ? Math.max(m, d) : m
    }, 0)
    const cap = tl.total + loopDur() + WHAT_REST_MS
    let tm = 0
    let acc = 0
    let current = -1
    let bx = 0
    let by = 0
    let bh = 0
    let placed = false
    const loopRemaining = () => marquees().reduce((m, a) => {
      const d = a.effect.getComputedTiming().duration
      const ct = Number(a.currentTime)
      if (!Number.isFinite(d) || !Number.isFinite(ct)) return m
      return Math.max(m, d - ct)
    }, 0)
    const barStart = performance.now()
    const barAt = WHAT_REVEAL_DELAY_MS + 4 * WHAT_REVEAL_STAGGER_MS + WHAT_REVEAL_MS
    const reading = dt => {
      if (performance.now() - barStart < barAt) return
      if (el.dataset.flow !== '1') el.dataset.flow = '1'
      if (dirty) measure()
      let idx = 0
      if (tl.fit) {
        const span = Math.max(1, tl.total - tl.startWait)
        idx = Math.min(paras.length - 1, Math.max(0, Math.floor(((tm - tl.startWait) / span) * paras.length)))
      } else if (el.scrollTop >= el.scrollHeight - el.clientHeight - 2) {
        idx = paras.length - 1
      } else {
        const line = el.scrollTop + el.clientHeight * READ_LINE
        offsets.forEach((o, k) => { if (o[1] <= line) idx = k })
      }
      if (idx !== current) {
        current = idx
        paras.forEach((c, k) => c.classList.toggle('is-read', k === idx))
      }
      if (!bar) return
      const tx = offsets[idx][0] + 3
      const ty = offsets[idx][1] - el.scrollTop
      const th = offsets[idx][2]
      const k = placed ? 1 - Math.exp(-dt / 140) : 1
      bx += (tx - bx) * k
      by += (ty - by) * k
      bh += (th - bh) * k
      placed = true
      bar.style.transform = `translate(${bx.toFixed(2)}px, ${by.toFixed(2)}px) scale(1, ${bh.toFixed(2)})`
      if (bar.style.opacity !== '1') bar.style.opacity = '1'
    }
    const advance = () => setActive(a => (a + 1) % whatSections.length)
    const loop = now => {
      const dt = Math.min(now - last, 64)
      last = now
      reading(dt)
      const pausedState = pausedNow() ? 'true' : 'false'
      if (stageRef.current && pausedState !== pausedFlag) {
        pausedFlag = pausedState
        stageRef.current.dataset.paused = pausedState
      }
      if (now - startedAt > cap) { advance(); return }
      if (!pausedNow()) {
        if (hold.current > 0) {
          hold.current -= dt
          if (hold.current <= 0) {
            tl = buildTimeline(el, el.scrollTop, RESUME_MS)
            tm = 0
          }
        } else {
          tm += dt
          acc += dt
          if (dirty) {
            measure()
            if (Math.abs(el.scrollHeight - el.clientHeight - tl.overflow) > 2) {
              tl = buildTimeline(el, el.scrollTop, Math.max(0, WHAT_TEXT_START_MS - acc))
              tm = 0
            }
          }
          if (!tl.fit) el.scrollTop = posAt(tl, tm)
          const remaining = Math.max(0, tl.total - tm, loopRemaining())
          if (fill) fill.style.transform = `scaleX(${(acc / (acc + remaining)).toFixed(4)})`
          if (remaining <= 0) { advance(); return }
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      if (ro) ro.disconnect()
      if (fill) fill.style.transform = 'scaleX(0)'
      if (stageRef.current) stageRef.current.dataset.paused = 'false'
    }
  }, [active])

  const holdScroll = () => { hold.current = USER_HOLD_MS }
  const focusPause = e => {
    if (e.target.matches(':focus-visible')) {
      hover.current.focused = true
      hover.current.focusAt = performance.now()
    }
  }
  const focusResume = () => { hover.current.focused = false }

  const sections = whatSections.map(s => ({
    ...s,
    eyebrow: t(`what.${s.id}.eyebrow`),
    title: t(`what.${s.id}.title`),
    desc: t(`what.${s.id}.desc`),
    content: t(`what.${s.id}.content`),
  }))

  return (
    <div
      className="sk-stage"
      ref={stageRef}
      style={{
        '--sk-ms': `${WHAT_EXPAND_MS}ms`,
        '--what-r': `${WHAT_REVEAL_MS}ms`,
        '--what-s': `${WHAT_REVEAL_STAGGER_MS}ms`,
        '--what-d': `${WHAT_REVEAL_DELAY_MS}ms`,
        '--what-pill': `${WHAT_PILL_MS}ms`,
      }}
      onFocus={focusPause}
      onBlur={focusResume}
    >
      <div className="sk-row">
        {sections.map((s, i) => (
          <div
            key={s.id}
            className="sk"
            data-on={active === i ? 'true' : undefined}
            style={{ '--card-accent': s.accent, '--ci': i }}
            role="button"
            tabIndex={0}
            aria-expanded={active === i}
            onClick={() => setActive(i)}
            onPointerEnter={e => {
              if (e.pointerType !== 'mouse') return
              clearTimeout(intent.current)
              intent.current = setTimeout(() => setActive(i), 250)
            }}
            onPointerLeave={() => clearTimeout(intent.current)}
            onKeyDown={e => {
              if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
                e.preventDefault()
                setActive(i)
              }
            }}
          >
            <div className="sk-rail" aria-hidden={active === i}>
              <span className="sk-badge"><s.icon className="sk-icon" /></span>
              <span className="sk-rail-title">{s.title}</span>
              <span className="sk-rail-tag">{s.eyebrow}</span>
            </div>
            <div className="sk-body" aria-hidden={active !== i}>
              <div className="sk-info">
                <div className="sk-head">
                  <span className="sk-badge"><s.icon className="sk-icon" /></span>
                  <span className="sk-eyebrow">{s.eyebrow}</span>
                </div>
                <h3 className="sk-title">{s.title}</h3>
                <div className="what-mask"><p className="sk-desc">{s.desc}</p></div>
                <Tags s={s} trackRef={(el, r) => { if (!tracks.current[i]) tracks.current[i] = []; tracks.current[i][r] = el }} />
              </div>
              <div className="sk-detail">
                <div
                  className="sk-detail-scroll"
                  ref={el => { scrollers.current[i] = el }}
                  onWheel={holdScroll}
                  onTouchStart={holdScroll}
                  onPointerDown={holdScroll}
                >
                  {s.content.map((para, pi) => (
                    <p key={pi} className="sk-detail-p" style={{ '--pi': pi }}>
                      <span className="sk-detail-line">{para}</span>
                    </p>
                  ))}
                </div>
                <div className="sk-detail-rail" aria-hidden="true">
                  <span className="sk-detail-bar" ref={el => { bars.current[i] = el }} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="what-dots">
        {sections.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="what-dot"
            data-active={active === i ? 'true' : undefined}
            style={{ '--card-accent': s.accent }}
            aria-label={s.title}
            aria-current={active === i}
            onClick={() => setActive(i)}
          >
            <span className="what-dot-fill" ref={el => { fills.current[i] = el }} />
          </button>
        ))}
      </div>
    </div>
  )
}

export default SkillsCarousel
