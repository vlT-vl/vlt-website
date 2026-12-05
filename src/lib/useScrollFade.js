import { useEffect } from 'react'
import '../css/scrollfade.css'

export const useScrollFade = (ref, dep) => {
  useEffect(() => {
    const boxes = [...(ref.current?.querySelectorAll('.rmo-readme pre, .rmo-readme table, .bpm-content pre, .bpm-content table') ?? [])]
    const update = box => {
      const max = box.scrollWidth - box.clientWidth
      box.classList.toggle('fade-left', max > 1 && box.scrollLeft > 1)
      box.classList.toggle('fade-right', max > 1 && box.scrollLeft < max - 1)
    }
    const onScroll = e => update(e.currentTarget)
    const sizes = new ResizeObserver(entries => entries.forEach(e => update(e.target)))
    boxes.forEach(box => {
      box.addEventListener('scroll', onScroll, { passive: true })
      sizes.observe(box)
    })
    return () => {
      sizes.disconnect()
      boxes.forEach(box => box.removeEventListener('scroll', onScroll))
    }
  }, [ref, dep])
}
