import { useEffect, useState } from 'react'
import { LEVELS, useStore } from '../store.jsx'
import Icon from '../components/Icon.jsx'
import { Bar, Button } from '../components/ui.jsx'

export default function Start() {
  const { setLevel } = useStore()
  const [picked, setPicked] = useState(null)
  useEffect(() => { document.title = 'Maths Tutor' }, [])
  return (
    <main className="start">
      <div className="start-head">
        <p className="brand">Maths Tutor</p>
        <h1>Which class are you in?</h1>
        <div className="on-yellow">
          <Bar parts={[1, 2, 3].map(() => ({ label: 'pen', size: 1, tone: 'unknown' })).concat({ label: 'book ₦200', size: 1.5, tone: 'known' })} total="₦650" />
        </div>
      </div>
      <div className="start-body">
        <p className="soft">We will explain things in a way that fits your class.</p>
        {LEVELS.map((l) => (
          <button key={l.id} type="button" className="class-card" aria-pressed={picked === l.id} onClick={() => setPicked(l.id)}>
            <span><b>{l.name}</b><small>{l.note}</small></span>
            {picked === l.id && <span className="round-tick"><Icon name="tick" size={18} weight={3} /></span>}
          </button>
        ))}
        <div className="push" />
        <Button disabled={!picked} onClick={() => setLevel(picked)}>{picked ? 'Start learning' : 'Pick your class first'}</Button>
      </div>
    </main>
  )
}
