import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import Icon from '../components/Icon.jsx'
import { Answer, SimpleAnswer } from '../components/Answer.jsx'
import { Bar, Button, Note, Sheet, StepDots } from '../components/ui.jsx'
import NotFound from './NotFound.jsx'
import { TOPICS, lessonsFor } from '../data/lessons.js'
import { diffBar, explain, explainSimply, groupBar, hintFor, whatWentWrong, whyRight } from '../lib/explain.js'
import { near, readAnswer } from '../lib/maths.js'
import { makeSet } from '../lib/questions.js'
import { useStore } from '../store.jsx'
import { useTutor } from '../tutor.jsx'

const COUNT = 5

function correctNote(q) {
  const p = { ...q.problem }
  if (p.type === 'interest' && ['P', 'R', 'T'].includes(p.find)) p[p.find] = q.answer
  return whyRight(p)
}

function Working({ q, level }) {
  const [simple, setSimple] = useState(false)
  const p = q.problem
  if (simple) return <div className="card"><SimpleAnswer simple={explainSimply(p)} /></div>
  const answer = explain(p, level)
  const picture = level !== 'primary' && (p.type === 'groups' ? groupBar(p, 'x') : p.type === 'diff' ? diffBar(p) : null)
  return (
    <div className="card">
      {picture && <Bar {...picture} />}
      <Answer answer={answer} />
      <Button look="yellow" onClick={() => setSimple(true)}>Explain it more simply</Button>
    </div>
  )
}

export default function Practice() {
  const { topic } = useParams()
  return Object.hasOwn(TOPICS, topic) ? <PracticeView topic={topic} /> : <NotFound />
}

