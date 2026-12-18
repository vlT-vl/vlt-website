const STEP = 2
const SPEED = 0.7
const SHIFT = 0.2
const LINE_STEP = 0.13
const LINE_SECONDS = 1.1
const FILL_AT = 0.75
const FILL_STEP = 0.15
const FILL_SECONDS = 0.66
const OUT_AT = 0.7

const bezier = (x1, y1, x2, y2) => (x) => {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  let t = x
  for (let i = 0; i < 8; i += 1) {
    const f = ((ax * t + bx) * t + cx) * t - x
    const d = (3 * ax * t + 2 * bx) * t + cx
    if (Math.abs(f) < 1e-5 || !d) break
    t -= f / d
  }
  return ((ay * t + by) * t + cy) * t
}

const MOVE = bezier(0.76, 0, 0.24, 1)
const SOFT = bezier(0, 0, 0.58, 1)

let paused = false
let pausedAt = 0
const runs = new Set()

export const setCompositionPaused = (value) => {
  if (value === paused) return
  paused = value
  const now = performance.now()
  if (value) pausedAt = now
  else runs.forEach((run) => (run.start += now - pausedAt))
}

const measure = (piece) => {
  const fill = piece.querySelector('.vlt-fill')
  const line = piece.querySelector('.vlt-line')
  const length = fill.getTotalLength()
  const count = Math.max(24, Math.ceil(length / STEP))
  const step = length / count
  const points = Array.from({ length: count + 1 }, (_, i) => fill.getPointAtLength(step * i))
  const at = (s) => {
    const f = s / step
    const i = Math.min(count - 1, Math.floor(f))
    const k = f - i
    return [points[i].x + (points[i + 1].x - points[i].x) * k, points[i].y + (points[i + 1].y - points[i].y) * k]
  }
  const segment = (from, to) => {
    const a = Math.max(0, from)
    const b = Math.min(length, to)
    if (b - a <= 0.01) return ''
    const first = at(a)
    let d = `M${first[0].toFixed(2)} ${first[1].toFixed(2)}`
    for (let i = Math.floor(a / step) + 1; i * step < b; i += 1) d += `L${points[i].x.toFixed(2)} ${points[i].y.toFixed(2)}`
    const last = at(b)
    return `${d}L${last[0].toFixed(2)} ${last[1].toFixed(2)}`
  }
  return { fill, line, length, segment }
}

const lineTrack = (piece, at, seconds, reverse) => ({
  at,
  seconds,
  reverse,
  ease: MOVE,
  apply: (p) => {
    const draw = Math.min(p / 0.7, 1)
    const opacity = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3)
    piece.line.setAttribute('d', draw <= 0 || opacity <= 0 ? '' : piece.segment(0, draw * piece.length))
    piece.line.style.strokeOpacity = `${opacity}`
  },
  rest: () => {
    piece.line.setAttribute('d', '')
    piece.line.style.strokeOpacity = ''
  },
})

const fillTrack = (piece, at, seconds, reverse) => ({
  at,
  seconds,
  reverse,
  ease: SOFT,
  apply: (p) => {
    piece.fill.style.fillOpacity = `${p}`
  },
  rest: () => {
    piece.fill.style.fillOpacity = ''
  },
})

const start = (tracks) => {
  const total = Math.max(...tracks.map((item) => item.at + item.seconds))
  const run = { start: performance.now(), raf: 0, done: false }
  run.finished = new Promise((resolve) => {
    run.resolve = resolve
  })
  const progress = (item, u) => item.ease(item.reverse ? 1 - u : u)
  const apply = (t) => tracks.forEach((item) => item.apply(progress(item, Math.min(1, Math.max(0, (t - item.at) / item.seconds)))))
  const stop = () => {
    run.done = true
    cancelAnimationFrame(run.raf)
    runs.delete(run)
    run.resolve()
  }
  const tick = () => {
    if (run.done) return
    if (!paused) {
      const t = (performance.now() - run.start) / 1000
      apply(t)
      if (t >= total) {
        stop()
        return
      }
    }
    run.raf = requestAnimationFrame(tick)
  }
  run.cancel = () => {
    if (run.done) return
    stop()
    tracks.forEach((item) => item.rest())
  }
  apply(0)
  runs.add(run)
  run.raf = requestAnimationFrame(tick)
  return run
}

export const playComposition = (root, kind) => {
  const pieces = [...root.querySelectorAll('.vlt-piece')].map(measure)
  if (!pieces.length) return null
  const lineAt = (i) => i * LINE_STEP
  const fillAt = (i) => FILL_AT + i * FILL_STEP
  if (kind === 'out') {
    const end = Math.max(...pieces.flatMap((_, i) => [lineAt(i) + LINE_SECONDS, fillAt(i) + FILL_SECONDS]))
    return start(
      pieces.flatMap((piece, i) => [
        lineTrack(piece, OUT_AT + end - lineAt(i) - LINE_SECONDS, LINE_SECONDS, true),
        fillTrack(piece, OUT_AT + end - fillAt(i) - FILL_SECONDS, FILL_SECONDS, true),
      ]),
    )
  }
  const quick = kind === 'in'
  const scale = quick ? SPEED : 1
  const shift = quick ? SHIFT : 0
  return start(
    pieces.flatMap((piece, i) => [
      lineTrack(piece, (lineAt(i) + shift) * scale, LINE_SECONDS * scale, false),
      fillTrack(piece, (fillAt(i) + shift) * scale, FILL_SECONDS * scale, false),
    ]),
  )
}
