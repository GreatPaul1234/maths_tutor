import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'
import ClassSheet from './ClassSheet.jsx'
import { levelName, useStore } from '../store.jsx'

const LINKS = [
  { to: '/', name: 'Home', icon: 'home', end: true },
  { to: '/tutor', name: 'Ask Tutor', icon: 'chat' },
  { to: '/progress', name: 'Progress', icon: 'chart' },
]

function listen(done) {
  window.addEventListener('online', done)
  window.addEventListener('offline', done)
  return () => {
    window.removeEventListener('online', done)
    window.removeEventListener('offline', done)
  }
}
export const useOnline = () => useSyncExternalStore(listen, () => navigator.onLine)

export default function Layout({ title, back, onBack, right, tabs = true, wide = false, children, foot }) {
  const { level } = useStore()
  const [choosing, setChoosing] = useState(false)

  useEffect(() => {
    document.title = title ? `${title} | Maths Tutor` : 'Maths Tutor'
  }, [title])

  return (
    <div className={`shell${tabs ? ' has-tabs' : ''}`}>
      <aside className="side">
        <Link to="/" className="brand">Maths Tutor</Link>
        <nav aria-label="Main">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end}><Icon name={l.icon} />{l.name}</NavLink>)}
        </nav>
        <button type="button" className="side-class" onClick={() => setChoosing(true)}>
          <span>Your class</span>
          <b>{levelName(level)}</b>
        </button>
        <Link to="/settings" className="side-settings"><Icon name="settings" />Settings and about</Link>
      </aside>
      <main className={wide ? 'main wide' : 'main'}>
        {(back || onBack) && (
          <header className="top">
            {onBack
              ? <button type="button" className="back" aria-label="Back" onClick={onBack}><Icon name="back" /></button>
              : <Link className="back" aria-label="Back" to={back}><Icon name="back" /></Link>}
            <p className="top-title">{title}</p>
            {right}
          </header>
        )}
        {children}
      </main>
      {foot}
      {tabs && (
        <nav className="tabs" aria-label="Main">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end}><Icon name={l.icon} />{l.name}</NavLink>)}
        </nav>
      )}
      <ClassSheet open={choosing} onClose={() => setChoosing(false)} />
    </div>
  )
}
