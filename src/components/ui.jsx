import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

export function Button({ to, look = 'ink', icon, children, ...rest }) {
  const className = `btn btn-${look}`
  const inside = <>{icon && <Icon name={icon} />}{children}</>
  if (to) return <Link className={className} to={to} {...rest}>{inside}</Link>
  return <button type="button" className={className} {...rest}>{inside}</button>
}

export function Note({ tone, title, children }) {
  const icon = { good: 'tick', bad: 'cross', tip: 'bulb' }[tone]
  return (
    <div className={`note note-${tone}`}>
      <span className="note-icon"><Icon name={icon} weight={tone === 'tip' ? 2.2 : 3} /></span>
      <div>
        {title && <p className="note-title">{title}</p>}
        <p>{children}</p>
      </div>
    </div>
  )
}

// {y:pens} {k:book} {g:total} become coloured labels
export function Rich({ text }) {
  return text.split(/(\{[ykg]:[^}]+\})/).map((bit, i) => {
    const m = bit.match(/^\{([ykg]):(.+)\}$/)
    if (!m) return bit
    return <span key={i} className={`label label-${m[1]}`}>{m[2]}</span>
  })
}

const TONE = { unknown: 'bar-y', known: 'bar-k', total: 'bar-g' }

export function Bar({ parts, total }) {
  const words = `${parts.map((p) => p.label).join(', ')}${total ? `. All together ${total}` : ''}`
  return (
    <div className="bar" role="img" aria-label={words}>
      <div className="bar-row">
        {parts.map((p, i) => <div key={i} className={`bar-part ${TONE[p.tone]}`} style={{ flexGrow: p.size }}>{p.label}</div>)}
      </div>
      {total && <div className="bar-total"><span>{total}</span></div>}
    </div>
  )
}

export function Hundreds({ count, rate }) {
  return (
    <div className="hundreds" role="img" aria-label={`${count} hundred naira notes, each giving ${rate} naira`}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="hundred">₦100<span>₦{rate}</span></div>
      ))}
    </div>
  )
}

export function Meter({ value, label }) {
  return (
    <div className="meter" role="img" aria-label={label}>
      <div style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  )
}

export function StepDots({ at, of }) {
  return (
    <div className="dots" role="img" aria-label={`${at} of ${of}`}>
      {Array.from({ length: of }, (_, i) => <span key={i} className={i < at ? 'on' : ''} />)}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const box = ref.current
    if (open && !box.open) box.showModal()
    if (!open && box.open) box.close()
  }, [open])
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      {open && <div className="sheet-body"><h2>{title}</h2>{children}</div>}
    </dialog>
  )
}
