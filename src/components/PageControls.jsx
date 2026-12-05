import { useState, useEffect } from 'react'
import '../css/page.css'
import { HiArrowLeft, HiLink, HiCheck } from 'react-icons/hi2'
import { goBack } from '../lib/router.js'
import { useText } from '../lib/uiText.js'

export const PageBack = ({ fallback, label }) => (
  <button type="button" className="page-back" data-reveal onClick={() => goBack(fallback)}>
    <HiArrowLeft /> {label}
  </button>
)

export const CopyLink = () => {
  const { t } = useText()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(id)
  }, [copied])

  const copy = () => navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true), () => {})

  return (
    <button type="button" className="page-btn" onClick={copy}>
      {copied ? <HiCheck /> : <HiLink />} {t(copied ? 'page.copied' : 'page.copy')}
    </button>
  )
}
