import { money, near, num, solve, isRounded, withUnit } from './maths.js'

/*
  Problem shapes used across the site
  groups:   k things at x each, plus b, makes c     { type, k, b, c, item, items, other, left }
  diff:     two shares, one is d more, total c      { type, d, c, small, big, unit, ask }
  number:   k times a number, plus b, is c          { type, k, b, c }
  equation: typed directly by the pupil             { type, text, letter }
  interest: simple interest                         { type, find, P, R, T, I, months }
*/

const step = (text, maths) => ({ text, maths })
const signed = (n) => (n < 0 ? `− ${num(-n)}` : `+ ${num(n)}`)
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function finish(out) {
  const x = solve(out.equation, out.letter)
  const ok = x !== null && near(x, out.x)
  const checked = ok && !out.reject
  const rounded = isRounded(out.answer)
  const proof = rounded && out.proof ? out.proof.replace('=', '≈') : out.proof
  return { ...out, proof, checked, rounded }
}

function blocks(p, label, tone = 'unknown') {
  if (p.k > 8) return [{ label: `${p.k} × ${label}`, size: 4, tone }]
  return Array.from({ length: p.k }, () => ({ label, size: 1, tone }))
}

export function groupBar(p, label = 'x') {
  const parts = blocks(p, label)
  if (p.b > 0) parts.push({ label: p.left ? `left ${money(p.b)}` : money(p.b), size: p.k > 5 ? 2.6 : 1.7, tone: 'known' })
  return { parts, total: money(p.c) }
}

function groups(p, level) {
  const rest = p.c - p.b
  const x = rest / p.k
  const out = {
    x,
    answer: x,
    unit: 'naira',
    headline: `${cap(p.one)} is ${money(x)}`,
    equation: p.b ? `${p.k}x + ${p.b} = ${p.c}` : `${p.k}x = ${p.c}`,
    bars: [],
    steps: [],
    reject: x <= 0,
  }
  const short = p.item.length <= 6 && p.k <= 4 ? p.item : '?'
  const away = p.left ? 'the money that was left' : `the money for the ${p.other}`
  if (level === 'primary') {
    out.bars = [groupBar(p, short)]
    if (p.b) out.steps.push(step(`Take away ${away}.`, `${num(p.c)} − ${num(p.b)} = ${num(rest)}`))
    out.steps.push(step(`Share ${money(rest)} among ${p.k} ${p.items}.`, `${num(rest)} ÷ ${p.k} = ${num(x)}`))
  } else if (level === 'jss') {
    out.steps.push(step(`We don’t know the price of ${p.one}. Call it x.`, out.equation))
    if (p.b) out.steps.push(step(`Take away ${away}. Do it on both sides.`, `${p.k}x = ${rest}`))
    out.steps.push(step(`Share it among the ${p.k} ${p.items}. Divide both sides by ${p.k}.`, `x = ${num(x)}`))
  } else {
    out.intro = `Let x be the price of ${p.one} in naira.`
    out.lines = [out.equation]
    if (p.b) out.lines.push(`${p.k}x = ${p.c} − ${p.b}`, `${p.k}x = ${rest}`)
    out.lines.push(`x = ${rest} ÷ ${p.k}`, `x = ${num(x)}`)
    out.proof = p.b ? `${p.k}(${num(x)}) + ${num(p.b)} = ${num(p.c)}` : `${p.k}(${num(x)}) = ${num(p.c)}`
  }
  return out
}

