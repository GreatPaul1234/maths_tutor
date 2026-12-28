import { parseSide, solve } from './maths.js'

/*
  Reads a typed question and turns it into a problem shape (see explain.js).
  It must account for every number in the question. If a number is left over,
  the question means something else, so we say we can't do it rather than guess.
*/

const WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }
const N = '(\\d+(?:\\.\\d+)?)'

function tidy(raw) {
  let t = ` ${raw.normalize('NFC')} `
    .replace(/[’‘]/g, "'")
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d)\s*k\b/gi, '$1000')
    .replace(/\bNGN\s*(?=\d)/gi, '₦')
    .replace(/(^|[^A-Za-z])[N#]\s?(?=\d)/g, '$1₦')
    .replace(/₦\s+/g, '₦')
    .replace(/(?<![₦\d.])(\d+(?:\.\d+)?)\s*naira\b/gi, '₦$1')
    .replace(/(\d)\s*per\s?cent\b/gi, '$1%')
    .replace(/(\d)\s+%/g, '$1%')
    .replace(/\s+/g, ' ')
  t = t.replace(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi, (w) => WORDS[w.toLowerCase()])
  return t.trim()
}

const allNumbers = (t) => [...t.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]))
const usesAll = (t, used) => {
  const left = allNumbers(t)
  for (const u of used) {
    const i = left.indexOf(u)
    if (i < 0) return false
    left.splice(i, 1)
  }
  return left.length === 0
}
const sentences = (t) => t.split(/(?<=[.?!])\s+/)
const asked = (t) => sentences(t).filter((s) => /\?|\b(how|what|find|calculate|work out)\b/i.test(s)).pop() ?? t

function single(word) {
  const w = word.toLowerCase()
  const odd = { loaves: 'loaf', knives: 'knife', buses: 'bus', children: 'child', shelves: 'shelf' }
  if (odd[w]) return odd[w]
  if (/ies$/.test(w)) return `${w.slice(0, -3)}y`
  if (/(s|x|ch|sh|o)es$/.test(w)) return w.slice(0, -2)
  return w.replace(/s$/, '')
}

function readEquation(raw) {
  const body = raw
    .replace(/^\s*(please\s+)?(solve|find|calculate|work out)\s*(for\s+)?(the\s+)?(value of\s+)?([a-z]\s*(in|if|when|:|,))?\s*(the equation)?\s*:?/i, '')
    .replace(/[,.]?\s*(what is|find|solve for)\s+(the value of\s+)?[a-z]\s*[?.]?\s*$/i, '')
    .replace(/[?.]\s*$/, '')
  if ((body.match(/=/g) ?? []).length !== 1) return null
  const letters = [...new Set((body.match(/[a-z]/gi) ?? []).map((s) => s.toLowerCase()))]
  if (letters.length !== 1) return null
  const letter = letters[0]
  try {
    const [a, b] = body.split('=')
    const l = parseSide(a, letter)
    const r = parseSide(b, letter)
    const text = body.trim().replace(/\s+/g, ' ')
    if (solve(text, letter) === null) return { status: 'unclear', why: 'This equation does not have one answer. Check that you typed it correctly.' }
    return { type: 'equation', text, letter, l, r }
  } catch {
    return null
  }
}

