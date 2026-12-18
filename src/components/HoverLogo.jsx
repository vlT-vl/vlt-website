import { useRef, useState } from 'react'
import '../css/hoverlogo.css'
import VltLogo from './VltLogo.jsx'

const HoverLogo = ({ size = '1.75rem', className = '', onClick, label }) => {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const closeTimer = useRef(0)
  const reveal = () => {
    clearTimeout(closeTimer.current)
    setClosing(false)
    setOpen(true)
  }
  const hide = () => {
    if (!open) return
    setOpen(false)
    setClosing(true)
    closeTimer.current = setTimeout(() => setClosing(false), 750)
  }
  return (
    <button
      className={`hover-logo${className ? ` ${className}` : ''}${open ? ' is-open' : ''}${closing ? ' is-closing' : ''}`}
      onClick={onClick}
      onMouseEnter={reveal}
      onMouseLeave={hide}
      onFocus={reveal}
      onBlur={hide}
      aria-label={label}
    >
      <VltLogo size={size} staticExpanded={false} />
    </button>
  )
}

export default HoverLogo
