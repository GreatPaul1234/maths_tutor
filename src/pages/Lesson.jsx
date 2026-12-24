import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import Icon from '../components/Icon.jsx'
import { Bar, Button, Hundreds, Note, Rich, StepDots } from '../components/ui.jsx'
import NotFound from './NotFound.jsx'
import { LESSONS, lessonsFor } from '../data/lessons.js'
import { useStore } from '../store.jsx'

function Block({ block }) {
  const [kind, ...rest] = block
  if (kind === 'text') return <p><Rich text={rest[0]} /></p>
  if (kind === 'story') return <p className="story"><Rich text={rest[0]} /></p>
  if (kind === 'bar') return <div className="card"><Bar parts={rest[0].map(([label, size, tone]) => ({ label, size, tone }))} total={rest[1]} /></div>
  if (kind === 'maths') return <div className="lines">{rest.map((l) => <p key={l} className="maths">{l}</p>)}</div>
  if (kind === 'equation') return <div className="card"><p className="soft small">Put them together</p><p className="equation"><Rich text={rest[0]} /></p></div>
  if (kind === 'hundreds') return <Hundreds count={rest[0]} rate={rest[1]} />
  if (kind === 'tip') return <Note tone="tip">{rest[0]}</Note>
  return (
    <dl className="pairs">
      {rest.map(([l, r]) => <div key={l}><dt><Rich text={l} /></dt><dd><Icon name="arrow" size={20} />{r}</dd></div>)}
    </dl>
  )
}

export default function Lesson() {
  const { id } = useParams()
  const lesson = LESSONS.find((l) => l.id === id)
  return lesson ? <LessonView lesson={lesson} /> : <NotFound />
}

function LessonView({ lesson }) {
  const go = useNavigate()
  const { level, openLesson, finishLesson } = useStore()
  const [at, setAt] = useState(0)
  const [choice, setChoice] = useState(null)
  const heading = useRef(null)
  const moved = useRef(false)
  const { screens, check } = lesson.levels[level]
  const total = screens.length + 1
  const all = lessonsFor(lesson.topic)
  const n = all.indexOf(lesson) + 1
  const right = choice === check.right

  useEffect(() => { openLesson(lesson.id) }, [lesson.id, openLesson])
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [at])

  const move = (to) => {
    moved.current = true
    setChoice(null)
    setAt(to)
  }
  const back = () => (at === 0 || at === total ? go(`/topic/${lesson.topic}`) : move(at - 1))

  if (at === total) {
    const next = all[n]
    return (
      <Layout title={`Lesson ${n}`} onBack={back} tabs={false}>
        <div className="yellow-page">
          <div className="grow-middle">
            <span className="big-tick"><Icon name="tick" size={44} weight={3} /></span>
            <h1 ref={heading} tabIndex={-1}>{lesson.done[level]}</h1>
            <p>{next ? 'You can go on, or try some questions on your own.' : 'That was the last lesson in this topic. Now try some questions.'}</p>
          </div>
          {next && <Button to={`/lesson/${next.id}`}>Next lesson</Button>}
          <Button look={next ? 'line' : 'ink'} to={`/practice/${lesson.topic}`}>Practise this</Button>
          <Button look="line" to={`/topic/${lesson.topic}`}>Back to lessons</Button>
        </div>
      </Layout>
    )
  }

  const testing = at === screens.length
  return (
    <Layout title={`Lesson ${n}`} onBack={back} tabs={false}>
      <StepDots at={at + 1} of={total} />
      <div className="pad grow stack">
        <h1 ref={heading} tabIndex={-1}>{testing ? 'Your turn' : screens[at].title}</h1>
        {!testing && screens[at].blocks.map((b, i) => <Block key={i} block={b} />)}
        {testing && (
          <>
            <p className="story">{check.ask}</p>
            <div className="choices" role="group" aria-label="Answers">
              {check.choices.map((c, i) => {
                const state = choice === i ? (right ? 'right' : 'wrong') : ''
                return (
                  <button key={c} type="button" className={`choice ${state}`} aria-pressed={choice === i} disabled={right && choice !== i} onClick={() => setChoice(i)}>
                    {c}{state && <Icon name={right ? 'tick' : 'cross'} weight={3} />}
                  </button>
                )
              })}
            </div>
          </>
        )}
        <div className="push" />
        {testing ? (
          <>
            <div aria-live="polite">{choice !== null && <Note tone={right ? 'good' : 'bad'} title={right ? 'Correct' : 'Not yet'}>{right ? check.yes : check.no}</Note>}</div>
            {right && <Button onClick={() => { finishLesson(lesson.id); move(total) }}>Finish lesson</Button>}
            {!right && <Button disabled>{choice === null ? 'Pick an answer' : 'Pick another answer'}</Button>}
          </>
        ) : <Button onClick={() => move(at + 1)}>Next</Button>}
      </div>
    </Layout>
  )
}