function readInterest(t) {
  if (/compound/i.test(t)) return { status: 'cannot', why: 'That is compound interest. I only know simple interest.' }
  const rate = t.match(new RegExp(`${N}%`))
  const year = t.match(new RegExp(`${N} (?:years?|yrs?)\\b`, 'i'))
  const month = t.match(new RegExp(`${N} months?\\b`, 'i'))
  const inYear = !year && !month && /\b(in|for|after) (a|one|1) year\b/i.test(t)
  const ask = asked(t)
  const R = rate ? Number(rate[1]) : undefined
  let T = year ? Number(year[1]) : undefined
  let months = 0
  const used = []
  if (rate) used.push(R)
  if (year) used.push(T)
  if (month) {
    months = Number(month[1])
    used.push(months)
    T = (T ?? 0) + months / 12
    months = Math.round(T * 12)
  }
  if (inYear) {
    T = 1
    if (/\b1 year\b/.test(t)) used.push(1)
  }
  const rest = t.replace(new RegExp(`${N}%`, 'g'), ' ').replace(new RegExp(`${N} (years?|yrs?|months?)\\b`, 'gi'), ' ')
  let cash = [...rest.matchAll(new RegExp(`₦${N}`, 'g'))]
  if (!cash.length) cash = [...rest.matchAll(new RegExp(N, 'g'))]
  const amounts = cash.map((m) => Number(m[1]))
  used.push(...amounts)
  if (!usesAll(t, used)) return null
  if (/\b(amount(s|ed)?|grow|grows|grew|becomes?|became) to\b/i.test(t)) return null

  const wantsRate = /\b(rate|percentage)\b/i.test(ask) && R === undefined
  const wantsTime = /\b(how long|how many (years|months)|what time|number of years|find the time)\b/i.test(ask) && T === undefined

  // which amount is the interest?
  const isInterest = (n) => {
    const v = String(n).replace('.', '\\.')
    return new RegExp(`₦?${v} (?:as |in |of )?(?:simple )?interest|interest(?: (?!on\\b|loan|sum|principal|money|year|a\\b)[a-z]+){0,4} (?:is|was|of|got|earned|paid|reached) ₦?${v}\\b|interest on [^.?]*? (?:is|was|reached|came to|comes to) ₦?${v}\\b|earn(?:ed|s)?(?: an interest of)? ₦?${v}\\b`, 'i').test(t)
  }
  if (wantsRate || wantsTime) {
    if (amounts.length < 2 || (wantsRate && T === undefined) || (wantsTime && R === undefined)) {
      const need = []
      if (amounts.length < 1) need.push('the money saved or borrowed')
      if (amounts.length < 2) need.push('the interest')
      if (wantsRate && T === undefined) need.push('the number of years')
      if (wantsTime && R === undefined) need.push('the rate')
      return { status: 'unclear', missing: need }
    }
    if (amounts.length > 2) return null
    const i = amounts.findIndex(isInterest)
    if (i < 0 || (amounts[0] !== amounts[1] && isInterest(amounts[0]) && isInterest(amounts[1]))) return null
    const I = amounts[i]
    const P = amounts[1 - i]
    if (wantsRate && months % 3) return null
    return wantsRate ? { type: 'interest', find: 'R', P, T, I, months } : { type: 'interest', find: 'T', P, R, I, months: 0 }
  }
  if (amounts.length > 1 || /\b(beginning|original|originally|at first|extra)\b/i.test(t)) return null
  const wantsStart = /\b(principal|sum|how much (?:money )?(?:was|did|has|had) [^?]*?(?:sav|borrow|invest|deposit|put|lent|lend|start))/i.test(ask)
  const missing = []
  if (!amounts.length) missing.push(wantsStart ? 'the interest' : 'the money saved or borrowed')
  if (R === undefined) missing.push('the rate, like 5%')
  if (T === undefined) missing.push('the number of years')
  if (missing.length) return { status: 'unclear', missing }
  const [m] = amounts
  if (wantsStart || isInterest(m)) {
    if (!isInterest(m) || months % 3) return null
    return { type: 'interest', find: 'P', R, T, I: m, months }
  }
  // the question must clearly ask for the interest or for everything together, not leave us guessing
  const wantsAll = /\b(altogether|in all|pay back|repay|amount|all together|in the account|owes?|have|has|total (?!(simple )?interest))\b|\b(plus|and) (the )?(simple )?interest\b|\bwith (the )?interest\b|\btotal\?/i.test(ask) && !/\b(total|amount of) (simple )?interest\b/i.test(ask)
  const wantsInterest = /\b(how much|what|find|calculate|work out|get|give)( is| will be| was)?( the| her| his| my| their)?( total| amount of)?( simple)? interest\b(?! rate)/i.test(ask)
  if (wantsAll === wantsInterest) return null
  return { type: 'interest', find: wantsAll ? 'A' : 'I', P: m, R, T, months }
}

