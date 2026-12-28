import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout, { useOnline } from '../components/Layout.jsx'
import Icon from '../components/Icon.jsx'
import { Answer, SimpleAnswer } from '../components/Answer.jsx'
import { Button } from '../components/ui.jsx'
import { hasModel, wake } from '../lib/model.js'
import { money, withUnit } from '../lib/maths.js'
import { levelName, useStore } from '../store.jsx'
import { useTutor } from '../tutor.jsx'
import { IDEAS } from '../data/lessons.js'

const PENS = 'Ada bought 3 pens and a ₦200 book. She paid ₦650. How much is one pen?'
const SAVE = 'I save ₦1,000 at 5% simple interest for 2 years. How much interest do I get?'

function list(words) {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
}

function partsOf(p) {
  if (p?.type === 'groups') {
    const rest = p.c - p.b
    return [
      ...(p.b ? [{ say: `Why do we take away ${money(p.b)}?`, lines: [p.left ? `${money(p.b)} was not spent. We only want the money that went on the ${p.items}.` : `The ${money(p.c)} is for everything. The ${p.other} is inside it. We only want the ${p.items}, so we take the ${p.other} out.`, `${money(p.c)} without ${money(p.b)} is ${money(rest)}.`] }] : []),
      { say: `Why do we share by ${p.k}?`, lines: [`There are ${p.k} ${p.items} and they all cost the same.`, `So ${money(rest)} is made of ${p.k} equal parts. One part is ${p.one}.`] },
    ]
  }
  if (p?.type === 'diff') {
    return [
      { say: `Why do we take away ${withUnit(p.d, p.unit)}?`, lines: [`${p.big} has ${withUnit(p.d, p.unit)} more than ${p.small}. That makes the two parts unequal.`, 'If we take the extra out first, both parts are the same and we can share.'] },
      { say: 'Why do we share by 2?', lines: ['There are two people. After we take the extra away, they have the same.', `So half of what is left belongs to ${p.small}.`] },
    ]
  }
  if (p?.type === 'number') return [{ say: 'Why do we go backwards?', lines: ['We know the end but not the start.', 'It is like walking home. You go back the way you came, and the last turn comes first.'] }]
  if (p?.type === 'interest') {
    return [
      { say: 'Why do we divide by 100?', lines: ['Percent means out of every 100.', `${p.R ? `${p.R}% means ₦${p.R} on every ₦100` : '5% means ₦5 on every ₦100'}, so the 100 must come in somewhere.`] },
      { say: 'What does the rate mean?', lines: IDEAS.rate.lines },
    ]
  }
  if (p?.type === 'equation') return [{ say: 'Why do we do it to both sides?', lines: ['The equals sign says both sides are the same, like a scale that is level.', 'If you change only one side, the scale tips over. So we change both.'] }]
  return []
}