function diff(p, level) {
  const rest = p.c - p.d
  const x = rest / 2
  const askBig = p.ask === 'big'
  const answer = askBig ? x + p.d : x
  const who = askBig ? p.big : p.small
  const age = p.unit === 'years'
  const say = (n) => withUnit(n, p.unit)
  const thing = age ? 'age' : 'share'
  const out = {
    x,
    answer,
    unit: p.unit,
    headline: age ? `${who} is ${say(answer)} old` : `${who} gets ${say(answer)}`,
    equation: `x + (x + ${p.d}) = ${p.c}`,
    bars: [],
    steps: [],
    reject: x <= 0,
  }
  if (level === 'primary') {
    out.bars = [diffBar(p)]
    out.steps = [
      step(`Take away the extra ${say(p.d)} that ${p.big} has.`, `${num(p.c)} − ${num(p.d)} = ${num(rest)}`),
      step(`Now the two parts are equal. Share by 2 to get ${p.small}’s part.`, `${num(rest)} ÷ 2 = ${num(x)}`),
    ]
    if (askBig) out.steps.push(step(`Give ${p.big} the extra back.`, `${num(x)} + ${num(p.d)} = ${num(answer)}`))
  } else if (level === 'jss') {
    out.steps = [
      step(`Call ${p.small}’s ${thing} x. Then ${p.big}’s is x + ${num(p.d)}.`, out.equation),
      step('Add the two x’s together.', `2x + ${p.d} = ${p.c}`),
      step(`Take ${num(p.d)} away from both sides.`, `2x = ${rest}`),
      step('Divide both sides by 2.', `x = ${num(x)}`),
    ]
    if (askBig) out.steps.push(step(`That is ${p.small}. Add ${num(p.d)} to get ${p.big}.`, `${num(x)} + ${num(p.d)} = ${num(answer)}`))
  } else {
    out.intro = age ? `Let x be ${p.small}’s age in years.` : `Let x be ${p.small}’s share in naira.`
    out.lines = [out.equation, `2x + ${p.d} = ${p.c}`, `2x = ${rest}`, `x = ${num(x)}`]
    if (askBig) out.lines.push(`x + ${p.d} = ${num(answer)}`)
    out.proof = `${num(x)} + ${num(x + p.d)} = ${num(p.c)}`
  }
  return out
}

export function diffBar(p) {
  return {
    parts: [
      { label: p.small, size: 2, tone: 'unknown' },
      { label: p.big, size: 2, tone: 'unknown' },
      { label: `+ ${withUnit(p.d, p.unit)}`, size: 1.6, tone: 'known' },
    ],
    total: withUnit(p.c, p.unit),
  }
}

function number(p, level) {
  const rest = p.c - p.b
  const x = rest / p.k
  const add = p.b > 0
  const size = Math.abs(p.b)
  const kx = p.k === 1 ? 'x' : `${p.k}x`
  const out = {
    x,
    answer: x,
    unit: '',
    headline: `The number is ${num(x)}`,
    equation: p.b ? `${kx} ${add ? '+' : '−'} ${size} = ${p.c}` : `${kx} = ${p.c}`,
    bars: [],
    steps: [],
  }
  const back = `${num(p.c)} ${add ? '−' : '+'} ${num(size)} = ${num(rest)}`
  if (level === 'primary') {
    if (p.b) out.steps.push(step(`Go backwards. The last thing was to ${add ? 'add' : 'take away'} ${num(size)}, so ${add ? 'take it away' : 'add it back'}.`, back))
    if (p.k > 1) out.steps.push(step(`Before that, the number was multiplied by ${p.k}. So share by ${p.k}.`, `${num(rest)} ÷ ${p.k} = ${num(x)}`))
  } else if (level === 'jss') {
    out.steps.push(step('Call the number x and write the story in maths.', out.equation))
    if (p.b) out.steps.push(step(`${add ? `Take ${num(size)} away from` : `Add ${num(size)} to`} both sides.`, `${kx} = ${rest}`))
    if (p.k > 1) out.steps.push(step(`Divide both sides by ${p.k}.`, `x = ${num(x)}`))
  } else {
    out.intro = 'Let x be the number.'
    out.lines = [out.equation]
    if (p.b) out.lines.push(`${kx} = ${p.c} ${add ? '−' : '+'} ${size}`, `${kx} = ${num(rest)}`)
    if (p.k > 1) out.lines.push(`x = ${rest} ÷ ${p.k}`, `x = ${num(x)}`)
    out.proof = `${p.k === 1 ? num(x) : `${p.k}(${num(x)})`}${p.b ? ` ${signed(p.b)}` : ''} = ${num(p.c)}`
  }
  return out
}