function readDiff(t) {
  const NAME = "([A-Z][\\w']*|(?:her|his|my|the) \\w+)"
  const ask = asked(t)
  const who = (small, big) => {
    const has = (n) => new RegExp(`\\b${n}\\b`, 'i').test(ask.replace(/.*(how|what|find)/i, '$1'))
    if (has(small) === has(big)) return null
    return has(big) ? 'big' : 'small'
  }
  const age = t.match(new RegExp(`${NAME} (?:is|was) ${N} years? (older|younger) than ${NAME}`))
  const cash = t.match(new RegExp(`${NAME} (?:gets?|got|receives?|received|has|had|takes?|took) ₦?${N} (more|less) than ${NAME}`))
  const m = age ?? cash
  if (!m) return null
  const d = Number(m[2])
  const [big, small] = /older|more/.test(m[3]) ? [m[1], m[4]] : [m[4], m[1]]
  if (!/\b(sum|total|together|add up|altogether|shared?|between|divided?)\b/i.test(t)) return { status: 'unclear', missing: [age ? 'what their ages add up to' : 'the money they have together'] }
  const others = allNumbers(t)
  others.splice(others.indexOf(d), 1)
  if (!others.length) return { status: 'unclear', missing: [age ? 'what their ages add up to' : 'the money they have together'] }
  if (others.length !== 1) return null
  if (/\b(twice|double|triple|times|half|three|each)\b/i.test(t)) return null
  const [c] = others
  const wants = who(small, big)
  if (!wants) return null
  if (c <= d) return { status: 'unclear', why: 'The total is smaller than the difference, so the numbers don’t fit. Check them again.' }
  return { type: 'diff', d, c, small, big, unit: age ? 'years' : 'naira', ask: wants }
}

