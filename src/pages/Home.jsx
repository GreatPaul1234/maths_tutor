import { useState } from 'react'
import { Link } from 'react-router-dom'
import Layout, { useOnline } from '../components/Layout.jsx'
import ClassSheet from '../components/ClassSheet.jsx'
import Icon from '../components/Icon.jsx'
import { Bar, Button, Meter } from '../components/ui.jsx'
import { LESSONS, TOPICS, lessonsFor } from '../data/lessons.js'
import { levelName, useStore } from '../store.jsx'

const PICTURES = {
  word: (level) => ({ parts: [1, 2, 3].map(() => ({ label: level === 'primary' ? '?' : 'x', size: 1, tone: 'unknown' })).concat({ label: '200', size: 1.4, tone: 'known' }) }),
  interest: () => ({ parts: [{ label: '₦1,000', size: 3, tone: 'unknown' }, { label: '+ ₦100', size: 1.4, tone: 'total' }] }),
}

function TopicCard({ id, level, started, finished }) {
  const all = lessonsFor(id)
  const done = all.filter((l) => finished.includes(l.id)).length
  const words = `${done} of ${all.length} lessons done`
  return (
    <Link to={`/topic/${id}`} className="topic">
      <Bar {...PICTURES[id](level)} />
      <span className="topic-name">{TOPICS[id].name}<Icon name="next" /></span>
      <span className="soft small">{started ? words : TOPICS[id].short}</span>
      {started && <Meter value={done / all.length} label={words} />}
    </Link>
  )
}

export default function Home() {
  const { level, lessons, last, practice } = useStore()
  const [choosing, setChoosing] = useState(false)
  const online = useOnline()
  const started = lessons.length > 0 || practice.length > 0 || Boolean(last)
  const next = LESSONS.find((l) => l.id === last) ?? (lessons.length ? LESSONS.find((l) => !lessons.includes(l.id)) : null)

  return (
    <Layout title="Home" wide>
      <div className="hero">
        <div className="hero-bar">
          <button type="button" className="class-chip" onClick={() => setChoosing(true)}><span className="sr">Your class: </span>{levelName(level)}<Icon name="down" size={18} /></button>
          <Link to="/settings" className="square" aria-label="Settings and about"><Icon name="settings" /></Link>
        </div>
        <h1>{started ? 'Welcome back' : 'Let’s do some maths'}</h1>
        {!started && <p>Type a question, or start with a topic.</p>}
        <Button to="/tutor" icon="chat">Ask the Tutor</Button>
      </div>
      <div className="pad">
        {!online && <p className="offline"><Icon name="offline" />You are offline. Lessons and practice still work.</p>}
        {next && (
          <Link to={`/lesson/${next.id}`} className="carry">
            <span><small>{next.id === last ? 'Carry on from last time' : 'Next lesson'}</small><b>{next.title[level]}</b></span>
            <Icon name="next" />
          </Link>
        )}
        <h2>{started ? 'Your topics' : 'Pick a topic'}</h2>
        <div className="topics">
          {Object.keys(TOPICS).map((id) => <TopicCard key={id} id={id} level={level} started={started} finished={lessons} />)}
        </div>
      </div>
      <ClassSheet open={choosing} onClose={() => setChoosing(false)} />
    </Layout>
  )
}