function equation(p, level) {
  const { l, r, letter } = p
  const x = solve(p.text, letter)
  const L = letter
  const term = (a) => (near(a, 1) ? L : near(a, -1) ? `−${L}` : `${num(a)}${L}`)
  const side = (s) => {
    if (near(s.a, 0)) return num(s.b)
    return near(s.b, 0) ? term(s.a) : `${term(s.a)} ${signed(s.b)}`
  }
  const out = { x, answer: x, unit: '', letter, headline: `${L} = ${num(x)}`, equation: p.text, bars: [], steps: [], lines: [] }
  let left = { ...l }
  let right = { ...r }
  const show = () => `${side(left)} = ${side(right)}`
  const say = (text) => out.steps.push(step(text, show()))
  say(`We want to find ${L}. Start with the equation.`)
  if (near(left.a, 0)) {
    ;[left, right] = [right, left]
    say(`Swap the sides so ${L} is on the left.`)
  }
  if (!near(right.a, 0)) {
    const t = right.a
    left = { a: left.a - t, b: left.b }
    right = { a: 0, b: right.b }
    say(`${t > 0 ? `Take ${term(t)} away from` : `Add ${term(-t)} to`} both sides.`)
  }
  if (!near(left.b, 0)) {
    const t = left.b
    left = { a: left.a, b: 0 }
    right = { a: 0, b: right.b - t }
    say(`${t > 0 ? `Take ${num(t)} away from` : `Add ${num(-t)} to`} both sides.`)
  }
  if (!near(left.a, 1)) {
    const t = left.a
    left = { a: 1, b: 0 }
    right = { a: 0, b: right.b / t }
    say(`Divide both sides by ${num(t)}.`)
  }
  if (level === 'ss') {
    out.lines = out.steps.map((s) => s.maths)
    out.intro = `Solve for ${L}.`
    out.steps = []
  }
  return out
}

