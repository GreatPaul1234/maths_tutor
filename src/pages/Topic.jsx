import { Link, useParams } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import Icon from '../components/Icon.jsx'
import { Button } from '../components/ui.jsx'
import NotFound from './NotFound.jsx'
import { TOPICS, lessonsFor } from '../data/lessons.js'
import { useStore } from '../store.jsx'

export default function Topic() {
  const { topic } = useParams()
  const { level, lessons } = useStore()
  if (!Object.hasOwn(TOPICS, topic)) return <NotFound />
  const all = lessonsFor(topic)
  const now = all.find((l) => !lessons.includes(l.id))
  return (
    <Layout title={TOPICS[topic].name} back="/" tabs={false} wide>
      <div className="pad split">
        <div className="stack">
          <h1 className="page-title">{TOPICS[topic].name}</h1>
          <p className="soft">{TOPICS[topic].intro}</p>
          <h2>Lessons</h2>
          <ol className="lesson-list">
            {all.map((l, i) => {
              const done = lessons.includes(l.id)
              const here = l === now
              return (
                <li key={l.id}>
                  <Link to={`/lesson/${l.id}`} className={here ? 'lesson-row here' : 'lesson-row'}>
                    <span className={done ? 'lesson-no done' : 'lesson-no'}>{done ? <Icon name="tick" size={20} weight={3} /> : i + 1}</span>
                    <span className="lesson-name"><b>{l.title[level]}</b><small>{done ? 'Done' : here ? 'Start here' : 'Not started'}</small></span>
                    <Icon name="next" size={20} />
                  </Link>
                </li>
              )
            })}
          </ol>
        </div>
        <div className="card card-yellow push">
          <h2>Practice</h2>
          <p className="soft">5 questions. Take your time.</p>
          <Button to={`/practice/${topic}`}>Start practice</Button>
        </div>
      </div>
    </Layout>
  )
}
