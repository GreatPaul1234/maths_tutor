import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { explain, explainSimply } from './lib/explain.js'
import { near } from './lib/maths.js'
import { readQuestion } from './lib/read.js'
import { askModel, hasModel } from './lib/model.js'
import { IDEAS } from './data/lessons.js'

const Tutor = createContext(null)
export const useTutor = () => useContext(Tutor)

const wait = (ms) => new Promise((done) => { setTimeout(done, ms) })

function answerByRules(question, level) {
  const r = readQuestion(question)
  if (r.status === 'idea') return { status: 'idea', idea: IDEAS[r.id] }
  if (r.status !== 'ok') return r
  const answer = explain(r.problem, level)
  if (!answer.checked) {
    return answer.reject
      ? { status: 'unclear', why: 'The numbers in this question don’t fit together. Check that you typed them correctly.' }
      : { status: 'unsure' }
  }
  return { status: 'ok', answer, problem: r.problem }
}

// When the fixed rules can read every part of the question, they have the last word.
function settle(reply, rules, valueOf) {
  if (rules?.status !== 'ok') return reply
  if (reply.status !== 'ok') return rules
  return near(reply.answer.value, valueOf(rules)) ? reply : rules
}

function simplerByRules(turn) {
  return { status: 'ok', simple: explainSimply(turn.problem), problem: turn.problem }
}

export function TutorProvider({ children }) {
  const [turns, setTurns] = useState([])
  const [draft, setDraft] = useState('')
  const current = useRef(0)

  const run = useCallback(async (turn, work) => {
    current.current += 1
    const id = current.current
    const mine = () => current.current === id
    setTurns((all) => [...all.filter((t) => t.status !== 'thinking' && t.status !== 'waking'), { ...turn, id, status: 'thinking' }])
    const slow = setTimeout(() => {
      if (mine()) setTurns((all) => all.map((t) => (t.id === id ? { ...t, status: 'waking' } : t)))
    }, 8000)
    let result
    try {
      result = await work(() => !mine())
    } catch {
      result = { status: 'failed' }
    }
    clearTimeout(slow)
    if (mine()) setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...result } : t)))
  }, [])

  const ask = useCallback((text, level) => {
    const question = text.trim().slice(0, 500)
    if (!question) return
    setDraft('')
    run({ say: question, question, level }, async (stopped) => {
      if (hasModel) {
        const rules = answerByRules(question, level)
        if (rules.status === 'idea') return rules
        if (!navigator.onLine) return rules.status === 'ok' ? rules : { status: 'offline' }
        return settle(await askModel({ question, level, simpler: false, stopped }), rules, (r) => r.answer.answer)
      }
      await wait(500)
      return answerByRules(question, level)
    })
  }, [run])

  const simpler = useCallback((turn) => {
    const next = { say: 'Explain it more simply', question: turn.question, level: turn.level, isSimple: true }
    run(next, async (stopped) => {
      if (hasModel && !turn.problem) {
        const read = readQuestion(turn.question)
        const rules = read.status === 'ok' ? simplerByRules({ ...turn, problem: read.problem }) : null
        if (!navigator.onLine) return rules ?? { status: 'offline' }
        return settle(await askModel({ question: turn.question, level: turn.level, simpler: true, stopped }), rules, (r) => r.simple.answer)
      }
      await wait(400)
      return simplerByRules(turn)
    })
  }, [run])

  const stuck = useCallback((turn) => {
    current.current += 1
    setTurns((all) => [...all, { id: current.current, say: 'I’m still stuck', status: 'stuck', question: turn.question, level: turn.level, problem: turn.problem }])
  }, [])

  const explainPart = useCallback((turn, say, lines) => {
    current.current += 1
    setTurns((all) => [...all, { id: current.current, say, status: 'part', lines, question: turn.question, level: turn.level, problem: turn.problem }])
  }, [])

  const stop = useCallback(() => {
    current.current += 1
    setTurns((all) => {
      const last = all.at(-1)
      if (last) setDraft(last.question)
      return all.filter((t) => t.status !== 'thinking' && t.status !== 'waking')
    })
  }, [])

  const reset = useCallback(() => {
    current.current += 1
    setTurns([])
    setDraft('')
  }, [])

  const value = useMemo(() => ({ turns, draft, setDraft, ask, simpler, stuck, explainPart, stop, reset }), [turns, draft, ask, simpler, stuck, explainPart, stop, reset])
  return <Tutor.Provider value={value}>{children}</Tutor.Provider>
}