function interest(p, level) {
  const { find, R, T, months } = p
  let { P, I } = p
  let x
  const out = { bars: [], steps: [], lines: [] }
  const hundreds = level === 'primary'
  // 7 months does not come out evenly, so keep it as 7/12 instead of rounding
  const uneven = months > 0 && isRounded(T)
  const Tt = uneven ? `${months}/12` : num(T)
  const halfNote = months ? step('Change months to years. There are 12 months in a year.', uneven ? `${months} months = ${Tt} of a year` : `${months} ÷ 12 = ${Tt}`) : null

  if (find === 'I' || find === 'A') {
    I = (P * R * T) / 100
    const A = P + I
    x = find === 'I' ? I : A
    out.unit = 'naira'
    out.headline = find === 'I' ? `The interest is ${money(I)}` : `The total is ${money(A)}`
    out.equation = find === 'I' ? `x = (${P} × ${R} × ${T}) ÷ 100` : `x = ${P} + (${P} × ${R} × ${T}) ÷ 100`
    if (halfNote) out.steps.push(halfNote)
    if (hundreds) {
      const n = P / 100
      out.steps.push(
        step(`${num(R)}% means ${money(R)} on every ₦100. Count the ₦100s in ${money(P)}.`, `${num(P)} ÷ 100 = ${num(n)}`),
        step('Find the interest for 1 year.', `${num(n)} × ${money(R)} = ${money(n * R)}`),
      )
      if (!near(T, 1)) out.steps.push(step(uneven ? `Take ${Tt} of that.` : `Do that for ${withUnit(T, 'years')}.`, `${Tt} × ${money(n * R)} = ${money(I)}`))
    } else if (level === 'jss') {
      out.steps.push(
        step('Interest is money × rate × years, divided by 100.', `(${num(P)} × ${num(R)} × ${Tt}) ÷ 100`),
        step('Multiply first.', `${num(P * R * T)} ÷ 100`),
        step('Then divide by 100.', `${money(I)}`),
      )
    } else {
      out.lines.push('I = (P × R × T) ÷ 100', `I = (${num(P)} × ${num(R)} × ${Tt}) ÷ 100`, `I = ${num(I)}`)
      if (find === 'A') out.lines.push('A = P + I', `A = ${num(P)} + ${num(I)}`, `A = ${num(A)}`)
    }
    if (find === 'A' && level !== 'ss') out.steps.push(step('Add the money you started with.', `${num(P)} + ${num(I)} = ${num(A)}`))
    out.bars = [{ parts: [{ label: money(P), size: 2.4, tone: 'unknown' }, { label: `+ ${money(I)}`, size: 1.2, tone: 'total' }], total: find === 'A' ? money(A) : null }]
  } else if (find === 'P') {
    x = (100 * I) / (R * T)
    P = x
    out.unit = 'naira'
    out.headline = `The money at the start was ${money(x)}`
    out.equation = `(x × ${R} × ${T}) ÷ 100 = ${I}`
    if (halfNote) out.steps.push(halfNote)
    if (hundreds) {
      out.steps.push(
        step(`Think of just ₦100. At ${num(R)}% for ${withUnit(T, 'years')}, it earns this much.`, `${num(R)} × ${num(T)} = ${money(R * T)}`),
        step(`How many of those make ${money(I)}?`, `${num(I)} ÷ ${num(R * T)} = ${num(I / (R * T))}`),
        step('Each one came from ₦100.', `${num(I / (R * T))} × ₦100 = ${money(x)}`),
      )
    } else if (level === 'jss') {
      out.steps.push(
        step('Call the money at the start x. Put the numbers in the rule.', `(x × ${num(R)} × ${num(T)}) ÷ 100 = ${num(I)}`),
        step('Multiply both sides by 100.', `${num(R * T)}x = ${num(I * 100)}`),
        step(`Divide both sides by ${num(R * T)}.`, `x = ${num(x)}`),
      )
    } else {
      out.lines.push('P = (100 × I) ÷ (R × T)', `P = ${num(100 * I)} ÷ ${num(R * T)}`, `P = ${num(x)}`)
    }
  } else if (find === 'R') {
    x = (100 * I) / (P * T)
    out.unit = 'percent'
    out.headline = `The rate is ${num(x)}% a year`
    out.equation = `(${P} × x × ${T}) ÷ 100 = ${I}`
    if (halfNote) out.steps.push(halfNote)
    if (hundreds) {
      out.steps.push(
        step('Find the interest for 1 year.', `${num(I)} ÷ ${num(T)} = ${num(I / T)}`),
        step(`Find 1% of ${money(P)}.`, `${num(P)} ÷ 100 = ${num(P / 100)}`),
        step('How many of those fit into the interest for 1 year?', `${num(I / T)} ÷ ${num(P / 100)} = ${num(x)}`),
      )
    } else if (level === 'jss') {
      out.steps.push(
        step('Call the rate x. Put the numbers in the rule.', `(${num(P)} × x × ${num(T)}) ÷ 100 = ${num(I)}`),
        step('Multiply both sides by 100.', `${num(P * T)}x = ${num(I * 100)}`),
        step(`Divide both sides by ${num(P * T)}.`, `x = ${num(x)}`),
      )
    } else {
      out.lines.push('R = (100 × I) ÷ (P × T)', `R = ${num(100 * I)} ÷ ${num(P * T)}`, `R = ${num(x)}`)
    }
  } else {
    x = (100 * I) / (P * R)
    out.unit = 'years'
    out.headline = `The time is ${withUnit(x, 'years')}`
    out.equation = `(${P} × ${R} × x) ÷ 100 = ${I}`
    if (hundreds) {
      const one = (P / 100) * R
      out.steps.push(
        step(`Find ${num(R)}% of ${money(P)}. That is the interest for 1 year.`, `${num(P / 100)} × ${num(R)} = ${num(one)}`),
        step(`How many years make ${money(I)}?`, `${num(I)} ÷ ${num(one)} = ${num(x)}`),
      )
    } else if (level === 'jss') {
      out.steps.push(
        step('Call the number of years x. Put the numbers in the rule.', `(${num(P)} × ${num(R)} × x) ÷ 100 = ${num(I)}`),
        step('Multiply both sides by 100.', `${num(P * R)}x = ${num(I * 100)}`),
        step(`Divide both sides by ${num(P * R)}.`, `x = ${num(x)}`),
      )
    } else {
      out.lines.push('T = (100 × I) ÷ (P × R)', `T = ${num(100 * I)} ÷ ${num(P * R)}`, `T = ${num(x)}`)
    }
  }
  if (level === 'ss') {
    out.intro = 'P is the principal, R is the rate, T is the time in years and I is the interest.'
    if (months) out.lines.unshift(uneven ? `T = ${Tt}` : `T = ${months} ÷ 12 = ${Tt}`)
    out.steps = []
  }
  return { ...out, x, answer: x, reject: x <= 0 }
}

const makers = { groups, diff, number, equation, interest }

export function explain(problem, level) {
  return finish(makers[problem.type](problem, level))
}

