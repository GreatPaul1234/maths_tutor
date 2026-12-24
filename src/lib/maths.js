// A linear expression is stored as { a, b }, meaning a*x + b.

export const near = (p, q) => Math.abs(p - q) < 1e-6 * Math.max(1, Math.abs(p), Math.abs(q))

function tokens(text, letter) {
  const clean = text
    .replace(/[₦,\s]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
  const out = []
  let i = 0
  while (i < clean.length) {
    const rest = clean.slice(i)
    const num = rest.match(/^(\d+(\.\d+)?|\.\d+)/)
    if (num) {
      out.push({ n: Number(num[0]) })
      i += num[0].length
    } else if ('+-*/()'.includes(rest[0])) {
      out.push({ op: rest[0] })
      i += 1
    } else if (rest[0].toLowerCase() === letter) {
      out.push({ x: true })
      i += 1
    } else {
      throw new Error('unknown symbol')
    }
  }
  return out
}

export function parseSide(text, letter = 'x') {
  const list = tokens(text, letter)
  let at = 0
  const op = () => list[at]?.op

  function atom() {
    const t = list[at]
    if (!t) throw new Error('incomplete')
    if (t.op === '-') {
      at += 1
      const v = atom()
      return { a: -v.a, b: -v.b }
    }
    if (t.op === '(') {
      at += 1
      const v = sum()
      if (op() !== ')') throw new Error('bracket')
      at += 1
      return v
    }
    at += 1
    if (t.x) return { a: 1, b: 0 }
    if (t.n !== undefined) return { a: 0, b: t.n }
    throw new Error('unexpected symbol')
  }

  function times(l, r) {
    if (l.a !== 0 && r.a !== 0) throw new Error('not linear')
    return { a: l.a * r.b + r.a * l.b, b: l.b * r.b }
  }

  function product() {
    let v = atom()
    while (list[at]) {
      if (op() === '*') {
        at += 1
        v = times(v, atom())
      } else if (op() === '/') {
        at += 1
        const d = atom()
        if (d.a !== 0 || d.b === 0) throw new Error('not linear')
        v = { a: v.a / d.b, b: v.b / d.b }
      } else if (list[at].x || list[at].n !== undefined || op() === '(') {
        v = times(v, atom())
      } else break
    }
    return v
  }

  function sum() {
    let v = product()
    while (op() === '+' || op() === '-') {
      const sign = op() === '+' ? 1 : -1
      at += 1
      const r = product()
      v = { a: v.a + sign * r.a, b: v.b + sign * r.b }
    }
    return v
  }

  const result = sum()
  if (at !== list.length) throw new Error('extra symbols')
  return result
}

// Returns the value of the letter, or null when there is no single answer.
export function solve(equation, letter = 'x') {
  try {
    const sides = equation.split('=')
    if (sides.length !== 2) return null
    const l = parseSide(sides[0], letter)
    const r = parseSide(sides[1], letter)
    const a = l.a - r.a
    if (near(a, 0)) return null
    const v = (r.b - l.b) / a
    return Number.isFinite(v) ? v : null
  } catch {
    return null
  }
}

const format = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 2 })
const tidy = (n) => Math.round(n * 100) / 100

export function num(n) {
  return format.format(tidy(n)).replace('-', '−')
}

export const money = (n) => (n < 0 ? `−₦${num(-n)}` : `₦${num(n)}`)

export const isRounded = (n) => !near(n, tidy(n))

export function withUnit(n, unit) {
  if (unit === 'naira') return money(n)
  if (unit === 'years') return `${num(n)} ${near(n, 1) ? 'year' : 'years'}`
  if (unit === 'percent') return `${num(n)}%`
  return num(n)
}

// Reads what a pupil typed: "1,100", "₦750", "5%", "4 years".
export function readAnswer(text) {
  const clean = text.replace(/(naira|years?|%|₦|,|\s)/gi, '').replace(/^n(?=\d)/i, '').replace(/[−–]/g, '-')
  return /^-?(\d+(\.\d+)?|\.\d+)$/.test(clean) ? Number(clean) : null
}
