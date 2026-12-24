import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import ClearSheet from '../components/ClearSheet.jsx'
import Icon from '../components/Icon.jsx'
import { Bar, Button, Meter } from '../components/ui.jsx'
import { TOPICS, lessonsFor } from '../data/lessons.js'
import { useStore } from '../store.jsx'

function when(at) {
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const then = new Date(at)
  const gap = Math.round((day(new Date()) - day(then)) / 86400000)
  if (gap <= 0) return 'today'
  if (gap === 1) return 'yesterday'
  if (gap < 7) return then.toLocaleDateString('en-NG', { weekday: 'long' })
  return then.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })
}

const Local = () => <p className="local"><Icon name="lock" size={20} />Saved on this device only</p>

export default function Progress() {
  const { lessons, practice } = useStore()
  const [clearing, setClearing] = useState(false)
  if (!lessons.length && !practice.length) {
    return (
      <Layout title="My progress">
        <div className="pad stack grow">
          <h1>My progress</h1>
          <div className="grow-middle">
            <Bar parts={['?', '?', '?'].map((label) => ({ label, size: 1, tone: 'unknown' })).concat({ label: '0', size: 1.4, tone: 'known' })} />
            <h2>Nothing here yet</h2>
            <p className="soft">Finish a lesson or do some practice and it will show here.</p>
            <Button to="/topic/word">Start a lesson</Button>
          </div>
          <Local />
        </div>
      </Layout>
    )
  }
  const right = practice.reduce((n, p) => n + p.right, 0)
  return (
    <Layout title="My progress" wide>
      <div className="pad stack">
        <h1>My progress</h1>
        <div className="split">
          <div className="stack">
            <div className="stats">
              <p className="stat-y"><b>{lessons.length}</b>{lessons.length === 1 ? 'lesson done' : 'lessons done'}</p>
              <p className="stat-g"><b>{right}</b>right first time</p>
            </div>
            {Object.keys(TOPICS).map((id) => {
              const all = lessonsFor(id)
              const done = all.filter((l) => lessons.includes(l.id)).length
              const mine = practice.filter((p) => p.topic === id)
              const total = mine.reduce((n, p) => n + p.total, 0)
              return (
                <div key={id} className="card">
                  <h2>{TOPICS[id].name}</h2>
                  <p className="row small"><span>{done} of {all.length} lessons</span><span>{total ? `${mine.reduce((n, p) => n + p.right, 0)} of ${total} right` : 'No practice yet'}</span></p>
                  <Meter value={done / all.length} label={`${done} of ${all.length} lessons done`} />
                </div>
              )
            })}
          </div>
          <div className="stack">
            <h2>Last practice</h2>
            {practice.length === 0 && <p className="soft">You have not practised yet.</p>}
            <ul className="history">
              {practice.slice(0, 6).map((p) => <li key={p.at}><span>{TOPICS[p.topic].name}, {when(p.at)}</span><b>{p.right} of {p.total}</b></li>)}
            </ul>
            <Local />
            <Button look="line" onClick={() => setClearing(true)}>Clear my progress</Button>
          </div>
        </div>
      </div>
      <ClearSheet open={clearing} onClose={() => setClearing(false)} />
    </Layout>
  )
}