// The "Explain it more simply" version. Pictures first, no x.
export function explainSimply(problem) {
  const full = explain(problem, 'primary')
  const base = { answer: full.answer, unit: full.unit, checked: full.checked, rounded: full.rounded }
  if (problem.type === 'groups') {
    const p = problem
    const rest = p.c - p.b
    const label = p.item.length <= 6 && p.k <= 4 ? p.item : '?'
    const parts = [{ text: 'Think of all the money as one bar.', bar: groupBar(p, label) }]
    if (p.b) parts.push({ text: `Cut off the ${money(p.b)}${p.left ? ' that was left' : ` for the ${p.other}`}. Only the ${p.items} stay.`, bar: { parts: blocks(p, label), total: money(rest) } })
    parts.push({ text: `Cut ${money(rest)} into ${p.k} equal parts.`, bar: { parts: blocks(p, money(full.answer).length > 5 && p.k > 4 ? num(full.answer) : money(full.answer), 'total') } })
    return { ...base, title: 'See it as a bar', parts, ending: full.headline }
  }
  if (problem.type === 'diff') {
    const p = problem
    const rest = p.c - p.d
    const half = withUnit(rest / 2, p.unit)
    const parts = [
      { text: `${p.big} has the same as ${p.small}, and a bit extra.`, bar: diffBar(p) },
      { text: 'Cut off the extra. Now both parts are the same size.', bar: { parts: [p.small, p.big].map((label) => ({ label, size: 1, tone: 'unknown' })), total: withUnit(rest, p.unit) } },
      { text: 'Cut it into 2 equal parts.', bar: { parts: [half, half].map((label) => ({ label, size: 1, tone: 'total' })) } },
    ]
    if (p.ask === 'big') parts.push({ text: `Give the extra back to ${p.big}.`, bar: { parts: [{ label: half, size: 2, tone: 'total' }, { label: `+ ${withUnit(p.d, p.unit)}`, size: 1.2, tone: 'known' }], total: withUnit(full.answer, p.unit) } })
    return { ...base, title: 'See it as a bar', parts, ending: full.headline }
  }
  if (problem.type === 'interest' && ['I', 'A'].includes(problem.find)) {
    const { P, R, T, find, months } = problem
    const uneven = months > 0 && isRounded(T)
    const year = (P * R) / 100
    const parts = [{ text: `${num(R)}% means ${money(R)} on every ₦100.`, hundreds: { count: Math.min(10, Math.max(1, Math.floor(P / 100))), rate: R } }]
    parts.push({ text: `${money(P)} has ${num(P / 100)} of those ₦100s. So 1 year gives ${money(year)}.` })
    if (!near(T, 1)) parts.push({ text: `${months ? `${months} months` : withUnit(T, 'years')} gives ${uneven ? `${months}/12` : num(T)} × ${money(year)}. That is ${money(year * T)}.` })
    if (find === 'A') parts.push({ text: `Now put it together with the ${money(P)} you started with.` })
    return { ...base, title: 'Go one ₦100 at a time', parts, ending: full.headline }
  }
  if (problem.type === 'equation') {
    return {
      ...base,
      title: `${problem.letter} is a hidden number`,
      parts: [
        { text: 'Both sides of the equals sign weigh the same, like a scale. Whatever you do to one side, do to the other.' },
        ...explain(problem, 'jss').steps.slice(1).map((s) => ({ text: s.text, maths: s.maths })),
      ],
      ending: full.headline,
    }
  }
  return { ...base, title: 'Take it one small step at a time', parts: full.steps.map((s) => ({ text: s.text, maths: s.maths })), ending: full.headline }
}

export function hintFor(p) {
  if (p.type === 'groups') {
    if (!p.b) return `The ${p.k} ${p.items} cost ${money(p.c)} together. How do you find just one?`
    return p.left
      ? `Some of the ${money(p.c)} was not spent. How much was spent on the ${p.items}?`
      : `The ${money(p.c)} has the ${p.other} money inside it. What is left if you take the ${p.other} away?`
  }
  if (p.type === 'diff') return `If ${p.big} did not have the extra ${withUnit(p.d, p.unit)}, the two of them would be equal.`
  if (p.type === 'number') return 'Start from the end and go backwards. Undo the last thing first.'
  if (p.find === 'I') return `Find ${num(p.R)}% of ${money(p.P)} first. That is the interest for 1 year.`
  if (p.find === 'A') return 'Find the interest first. Then add it to the money at the start.'
  if (p.find === 'P') return `Interest = money × rate × years ÷ 100. You know everything except the money.`
  if (p.find === 'R') return `First find the interest for just 1 year.`
  return `First find the interest for just 1 year. Then see how many years make ${money(p.I)}.`
}

