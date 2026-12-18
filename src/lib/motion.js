import { playComposition } from './composition.js'

const ENTER = 'cubic-bezier(0.16, 1, 0.3, 1)'
const MOVE = 'cubic-bezier(0.76, 0, 0.24, 1)'
const SOFT = 'cubic-bezier(0.25, 1, 0.5, 1)'
const SLIDE = 'cubic-bezier(0.7, 0, 0.2, 1)'

export const IN_SECONDS = 6
export const TRANSFORM_SECONDS = 2.4
export const OUT_SECONDS = 2.9
const FADE_END = 2.1
const PAUSE_END = 3.4
const NAME_AT = 1.1
export const CAROUSEL_SECONDS = PAUSE_END + NAME_AT + 2.2
export const PRESENT_SCALE = 0.5
export const PRESENT_DROP = 14
export const PRESENT_LIFT = -40
export const SETTLED_SCALE = 0.55
export const SETTLED_DROP = 11
export const INTRO_SCALE = 0.7

const rise = (axis) => [
  { opacity: 0, transform: `translate${axis}(calc(14 * var(--u)))` },
  { opacity: 1, transform: `translate${axis}(0px)` },
]

const track = (target, frames, delay, duration, easing = ENTER, fill = 'both', keep = false) => ({ target, frames, delay, duration, easing, fill, keep })

const shift = (tracks, by) => tracks.map((item) => ({ ...item, delay: item.delay + by }))

const mirror = (tracks, at) => {
  const end = Math.max(...tracks.map((item) => item.delay + item.duration))
  return tracks.map((item) => ({ ...item, delay: at + end - item.delay - item.duration, reverse: true }))
}

const BEAM = 0.07

const pathLengths = (paths) => paths.map((path) => path.getTotalLength())

const find = (root) => {
  const all = (selector) => [...root.querySelectorAll(selector)]
  const one = (selector) => root.querySelector(selector)
  const runs = all('.vlt-run')
  const runLen = pathLengths(runs)
  runs.forEach((run, i) => {
    run.style.strokeDasharray = `${BEAM * runLen[i]} ${2 * runLen[i]}`
    run.style.setProperty('--run-len', `${runLen[i]}`)
  })
  return {
    runs,
    runLen,
    cube: one('.vlt-cube'),
    composition: one('.composition'),
    logo: one('.logo'),
    chars: all('.vlt-char'),
    name: one('.name'),
    words: all('.word'),
    initials: all('.initial'),
    rests: all('.rest'),
    gap: one('.gap'),
    label: one('.label'),
    slogan: one('.slogan'),
    roles: all('.role'),
  }
}

