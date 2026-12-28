import { explain } from './explain.js'
import { near, num, parseSide, solve } from './maths.js'

/*
  Writes the steps from an equation, for when the model sends only the equation
  or makes a mistake in its own sums.
*/

const step = (text, maths) => ({ text, maths })
const N = '(\\d+(?:\\.\\d+)?)'
const T = '(\\d+(?:\\.\\d+)?(?:/12)?)'
const years = (t) => (t.includes('/') ? Number(t.split('/')[0]) / 12 : Number(t))

// (P × R × T) ÷ 100 in any of its forms
function interestOf(equation) {
  const e = equation.replace(/[₦,\s]/g, '').replace(/\*/g, '×')
  const read = (find, m, keys) => {
    const p = { type: 'interest', find }
    keys.forEach((k, i) => {
      const v = m[i + 1]
      if (k === 'T') {
        p.T = years(v)
        if (v.includes('/')) p.months = Number(v.split('/')[0])
      } else p[k] = Number(v)
    })
    return p
  }
  const forms = [
    ['I', `^x=\\(${N}×${N}×${T}\\)÷100$`, ['P', 'R', 'T']],
    ['A', `^x=${N}\\+\\(${N}×${N}×${T}\\)÷100$`, ['P', 'P', 'R', 'T']],
    ['P', `^\\(x×${N}×${T}\\)÷100=${N}$`, ['R', 'T', 'I']],
    ['R', `^\\(${N}×x×${T}\\)÷100=${N}$`, ['P', 'T', 'I']],
    ['T', `^\\(${N}×${N}×x\\)÷100=${N}$`, ['P', 'R', 'I']],
  ]
  for (const [find, form, keys] of forms) {
    const m = e.match(new RegExp(form))
    if (m && (find !== 'A' || m[1] === m[2])) return read(find, m, keys)
  }
  return null
}

// x = (5 + 3) − 4 becomes 5 + 3 = 8, then 8 − 4 = 4
function sums(right) {
  const steps = []
  let left = right.replace(/₦|,(?=\d{3})/g, '')
  for (let i = 0; i < 6; i += 1) {
    const m = left.match(/\(([^()]+)\)/)
    if (!m) break
    const v = parseSide(m[1]).b
    if (!near(v, Math.round(v * 100) / 100) || v < 0) return null
    if (/[+−×÷*/-]/.test(m[1])) steps.push(step(steps.length ? 'Do the next brackets.' : 'Do the sum in the brackets first.', `${m[1]} = ${num(v)}`))
    left = left.replace(m[0], String(Math.round(v * 100) / 100))
  }
  if (left.includes('(')) return null
  if (/[+−×÷*/]|\s-\s/.test(left.trim())) {
    const mixed = /[+−]/.test(left) && /[×÷]/.test(left)
    steps.push(step(steps.length ? 'Then finish it.' : mixed ? 'Multiply or divide first, then add or take away.' : 'Work this out.', `${left.trim()} = ${num(parseSide(left).b)}`))
  }
  return steps.length ? steps : null
}

// kx + b = c without showing x
function backwards(l, c) {
  const steps = []
  let rest = c
  if (!near(l.b, 0)) {
    rest = c - l.b
    steps.push(l.b > 0
      ? step(`Take away the ${num(l.b)} first.`, `${num(c)} − ${num(l.b)} = ${num(rest)}`)
      : step(`Add the ${num(-l.b)} back first.`, `${num(c)} + ${num(-l.b)} = ${num(rest)}`))
  }
  if (!near(l.a, 1)) steps.push(step(`That is ${num(l.a)} equal parts. Share it by ${num(l.a)}.`, `${num(rest)} ÷ ${num(l.a)} = ${num(rest / l.a)}`))
  return steps
}

export function workingFor(equation, level) {
  const [left, right] = equation.split('=').map((s) => s.trim())
  const interest = interestOf(equation)
  if (interest) {
    const e = explain(interest, level)
    if (e.checked && near(e.answer, solve(equation))) return { steps: e.steps, lines: e.lines, intro: e.intro }
  }
  if (left === 'x' && !right.includes('x')) return { steps: sums(right) ?? [step('Work this out.', `${right} = ${num(parseSide(right).b)}`)] }

  let l = parseSide(left)
  let r = parseSide(right)
  // thirds and sixths don't make neat decimals, so clear them out first
  const neat = (v) => near(v, Math.round(v * 100) / 100)
  if (![l.a, l.b, r.a, r.b].every(neat)) {
    const whole = (v) => near(v, Math.round(v))
    const k = Array.from({ length: 60 }, (_, i) => i + 2).find((n) => [l.a, l.b, r.a, r.b].every((v) => whole(v * n)))
    if (k) {
      const times = (v) => ({ a: Math.round(v.a * k), b: Math.round(v.b * k) })
      l = times(l)
      r = times(r)
      const e = explain({ type: 'equation', text: equation, letter: 'x', l, r }, 'jss')
      return { steps: [step('Call the number we are looking for x.', equation), step(`Multiply both sides by ${k} to clear the fractions.`, e.steps[0].maths), ...e.steps.slice(1).map((s) => step(s.text, s.maths))] }
    }
  }
  if (level === 'primary' && near(r.a, 0) && l.a > 0) {
    const steps = backwards(l, r.b)
    if (steps.length) return { steps }
  }
  const e = explain({ type: 'equation', text: equation, letter: 'x', l, r }, 'jss')
  const same = e.steps[0].maths.replace(/[\s,]/g, '') === equation.replace(/[\s,]/g, '')
  return {
    steps: [
      step(level === 'primary' ? 'Call the number we are looking for x.' : 'Let x be the number we are looking for.', equation),
      ...(same ? [] : [step('Put like things together.', e.steps[0].maths)]),
      ...e.steps.slice(1).map((s) => step(s.text, s.maths)),
    ],
  }
}

// What the answer is counted in, read from the part of the question that asks
export function unitOf(question, equation = '') {
  const interest = interestOf(equation)
  if (interest) return { R: 'percent', T: 'years' }[interest.find] ?? 'naira'
  const parts = question.split(/(?<=[.?!])\s+/).filter(Boolean)
  const ask = parts.filter((s) => /\?|\b(how|what|which|find|give|name|calculate|work out)\b/i.test(s)).pop() ?? question
  const money = /₦|naira|\bN\d/i.test(question)
  if (/\brate\b|per\s?cent(age)?\b.*\?|what %/i.test(ask) && !/\d\s*%/.test(ask)) return 'percent'
  if (/how many (more )?years|how long|\bfor what time\b|number of years/i.test(ask) && /%|interest/i.test(question)) return 'years'
  if (/how many years old/i.test(ask)) return 'years'
  if (/\bwhen will\b|^when\b|how many|number of|which number|what number|the number/i.test(ask)) return ''
  if (/\bage\b|\bold\b/i.test(ask) || (/\bages?\b|\byears old\b/i.test(question) && !money)) return 'years'
  return money ? 'naira' : ''
}