function PracticeView({ topic }) {
  const go = useNavigate()
  const { level: chosen, savePractice } = useStore()
  const { ask } = useTutor()
  const [level, setLevel] = useState(chosen)
  const [round, setRound] = useState(0)
  const set = useMemo(() => makeSet(topic, level, COUNT), [topic, level, round])
  const [at, setAt] = useState(0)
  const [marks, setMarks] = useState([])
  const [typed, setTyped] = useState('')
  const [state, setState] = useState('open') // open, empty, wrong, right, shown
  const [wrong, setWrong] = useState('')
  const [hint, setHint] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [review, setReview] = useState(null)
  const input = useRef(null)
  const heading = useRef(null)
  const q = set[at]

  const begin = () => {
    setRound((r) => r + 1)
    setAt(0)
    setMarks([])
    clean()
    setReview(null)
  }
  function clean() {
    setTyped('')
    setState('open')
    setWrong('')
    setHint(false)
  }

  // a new class means new questions
  useEffect(() => {
    if (chosen !== level) {
      setLevel(chosen)
      begin()
    }
  }, [chosen])

  useEffect(() => { if (at > 0) { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }) } }, [at])

  // only the first try counts towards the score
  const mark = (ok) => setMarks((m) => (m[at] === undefined ? Object.assign([...m], { [at]: ok }) : m))

  const check = (e) => {
    e?.preventDefault()
    if (state === 'right' || state === 'shown') return
    const value = readAnswer(typed)
    if (value === null) {
      setState('empty')
      input.current?.focus()
      return
    }
    if (near(value, q.answer)) {
      mark(true)
      setState('right')
    } else {
      mark(false)
      setWrong(whatWentWrong(q.problem, value))
      setState('wrong')
    }
  }
  const again = () => {
    setState('open')
    setTyped('')
    input.current?.focus()
  }
  const show = () => {
    mark(false)
    setState('shown')
  }
  const next = () => {
    if (at + 1 === COUNT) savePractice({ topic, level, right: marks.filter(Boolean).length, total: COUNT })
    clean()
    setAt(at + 1)
  }

  if (at === COUNT) {
    const score = marks.filter(Boolean).length
    const firstLesson = lessonsFor(topic)[0]
    const missed = marks.map((ok, i) => (ok ? null : i)).filter((i) => i !== null)
    const low = score <= 2
    return (
      <Layout title="Practice finished" back={`/topic/${topic}`} tabs={false}>
        <div className="yellow-page">
          <div className="grow-middle">
            <p className="score"><b>{score}</b> of {COUNT}</p>
            <h1 ref={heading} tabIndex={-1}>{score === COUNT ? 'All correct!' : low ? 'This one takes practice' : 'Well done'}</h1>
            <ul className="marks">
              {marks.map((ok, i) => (
                <li key={i} className={ok ? 'ok' : 'no'}><Icon name={ok ? 'tick' : 'cross'} weight={3} /><span className="sr">Question {i + 1} {ok ? 'right' : 'wrong'}</span></li>
              ))}
            </ul>
            <p>{score === COUNT ? 'You got every question right the first time.' : low ? 'Go over the lesson again. It is short, and the questions will feel easier after.' : 'This counts the ones you got right the first time.'}</p>
          </div>
          {low && <Button to={`/lesson/${firstLesson.id}`}>Go over the lesson</Button>}
          {missed.length > 0 && <Button look={low ? 'line' : 'ink'} onClick={() => setReview(missed[0])}>See what went wrong</Button>}
          <Button look={score === COUNT ? 'ink' : 'line'} onClick={begin}>Practise again</Button>
          <Button look="line" to="/">Back to home</Button>
        </div>
        <Sheet open={review !== null} onClose={() => setReview(null)} title={review === null ? '' : `Question ${review + 1}`}>
          {review !== null && (
            <>
              <p className="story">{set[review].text}</p>
              <Working key={review} q={set[review]} level={level} />
              {missed.find((i) => i > review) !== undefined && <Button onClick={() => setReview(missed.find((i) => i > review))}>Next one I missed</Button>}
              <Button look="line" onClick={() => { ask(set[review].text, level); go('/tutor') }}>Ask the Tutor about this</Button>
              <Button look="line" onClick={() => setReview(null)}>Close</Button>
            </>
          )}
        </Sheet>
      </Layout>
    )
  }

  const done = state === 'right' || state === 'shown'
  const unit = { naira: ['₦', ''], years: ['', 'years'], percent: ['', '%'], '': ['', ''] }[q.unit]
  const look = { empty: 'bad', wrong: 'bad', right: 'good' }[state] ?? ''
  return (
    <Layout title={`Question ${at + 1} of ${COUNT}`} onBack={() => (at === 0 && marks.length === 0 ? go(`/topic/${topic}`) : setLeaving(true))} tabs={false}>
      <StepDots at={at + 1} of={COUNT} />
      <form className="pad grow stack" onSubmit={check} noValidate>
        <h1 className="question" ref={heading} tabIndex={-1}>{q.text}</h1>
        {hint && !done && <Note tone="tip" title="Hint">{hintFor(q.problem)}</Note>}
        {state !== 'shown' && (
          <div className="field-wrap">
            <label htmlFor="answer">Your answer</label>
            <div className={`field ${look}`}>
              {unit[0] && <span aria-hidden="true">{unit[0]}</span>}
              <input id="answer" ref={input} type="text" inputMode="decimal" autoComplete="off" placeholder="0" maxLength={16} value={typed} readOnly={state === 'right'} aria-invalid={look === 'bad'} aria-describedby="feedback" onChange={(e) => { setTyped(e.target.value); if (state !== 'right') setState('open') }} />
              {unit[1] && <span className="field-unit">{unit[1]}</span>}
            </div>
          </div>
        )}
        <div id="feedback" aria-live="polite" className="stack">
          {state === 'empty' && <p className="field-error">{typed.trim() ? 'Type numbers only, like 750.' : 'Type a number first, then check.'}</p>}
          {state === 'right' && <Note tone="good" title="Correct">{correctNote(q)}</Note>}
          {state === 'wrong' && <Note tone="bad" title="Not yet">{wrong}</Note>}
          {state === 'shown' && <Working q={q} level={level} />}
        </div>
        {!hint && (state === 'open' || state === 'empty') && <Button look="line" onClick={() => setHint(true)}>Give me a hint</Button>}
        <div className="push" />
        {(state === 'open' || state === 'empty') && <button type="submit" className="btn btn-ink">Check my answer</button>}
        {state === 'wrong' && <Button onClick={again}>Try again</Button>}
        {state === 'wrong' && <Button look="line" onClick={show}>Explain this to me</Button>}
        {done && <Button onClick={next}>{at + 1 === COUNT ? 'See my score' : 'Next question'}</Button>}
        {state === 'right' && <Button look="line" onClick={() => setState('shown')}>Show me the working</Button>}
      </form>
      <Sheet open={leaving} onClose={() => setLeaving(false)} title="Stop practising?">
        <p>You have done {marks.length} of {COUNT} questions. You will start from question 1 next time.</p>
        <Button onClick={() => setLeaving(false)}>Keep going</Button>
        <Button look="line" to={`/topic/${topic}`}>Stop for now</Button>
      </Sheet>
    </Layout>
  )
}