function Reply({ turn, last }) {
  const go = useNavigate()
  const { level } = useStore()
  const { ask, simpler, stuck, explainPart, stop, setDraft } = useTutor()
  const fix = () => {
    setDraft(turn.question)
    document.getElementById('question')?.focus()
  }
  const topic = turn.problem?.type === 'interest' || (!turn.problem && /interest/i.test(turn.question)) ? 'interest' : 'word'
  const s = turn.status

  if (s === 'thinking' || s === 'waking') {
    return (
      <div className="card">
        <div className="working" aria-hidden="true"><i /><i /><i /><i /></div>
        <h2>{s === 'waking' ? 'Still working on it' : 'Working it out'}</h2>
        <p className="soft">{s === 'waking' ? 'A new question can take about a minute. If the tutor was asleep, it needs a bit longer. Keep this page open.' : 'Reading the story, then checking the answer.'}</p>
        <Button look="line" onClick={stop}>Stop</Button>
      </div>
    )
  }
  if (s === 'ok') {
    return (
      <>
        <div className="card">{turn.simple ? <SimpleAnswer simple={turn.simple} /> : <Answer answer={turn.answer} />}</div>
        {last && !turn.isSimple && (
          <>
            <Button look="yellow" onClick={() => simpler(turn)}>Explain it more simply</Button>
            <Button look="line" onClick={() => go(`/practice/${topic}`)}>Practise questions like this</Button>
          </>
        )}
        {last && turn.isSimple && (
          <>
            <Button onClick={() => go(`/practice/${topic}`)}>I understand now</Button>
            <Button look="line" onClick={() => stuck(turn)}>I’m still stuck</Button>
          </>
        )}
      </>
    )
  }
  if (s === 'idea') {
    return (
      <div className="card">
        <h2>{turn.idea.title}</h2>
        <p>{turn.idea.lines[0]}</p>
        {turn.idea.box && <p className="xbox"><b>x</b>{turn.idea.box}</p>}
        {turn.idea.lines.slice(1).map((l) => <p key={l}>{l}</p>)}
      </div>
    )
  }
  if (s === 'part') return <div className="card">{turn.lines.map((l) => <p key={l}>{l}</p>)}{last && <Button look="line" onClick={() => stuck(turn)}>I’m still stuck</Button>}</div>
  if (s === 'stuck') {
    const parts = partsOf(turn.problem)
    return (
      <div className="card">
        <h2>That’s all right</h2>
        <p>{last ? 'Which part is confusing?' : 'Pick the part that is confusing.'}</p>
        {last && parts.map((p) => <button key={p.say} type="button" className="example" onClick={() => explainPart(turn, p.say, p.lines)}>{p.say}</button>)}
        {last && level !== 'primary' && topic === 'word' && <button type="button" className="example" onClick={() => ask('What does x mean?', level)}>What does x mean?</button>}
        <p className="soft">You can also show this to your teacher.</p>
      </div>
    )
  }
  if (s === 'offtopic') {
    return (
      <div className="card">
        <h2>I only know two topics</h2>
        <p>I can help with word problems and simple interest. Try one of these.</p>
        {[PENS, SAVE].map((q) => <button key={q} type="button" className="example" onClick={() => ask(q, level)}>{q}</button>)}
      </div>
    )
  }
  if (s === 'unclear') {
    const n = turn.missing?.length ?? 0
    return (
      <div className="card">
        <h2>{n ? `I need ${n === 1 ? 'one more thing' : 'a few more things'}` : 'Let’s check the question'}</h2>
        <p>{turn.why || `Please add ${list(turn.missing)}. Without that, I can’t work it out.`}</p>
        <Button onClick={fix}>Fix my question</Button>
      </div>
    )
  }
  if (s === 'cannot') {
    return (
      <div className="card">
        <h2>I can’t do this kind yet</h2>
        <p>{turn.why || 'I don’t want to guess and teach you something wrong. Try writing it in a shorter way, or ask your teacher.'}</p>
        <Button onClick={fix}>Change my question</Button>
        <Button look="line" to="/topic/word">See the lessons</Button>
      </div>
    )
  }
  if (s === 'limit') {
    return (
      <div className="card card-yellow">
        <h2>The tutor is done for today</h2>
        <p>You have used up today’s free time. Come back tomorrow.</p>
        <p className="soft">Lessons and practice still work.</p>
        <Button to={`/practice/${topic}`}>Go to practice</Button>
        <Button look="line" to={`/topic/${topic}`}>Go to lessons</Button>
      </div>
    )
  }
  const words = {
    unsure: ['I’m not sure about this one', 'My answer did not pass the check, so I won’t show it to you. Try writing the question in a shorter way, or ask your teacher.'],
    offline: ['You are offline', 'Turn on your data or Wi-Fi, then send it again. Lessons and practice still work.'],
    busy: ['Many people are asking now', 'Wait a minute, then send it again. Your question is still here.'],
    failed: ['The tutor did not answer', 'Something went wrong on our side. Your question is still here.'],
  }[s] ?? ['The tutor did not answer', 'Something went wrong on our side. Your question is still here.']
  return (
    <div className="card card-bad">
      <h2>{words[0]}</h2>
      <p>{words[1]}</p>
      <Button onClick={() => ask(turn.question, level)}>Send it again</Button>
      <Button look="line" onClick={fix}>Change my question</Button>
    </div>
  )
}

export default function Tutor() {
  const { level } = useStore()
  const { turns, draft, setDraft, ask, reset } = useTutor()
  const online = useOnline()
  const end = useRef(null)
  const box = useRef(null)
  const now = turns.at(-1)
  const busy = now?.status === 'thinking' || now?.status === 'waking'

  useEffect(() => {
    wake()
    const often = setInterval(() => { if (!document.hidden) wake() }, 10 * 60 * 1000)
    return () => clearInterval(often)
  }, [])

  useEffect(() => {
    if (!now) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    end.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  }, [now?.id, now?.status])

  useEffect(() => {
    const el = box.current
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight + 6, 170)}px`
  }, [draft])

  const send = (e) => {
    e?.preventDefault()
    if (!busy) ask(draft, level)
  }

  return (
    <Layout
      title="Ask the Tutor"
      back="/"
      right={turns.length ? <button type="button" className="text-button" onClick={reset}>Start again</button> : <span className="soft small">{levelName(level)}</span>}
      foot={(
        <form className="composer" onSubmit={send}>
          <label className="sr" htmlFor="question">Your question</label>
          <textarea id="question" ref={box} rows={1} maxLength={500} value={draft} placeholder={busy ? 'The tutor is busy' : 'Type your question here'} disabled={busy} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e) }} />
          <button type="submit" aria-label="Send question" disabled={busy || !draft.trim()}><Icon name="arrow" weight={3} /></button>
        </form>
      )}
    >
      <div className="pad stack chat">
        {turns.length === 0 && (
          <>
            <h1>What are you stuck on?</h1>
            <p className="soft">Type a word problem or a simple interest question, with all the numbers. Or try one of these.</p>
            {[PENS, SAVE, level === 'primary' ? 'What does 5% mean?' : 'What does x mean?'].map((q) => <button key={q} type="button" className="example" onClick={() => ask(q, level)}>{q}</button>)}
            {hasModel && !online && <p className="offline"><Icon name="offline" />You are offline. The tutor needs the internet.</p>}
          </>
        )}
        {turns.length > 0 && <h1 className="sr">Ask the Tutor</h1>}
        <div className="stack" aria-live="polite">
          {turns.map((t, i) => (
            <section key={t.id} className="turn stack" ref={i === turns.length - 1 ? end : null}>
              <p className="me">{t.say}</p>
              <Reply turn={t} last={i === turns.length - 1} />
            </section>
          ))}
        </div>
      </div>
    </Layout>
  )
}