// Looks for the usual mistakes so the pupil hears what went wrong, not only that it is wrong.
export function whatWentWrong(p, given) {
  const is = (n) => near(given, n)
  if (p.type === 'groups') {
    if (p.b && is(p.c / p.k)) return `You shared all ${money(p.c)} among ${p.k}. ${p.left ? 'But some of that money was not spent.' : `But the ${p.other} money is still inside it.`} Take that away first.`
    if (p.b && is(p.c - p.b)) return `That is the price of all ${p.k} ${p.items} together. Now find just one.`
    if (p.b && is((p.c + p.b) / p.k)) return `You added the ${money(p.b)}. It is already inside the ${money(p.c)}, so take it away instead.`
  }
  if (p.type === 'diff') {
    const x = (p.c - p.d) / 2
    if (is(p.c / 2)) return `You shared equally. But ${p.big} has ${withUnit(p.d, p.unit)} more, so the parts are not equal.`
    if (is(p.ask === 'big' ? x : x + p.d)) return `That one is for ${p.ask === 'big' ? p.small : p.big}. The question asks about ${p.ask === 'big' ? p.big : p.small}.`
    if (is(p.c - p.d)) return 'You took the extra away. Good. Now share what is left between the two of them.'
  }
  if (p.type === 'number') {
    if (is(p.c / p.k) && p.b) return `You only undid the multiplying. Undo the ${p.b > 0 ? 'adding' : 'taking away'} first.`
    if (is(p.c - p.b)) return `Good start. The number was also multiplied by ${p.k}, so undo that too.`
    if (p.b && is((p.c + p.b) / p.k)) return `Going backwards, you must do the opposite. ${p.b > 0 ? 'Take away' : 'Add'} ${num(Math.abs(p.b))}.`
  }
  if (p.type === 'interest') {
    const { P, R, T, I, find } = p
    if (find === 'I') {
      if (T !== 1 && is((P * R) / 100)) return `That is the interest for 1 year. The money stayed for ${num(T)} years.`
      if (is(P + (P * R * T) / 100)) return 'You added the money at the start. The question asks for the interest only.'
      if (is(P * R * T)) return 'You multiplied well. Now divide by 100, because percent means out of 100.'
    }
    if (find === 'A') {
      if (is((P * R * T) / 100)) return 'That is the interest. The question asks for everything, so add the money at the start.'
      if (T !== 1 && is(P + (P * R) / 100)) return `You added the interest for 1 year. The money stayed for ${num(T)} years.`
    }
    if (find === 'P' && is(I / (R * T))) return 'Nearly. Interest is worked out on every ₦100, so multiply by 100.'
    if (find === 'R' && T !== 1 && is((100 * I) / P)) return `That covers all ${num(T)} years. The rate is for 1 year only.`
    if (find === 'T' && is(I / (P * R))) return 'Nearly. Remember the 100 in percent.'
  }
  return 'That is not it. Read the question again, or tap “Explain this to me”.'
}

// Used on the "Correct" message.
export function whyRight(p) {
  if (p.type === 'groups') {
    const x = (p.c - p.b) / p.k
    if (!p.b) return `${p.k} ${p.items} at ${money(x)} make ${money(p.c)}.`
    return `${p.k} ${p.items} at ${money(x)} is ${money(p.k * x)}. ${p.left ? `With the ${money(p.b)} left, that makes` : `Add the ${money(p.b)} ${p.other} and you get`} ${money(p.c)}.`
  }
  if (p.type === 'diff') {
    const x = (p.c - p.d) / 2
    return `${p.small} has ${withUnit(x, p.unit)} and ${p.big} has ${withUnit(x + p.d, p.unit)}. Together that is ${withUnit(p.c, p.unit)}.`
  }
  if (p.type === 'number') {
    const x = (p.c - p.b) / p.k
    return `${p.k} × ${num(x)} is ${num(p.k * x)}. ${p.b > 0 ? `Add ${num(p.b)}` : `Take away ${num(-p.b)}`} and you get ${num(p.c)}.`
  }
  const { P, R, T } = p
  const I = (P * R * T) / 100
  const base = `${num(R)}% of ${money(P)} is ${money((P * R) / 100)} a year. ${T === 1 ? 'For 1 year' : `For ${num(T)} years`}, that is ${money(I)}`
  return p.find === 'A' ? `${base}. Add the ${money(P)} and you get ${money(P + I)}.` : `${base}.`
}
