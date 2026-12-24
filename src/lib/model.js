import { near, num, solve, withUnit } from './maths.js'

const SPACE = (import.meta.env.VITE_TUTOR_SPACE ?? '').trim()
export const hasModel = SPACE !== ''

const UNITS = ['naira', 'years', 'percent', '']
let connection = null

async function connect() {
  if (!connection) {
    connection = import('@gradio/client').then(({ Client }) => Client.connect(SPACE))
    connection.catch(() => { connection = null })
  }
  return connection
}

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

// The numbers in the equation must come from the question. 100 and 12 come from percent and months.
function numbersMatch(equation, question) {
  const read = (t) => (t.replace(/,(?=\d{3})/g, '').match(/\d+(\.\d+)?/g) ?? []).map(Number)
  const asked = read(question)
  return read(equation).every((n) => [1, 2, 12, 100].includes(n) || asked.includes(n) || asked.some((a) => near(a / 12, n)))
}

/*
  The Space exposes /explain(question, level, simpler) and returns JSON:
  { status: "ok" | "unclear" | "offtopic", headline, equation, answer, unit, steps: [{ text, maths }], message }
*/
export async function askModel({ question, level, simpler }) {
  let raw
  try {
    const app = await connect()
    const result = await app.predict('/explain', { question, level, simpler })
    raw = Array.isArray(result.data) ? result.data[0] : result.data
    if (typeof raw === 'string') raw = JSON.parse(raw)
  } catch (error) {
    const why = String(error?.message ?? error?.title ?? error)
    return { status: /quota|limit exceeded|too many requests/i.test(why) ? 'limit' : 'failed' }
  }
  if (!raw || typeof raw !== 'object') return { status: 'unsure' }
  if (raw.status === 'offtopic') return { status: 'offtopic' }
  if (raw.status === 'unclear') return { status: 'unclear', why: text(raw.message, 240) }

  const equation = text(raw.equation, 160)
  const answer = Number(raw.answer)
  const found = solve(equation)
  if (!equation || !Number.isFinite(answer) || found === null || !near(found, answer) || !numbersMatch(equation, question)) return { status: 'unsure' }
  const unit = UNITS.includes(raw.unit) ? raw.unit : ''
  const steps = (Array.isArray(raw.steps) ? raw.steps : []).slice(0, 8).map((s) => ({ text: text(s?.text, 240), maths: text(s?.maths, 120) })).filter((s) => s.text || s.maths)
  return {
    status: 'ok',
    answer: { headline: text(raw.headline, 120) || `The answer is ${unit ? withUnit(answer, unit) : num(answer)}`, steps, bars: [], checked: true },
  }
}