const nameTracks = ({ name, words, initials, rests, gap }) => {
  const size = parseFloat(getComputedStyle(name).fontSize)
  const apart = rests[0].offsetWidth + Math.max(0, gap.offsetWidth - 0.08 * size)
  const slide = (target, from, delay) =>
    track(target, [{ transform: `translateX(${from}px)` }, { transform: 'translateX(0px)' }], delay, 1.1, SLIDE)
  return [
    ...initials.map((initial, i) =>
      track(initial, [{ transform: 'translateY(115%)' }, { transform: 'translateY(0%)' }], i * 0.12, 0.9),
    ),
    slide(words[0], apart / 2, 0.6),
    slide(words[1], -apart / 2, 0.6),
    slide(name, rests[1].offsetWidth / 2, 0.72),
    ...rests.map((rest, i) =>
      track(
        rest,
        [
          { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
          { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
        ],
        0.6 + i * 0.12,
        1.1,
        SLIDE,
      ),
    ),
  ]
}

const EXIT_SHOWN = { opacity: 1, transform: 'none', clipPath: 'inset(-20% -8% -20% -8%)', filter: 'blur(0px)' }
const EXIT_HIDDEN = { opacity: 0, transform: 'translateY(0.35em)', clipPath: 'inset(0 0 100% 0)', filter: 'blur(3px)' }
const EXIT_EASE = 'cubic-bezier(0.7, 0, 0.84, 0)'

const CHAR_IN = [
  { opacity: 0, transform: 'translateY(65%)', clipPath: 'inset(-20% -8% 65% -8%)' },
  { opacity: 1, transform: 'translateY(0%)', clipPath: 'inset(-20% -8% 0% -8%)' },
]


const tagTracks = ({ chars }) =>
  chars.map((char, i) => track(char, [EXIT_HIDDEN, EXIT_SHOWN], i * 0.09, 0.9, ENTER, 'both', true))

const tagOutTracks = ({ chars }) =>
  chars.map((char, i) => track(char, [...CHAR_IN].reverse(), (chars.length - 1 - i) * 0.07, 0.6, 'ease-in'))

const presentTransform = (root) =>
  `translateX(${root.style.getPropertyValue('--pair-shift') || '0px'}) translateY(calc(${PRESENT_DROP} * var(--u))) scale(${PRESENT_SCALE})`

const SETTLE = `translateX(0px) translateY(0px) scale(${INTRO_SCALE})`

const SETTLED = `translateX(0px) translateY(calc(${SETTLED_DROP} * var(--u))) scale(${SETTLED_SCALE})`


const dataTracks = ({ label, slogan, roles }) => [
  track(label, rise('Y'), 0.2, 0.9),
  track(slogan, rise('Y'), 0.35, 0.9),
  ...roles.map((role, i) => track(role, rise('Y'), 0.5 + i * 0.06, 0.9)),
]

const accents = ({ cube, runs, runLen }) => [
  track(
    cube,
    [
      { filter: 'drop-shadow(0 0 0 rgba(255, 59, 48, 0))' },
      { filter: 'drop-shadow(0 0 calc(8 * var(--u)) rgba(255, 59, 48, 0.7))', offset: 0.35 },
      { filter: 'drop-shadow(0 0 0 rgba(255, 59, 48, 0))' },
    ],
    1.2,
    2.2,
    'ease-out',
  ),
  ...runs.map((run, i) =>
    track(
      run,
      [
        { strokeDashoffset: BEAM * runLen[i], strokeOpacity: 0 },
        { strokeOpacity: 1, offset: 0.08 },
        { strokeOpacity: 1, offset: 0.92 },
        { strokeDashoffset: -runLen[i], strokeOpacity: 0 },
      ],
      1.5 + i * 0.12,
      1,
      SLIDE,
    ),
  ),
]

const DRAW_SPEED = 0.7
const quicken = (tracks, by) => tracks.map((item) => ({ ...item, delay: item.delay * by, duration: item.duration * by }))

const SHRINK_AT = 2.4
const SHRINK_SECONDS = 0.8
const phases = {
  in: (parts, root) => [
    ...quicken(accents(parts), DRAW_SPEED),
    track(parts.logo, [{ transform: SETTLE }, { transform: presentTransform(root) }], SHRINK_AT, SHRINK_SECONDS, SOFT, 'forwards', true),
    track(parts.composition, [{ transform: 'translateY(0px)' }, { transform: `translateY(calc(${PRESENT_LIFT} * var(--u)))` }], SHRINK_AT, SHRINK_SECONDS, SOFT, 'forwards', true),
    ...shift(tagTracks(parts), SHRINK_AT + SHRINK_SECONDS),
    ...shift(nameTracks(parts), SHRINK_AT + SHRINK_SECONDS + 0.1),
    ...shift(dataTracks(parts), SHRINK_AT + SHRINK_SECONDS + 0.8),
  ],
  transform: (parts, root) => [
    ...tagOutTracks(parts),
    ...mirror(dataTracks(parts), 0),
    track(parts.logo, [{ transform: presentTransform(root) }, { transform: SETTLE }], 1, 1.3, MOVE),
    track(parts.composition, [{ transform: `translateY(calc(${PRESENT_LIFT} * var(--u)))` }, { transform: 'translateY(0px)' }], 1, 1.3, MOVE),
  ],
  out: (parts) => mirror(nameTracks(parts), 0),
  settle: (parts, root) => [
    ...parts.chars.map((char, i) =>
      track(char, [EXIT_SHOWN, EXIT_HIDDEN], (parts.chars.length - 1 - i) * 0.08, 0.55, EXIT_EASE),
    ),
    track(parts.logo, [{ transform: presentTransform(root) }, { transform: SETTLED }], 0.3, 1.7, SOFT, 'both', true),
  ],
  leave: (parts) => [...mirror(dataTracks(parts), 0), ...mirror(nameTracks(parts), 0)],
}

const GRAY_FILTER = 'grayscale(1) brightness(0.85)'
const GRAY_TEXT = 'rgb(138, 138, 146)'

const fadeOut = (target, gray, home) => {
  const at = (seconds) => seconds / PAUSE_END
  return track(
    target,
    [
      { ...home, offset: 0, easing: 'ease-in-out' },
      { ...gray, opacity: 1, offset: at(0.8) },
      { ...gray, opacity: 1, offset: at(1.1), easing: 'cubic-bezier(0.55, 0, 0.7, 0.2)' },
      { ...gray, opacity: 0, offset: at(FADE_END) },
      { ...gray, opacity: 0, offset: 1 },
    ],
    0,
    PAUSE_END,
    'linear',
    'forwards',
  )
}

const dissolve = (parts) => {
  const ink = getComputedStyle(parts.name).color
  return [
    fadeOut(parts.cube, { filter: GRAY_FILTER }, { filter: 'grayscale(0) brightness(1)', opacity: 1 }),
    fadeOut(parts.name, { color: GRAY_TEXT }, { color: ink, opacity: 1 }),
  ]
}

const redraw = (parts) => [...shift(accents(parts), -0.2), ...shift(nameTracks(parts), NAME_AT)]

const play = (tracks) =>
  tracks.map(({ target, frames, delay, duration, easing, reverse, fill, keep }) => {
    const animation = target.animate(frames, {
      delay: delay * 1000,
      duration: duration * 1000,
      easing,
      direction: reverse ? 'reverse' : 'normal',
      fill,
    })
    animation.keep = keep
    return animation
  })

export const playPhase = (root, phase) => {
  const build = phases[phase]
  if (!build) return []
  root.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
  const animations = play(build(find(root), root))
  if (phase === 'in' || phase === 'out' || phase === 'leave') {
    const composition = playComposition(root, phase === 'leave' ? 'out' : phase)
    if (composition) animations.push(composition)
  }
  if (phase === 'in') animations.forEach((animation) => !animation.keep && animation.finished.then(() => animation.cancel()).catch(() => {}))
  return animations
}

export const playCarousel = (root) => {
  const parts = find(root)
  const animations = play(dissolve(parts))
  const finished = Promise.all(animations.map((animation) => animation.finished)).then(() => {
    const drawn = play(redraw(parts))
    animations.splice(animations.length, 0, ...drawn)
    animations.slice(0, 2).forEach((animation) => animation.cancel())
    const composition = playComposition(root, 'redraw')
    if (composition) animations.push(composition)
    return Promise.all([...drawn.map((animation) => animation.finished), composition?.finished])
  })
  return { finished, cancel: () => animations.forEach((animation) => animation.cancel()) }
}
