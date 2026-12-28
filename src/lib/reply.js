import { near, parseSide, solve, withUnit, isRounded } from './maths.js'
import { unitOf, workingFor } from './working.js'

/*
  Checks what the language model wrote before a pupil sees it.
  The model reads the question and writes an equation. The website does the sums.
*/

const UNITS = ['naira', 'years', 'percent', '']
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const WORDS = { twice: 2, double: 2, doubled: 2, doubles: 2, half: 2, thrice: 3, triple: 3, third: 3, quarter: 4, dozen: 12, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }
const digits = (t) => (t.replace(/,(?=\d{3})/g, '').match(/\d+(\.\d+)?/g) ?? []).map(Number)
const numbersIn = (t) => [...digits(t), ...(t.toLowerCase().match(/[a-z]+/g) ?? []).map((w) => WORDS[w]).filter(Boolean)]

// Every number in the equation must come from the question. 100 and 12 come from percent and months.
export function numbersMatch(equation, question) {
  const said = numbersIn(question)
  return digits(equation).every((n) => [1, 2, 12, 100].includes(n) || said.includes(n) || said.some((a) => near(a / 12, n)))
}

// Percent means "out of 100", and a yearly rate needs months turned into years.
export function interestFits(equation, question) {
  if (!/%|per\s?cent/i.test(question)) return true
  const used = digits(equation)
  if (!used.includes(100)) return false
  const months = question.match(/(\d+)\s*months?\b/i)
  return !months || used.includes(12) || used.some((n) => near(n, Number(months[1]) / 12))
}

// Nobody has 4.8 goats. When the question counts things, the answer must be a whole number.
export function wholeEnough(x, question) {
  const ask = question.split(/(?<=[.?!])\s+/).filter((s) => /\bhow many\b/i.test(s)).pop()
  if (!ask || /how many (more )?(years|months|weeks|days|hours|minutes|litres|liters|kilo|kg|km|metres|meters|miles|feet|inches|pounds|ounces|gallons|cups|grams|times|naira|percent)/i.test(ask)) return true
  return near(x, Math.round(x))
}

function lineIsTrue(line, x) {
  if (!line.includes('=')) return true
  const plain = line.replace(/₦/g, '')
  if (/[A-Za-z]/.test(plain.replace(/x/g, ''))) return true
  if (plain.includes('x')) {
    const found = solve(plain)
    return found !== null && Math.abs(found - x) < 0.006
  }
  try {
    const values = plain.split('=').map((s) => parseSide(s).b)
    return values.every((v) => Math.abs(v - values[0]) < 0.006 + 1e-6 * Math.abs(values[0]))
  } catch {
    return false
  }
}

export function readReply(raw, question, level = 'jss') {
  if (!raw || typeof raw !== 'object') return { status: 'unsure' }
  if (raw.status === 'offtopic') return { status: 'offtopic' }
  if (raw.status === 'unclear') return { status: 'unclear', why: text(raw.message, 240) }
  if (raw.status !== 'ok' || raw.sure === false) return { status: 'unsure' }

  const equation = text(raw.equation, 160)
  const x = solve(equation)
  if (x === null || x <= 0 || !numbersMatch(equation, question) || !interestFits(equation, question) || !wholeEnough(x, question)) return { status: 'unsure' }

  const unit = UNITS.includes(raw.unit) ? raw.unit : unitOf(question, equation)
  const written = (Array.isArray(raw.steps) ? raw.steps : []).slice(0, 8).map((s) => ({ text: text(s?.text, 240), maths: text(s?.maths, 120) })).filter((s) => s.text || s.maths)
  const agrees = Math.abs(Number(raw.answer) - x) < 0.006 && written.length > 0 && written.every((s) => lineIsTrue(s.maths, x))
  return {
    status: 'ok',
    answer: {
      value: x,
      headline: (agrees && text(raw.headline, 120)) || `The answer is ${withUnit(x, unit)}`,
      ...(agrees ? { steps: written } : workingFor(equation, level)),
      bars: [],
      checked: true,
      rounded: isRounded(x),
    },
  }
}