function readNumber(t) {
  if (!/\bnumber\b/i.test(t) || /\bnumbers? of\b|\bnumbers\b|\b(total|favou?rite|smaller|both)\b|[’']s number/i.test(t)) return null
  const mul = t.match(new RegExp(`\\b(?:multipl\\w+|times)(?: it)?(?: by)? ${N}|${N} times\\b|\\b(doubl\\w+|twice)\\b|\\b(tripl\\w+|thrice)\\b`, 'i'))
  const add = t.match(new RegExp(`\\b(?:adds?|adding|plus|increased by) ${N}|${N} is added`, 'i'))
  const sub = t.match(new RegExp(`\\b(?:subtracts?|subtracting|minus|takes? away|reduced by) ${N}|${N} is (?:taken away|subtracted)`, 'i'))
  if (add && sub) return null
  if (!mul && !add && !sub) return null
  const k = !mul ? 1 : mul[3] ? 2 : mul[4] ? 3 : Number(mul[1] ?? mul[2])
  const op = add ?? sub
  if (mul && op && op.index < mul.index) return null
  const size = op ? Number(op[1] ?? op[2]) : 0
  const used = []
  if (mul && !mul[3] && !mul[4]) used.push(k)
  if (op) used.push(size)
  const rest = allNumbers(t)
  used.forEach((u) => rest.splice(rest.indexOf(u), 1))
  if (!rest.length) return { status: 'unclear', missing: ['the final answer you got'] }
  if (rest.length !== 1) return null
  if (!new RegExp(`\\b(?:is|get|gets|got|gives?|equals?|makes?|result|answer)\\b[^.\\d]* ${rest[0]}\\b|= ?${rest[0]}\\b`, 'i').test(t)) return null
  return { type: 'number', k, b: sub ? -size : size, c: rest[0] }
}

function readGroups(t) {
  if (/\b(discount|profit|loss|gain|vat|tax|half|third|quarter|fraction|ratio)\b|%/i.test(t)) return null
  const ask = asked(t)
  if (!/\b(one|each|a single|1)\b/i.test(ask) && !/\b(price of|cost of|how much (is|was|does|did)) (a|an)\b/i.test(ask)) return null
  if (/\b(more|less|fewer) than\b|\b(shared?|divided?|equally|twice|double|times|triple|numbers|follow|row)\b/i.test(t)) return null
  const story = t.replace(ask, ' ')
  if (/\b(each|apiece|per)\b/i.test(story)) return null

  let cash = [...t.matchAll(new RegExp(`₦${N}`, 'g'))].map((m) => Number(m[1]))
  const counts = [...t.matchAll(new RegExp(`(?<![₦\\d.])${N} (?!years?\\b)([a-z]+(?: (?:of )?[a-z]+){0,2})`, 'gi'))]
    .map((m) => ({ k: Number(m[1]), noun: m[2], at: m.index }))
    .filter((c) => Number.isInteger(c.k) && c.k > 1)
  if (!cash.length) {
    // no naira sign typed: treat the big numbers as money
    cash = allNumbers(t).filter((n) => n >= 50 && !counts.some((c) => c.k === n && n < 50))
    if (!cash.length) return null
  }
  const things = counts.filter((c) => !cash.includes(c.k))
  const wantCount = /\b(some|many|few|several)\b/i.test(story)
  if (!things.length) {
    if (!wantCount && !/\bbought|cost|paid|spent\b/i.test(t)) return null
    const missing = ['how many there are']
    if (cash.length < 2 && /\band an? \w+/i.test(story)) missing.push('the price of the other thing')
    return { status: 'unclear', missing }
  }
  if (things.length > 1) return null
  const [{ k, noun }] = things
  if (!usesAll(ask.match(/\b1\b/) ? t.replace(/\b1\b/, 'one') : t, [k, ...cash])) return null

  // "one pen" must be about the pens that were counted
  const words = noun.split(' ').filter((w) => w !== 'of')
  const wanted = ask.toLowerCase().split(/[^a-z]+/).map(single)
  const head = words.map(single).findIndex((w) => wanted.includes(w))
  if (head < 0 && !/\beach\b/i.test(ask)) return null
  const stop = /^(and|for|at|from|with|that|which|cost|costs|in|on|to|he|she|they|equal|together|altogether|had|has|was|were|the|a|an|is|but|then|got|sold|costing)$/i
  const keep = []
  for (const w of noun.split(' ')) {
    if (stop.test(w)) break
    keep.push(w)
  }
  if (keep.at(-1) === 'of') keep.pop()
  if (!keep.length) return null
  const items = keep.join(' ').toLowerCase()
  // "exercise books" ends in the noun, "bars of soap" starts with it
  const ofAt = keep.indexOf('of')
  const nounAt = ofAt > 0 ? ofAt - 1 : keep.length - 1
  const one = `one ${keep.map((w, i) => (i === nounAt ? single(w) : w.toLowerCase())).join(' ')}`
  const item = single(keep[nounAt])
  const base = { type: 'groups', k, item, one, items }

  if (cash.length === 1) {
    if (/\b(had|has|have|with) ₦?\d/i.test(story) && !/\b(paid|pays|spent|spends|cost|costs|all|everything)\b/i.test(story)) return { status: 'unclear', missing: ['how much was spent'] }
    if (/\b(change|left|remaining|and an? \w+)\b|\b(and|plus|with) (an?|the|one) /i.test(story)) {
      return { status: 'unclear', missing: [/\b(change|left|remaining)\b/i.test(story) ? 'how much money there was at the start' : 'the price of the other thing'] }
    }
    return { ...base, b: 0, c: cash[0], other: '', left: false }
  }
  if (cash.length !== 2) return null
  // "5 shirts for ₦10,000 and a cap for ₦500": the first price is only for the shirts
  if (new RegExp(`\\b${k} ${items}(?: that| which)? (?:for|at|costs?|costing|worth|sold for) (?:a total of )?₦?\\d`, 'i').test(t)) return null
  const [c, b] = cash[0] > cash[1] ? cash : [cash[1], cash[0]]
  if (c === b) return null
  const amt = `₦?${String(b).replace('.', '\\.')}\\b`
  const first = single(words[0])

  const left = new RegExp(`${amt} (?:was |is )?(?:left|remaining|change|balance|back)|(?:left with|change of|balance of|returned|gave back|remaining) ${amt}`, 'i').test(t)
  if (left) return { ...base, b, c, other: 'change', left: true }

  if (new RegExp(`\\b(?:had|has|have|took|withdrew|got|given) ₦?${c}\\b`, 'i').test(t) && !/\b(all|everything)\b/i.test(story)) {
    return { status: 'unclear', missing: ['how much money was left, or how much was paid in all'] }
  }

  const patterns = [
    `${amt} (?:was |is |went )?(?:for|on) (?:an? |the |one )([a-z]+(?: of [a-z]+| [a-z]+)?)`,
    `(?:an?|the|one) ([a-z]+(?: of [a-z]+| [a-z]+)?) (?:that |which )?(?:costs?|costing|was|is|for|of|at|worth) ${amt}`,
    `an? ${amt} ([a-z]+(?: (?:bag|box|ride|bread))?)`,
  ]
  for (const pat of patterns) {
    const m = t.match(new RegExp(pat, 'i'))
    if (!m) continue
    const other = m[1].toLowerCase().replace(/ (that|which|and|he|she|they|for|was|is)$/, '')
    if (single(other.split(' ')[0]) === first || single(other.split(' ').at(-1)) === item) return null
    if (/^(total|price|rest|cost|sum|change)$/.test(other)) continue
    return { ...base, b, c, other, left: false }
  }
  return null
}

const IDEAS = [
  { test: /\bwhat (?:is|are|does)\b.*\b(x|letter|variable|unknown)\b/i, id: 'x' },
  { test: /\bwhat (?:is|are|does)\b.*\bequations?\b/i, id: 'equation' },
  { test: /\bwhat (?:is|are|does)\b.*\bprincipal\b/i, id: 'principal' },
  { test: /\bwhat (?:is|are|does)\b.*\brate\b/i, id: 'rate' },
  { test: /\bwhat (?:is|are|does)\b.*(\bper\s?cent(age)?\b|%)/i, id: 'percent' },
  { test: /\b(what (?:is|does)|explain|meaning of)\b.*\binterest\b/i, id: 'interest' },
]

export function readQuestion(raw) {
  const plain = raw.trim()
  if (!plain) return { status: 'empty' }
  const eq = readEquation(plain)
  if (eq) return eq.status ? eq : { status: 'ok', problem: eq }
  const t = tidy(plain)
  const numbers = allNumbers(t)
  const money = /\binterest\b|per annum|\bprincipal\b/i.test(t) || (/%/.test(t) && /\b(sav|borrow|loan|lent|lend|invest|deposit|bank)/i.test(t))
  if (numbers.length < 2) {
    const idea = IDEAS.find((i) => i.test.test(plain))
    if (idea) return { status: 'idea', id: idea.id }
  }
  if (money) {
    const r = readInterest(t)
    if (r) return r.status ? r : { status: 'ok', problem: r }
    return { status: 'cannot' }
  }
  for (const read of [readDiff, readNumber, readGroups]) {
    const r = read(t)
    if (r) return r.status ? r : { status: 'ok', problem: r }
  }
  if (numbers.length) return { status: 'cannot' }
  if (/\b(bought|buy|cost|paid|price|shared?|older|younger|equation|solve|maths?|sum)\b/i.test(t)) return { status: 'unclear', missing: ['the numbers in your question'] }
  return { status: 'offtopic' }
}
