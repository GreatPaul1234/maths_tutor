import { money, num } from './maths.js'

const NAMES = ['Ada', 'Tolu', 'Musa', 'Chidi', 'Bola', 'Aisha', 'Emeka', 'Ngozi', 'Femi', 'Zainab', 'Ibrahim', 'Kemi', 'Uche', 'Halima', 'Segun', 'Amaka', 'Yusuf', 'Funke', 'Obinna', 'Efe']
const ITEMS = [
  { item: 'pen', one: 'one pen', items: 'pens', lo: 100, hi: 400 },
  { item: 'book', one: 'one exercise book', items: 'exercise books', lo: 200, hi: 900 },
  { item: 'loaf', one: 'one loaf of bread', items: 'loaves of bread', lo: 800, hi: 2000 },
  { item: 'milk', one: 'one sachet of milk', items: 'sachets of milk', lo: 150, hi: 400 },
  { item: 'water', one: 'one bottle of water', items: 'bottles of water', lo: 200, hi: 500 },
  { item: 'tin', one: 'one tin of tomato', items: 'tins of tomato', lo: 300, hi: 900 },
  { item: 'mango', one: 'one mango', items: 'mangoes', lo: 100, hi: 500 },
  { item: 'soap', one: 'one bar of soap', items: 'bars of soap', lo: 300, hi: 1000 },
]
const EXTRAS = ['school bag', 'calculator', 'textbook', 'lunch box', 'football']
const PLACES = ['a bank', 'a cooperative society', 'a savings group']

let rand = Math.random
export const setRandom = (fn) => { rand = fn }

const pick = (list) => list[Math.floor(rand() * list.length)]
const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))
const by = (lo, hi, gap) => lo + gap * int(0, Math.floor((hi - lo) / gap))
const two = () => {
  const a = pick(NAMES)
  let b = pick(NAMES)
  while (b === a) b = pick(NAMES)
  return [a, b]
}
const yrs = (n) => `${num(n)} ${n === 1 ? 'year' : 'years'}`
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function buying(level) {
  const small = level === 'primary'
  const n = pick(NAMES)
  const it = pick(ITEMS)
  const other = pick(EXTRAS)
  const k = small ? int(2, 5) : int(2, 9)
  const x = small ? by(50, 300, 50) : by(it.lo, it.hi, 50)
  const b = small ? by(100, 1000, 100) : by(1500, 9000, 100)
  const c = k * x + b
  const text = pick([
    `${n} bought ${k} ${it.items} and a ${other} that cost ${money(b)}. The total was ${money(c)}. How much is ${it.one}?`,
    `At the market, ${n} paid ${money(c)} for ${k} ${it.items} and a ${other}. The ${other} cost ${money(b)}. Find the price of ${it.one}.`,
    `${n} spent ${money(c)}. Out of this, ${money(b)} was for a ${other} and the rest was for ${k} ${it.items}. How much did ${it.one} cost?`,
  ])
  return { text, answer: x, unit: 'naira', problem: { type: 'groups', k, b, c, item: it.item, one: it.one, items: it.items, other, left: false } }
}

function change(level) {
  const small = level === 'primary'
  const n = pick(NAMES)
  const it = pick(ITEMS)
  const k = small ? int(2, 5) : int(2, 9)
  const x = small ? by(50, 300, 50) : by(it.lo, it.hi, 50)
  const paid = [500, 1000, 2000, 5000, 10000, 20000].find((v) => v > k * x)
  const b = paid - k * x
  const text = pick([
    `${n} had ${money(paid)}. After buying ${k} ${it.items}, ${n} had ${money(b)} left. How much is ${it.one}?`,
    `${n} gave a trader ${money(paid)} for ${k} ${it.items} and got ${money(b)} change. Find the price of ${it.one}.`,
  ])
  return { text, answer: x, unit: 'naira', problem: { type: 'groups', k, b, c: paid, item: it.item, one: it.one, items: it.items, other: 'change', left: true } }
}

function transport(level) {
  const n = pick(NAMES)
  const k = int(2, level === 'ss' ? 12 : 8)
  const x = by(200, 1500, 50)
  const b = by(300, 3000, 100)
  const c = k * x + b
  const ride = pick(['taxi', 'keke', 'okada'])
  const text = pick([
    `${n} took ${k} bus trips at the same fare and one ${ride} ride of ${money(b)}. The total was ${money(c)}. How much was one bus trip?`,
    `In one week ${n} spent ${money(c)} on transport. ${money(b)} was for a ${ride} ride and the rest was for ${k} bus trips at the same fare. Find the cost of one bus trip.`,
  ])
  return { text, answer: x, unit: 'naira', problem: { type: 'groups', k, b, c, item: 'bus', one: 'one bus trip', items: 'bus trips', other: `${ride} ride`, left: false } }
}

function ages() {
  const [big, small] = two()
  const d = int(2, 12)
  const x = int(6, 30)
  const c = 2 * x + d
  const ask = rand() < 0.7 ? 'small' : 'big'
  const who = ask === 'big' ? big : small
  const text = pick([
    `${big} is ${yrs(d)} older than ${small}. The sum of their ages is ${c}. How old is ${who}?`,
    `${small} is ${yrs(d)} younger than ${big}. Together they are ${yrs(c)} old. How old is ${who}?`,
  ])
  return { text, answer: ask === 'big' ? x + d : x, unit: 'years', problem: { type: 'diff', d, c, small, big, unit: 'years', ask } }
}

function sharing(level) {
  const small_ = level === 'primary'
  const [big, small] = two()
  const d = small_ ? by(50, 300, 50) : by(100, 3000, 100)
  const x = small_ ? by(100, 1000, 50) : by(500, 10000, 100)
  const c = 2 * x + d
  const ask = rand() < 0.7 ? 'small' : 'big'
  const who = ask === 'big' ? big : small
  const text = pick([
    `${money(c)} is shared between ${big} and ${small}. ${big} gets ${money(d)} more than ${small}. How much does ${who} get?`,
    `${big} and ${small} shared ${money(c)}. ${small} got ${money(d)} less than ${big}. How much did ${who} get?`,
  ])
  return { text, answer: ask === 'big' ? x + d : x, unit: 'naira', problem: { type: 'diff', d, c, small, big, unit: 'naira', ask } }
}

function secret(level) {
  const n = pick(NAMES)
  const k = level === 'primary' ? int(2, 5) : int(2, 9)
  const x = level === 'primary' ? int(2, 12) : int(2, 40)
  let b = int(1, level === 'primary' ? 10 : 30)
  if (rand() < 0.5 && k * x > b) b = -b
  const c = k * x + b
  const size = Math.abs(b)
  const text = pick([
    `${n} thinks of a number, multiplies it by ${k} and ${b > 0 ? 'adds' : 'subtracts'} ${size}. The result is ${c}. What is the number?`,
    `A number is multiplied by ${k}, then ${size} is ${b > 0 ? 'added' : 'taken away'}. The answer is ${c}. Find the number.`,
  ])
  return { text, answer: x, unit: '', problem: { type: 'number', k, b, c } }
}

function sum(level) {
  if (level === 'primary') return { P: by(100, 2000, 100), R: pick([2, 5, 10]), T: int(1, 4) }
  if (level === 'jss') return { P: by(1000, 50000, 1000), R: int(2, 15), T: int(1, 6) }
  return { P: by(10000, 500000, 5000), R: pick([2, 2.5, 3, 4, 5, 6, 7, 7.5, 8, 9, 10, 12, 12.5, 15, 18]), T: pick([0.5, 1, 1.5, 2, 3, 4, 5, 6, 8]) }
}

function loan(find) {
  return (level) => {
    const { P, R, T } = sum(level)
    const I = (P * R * T) / 100
    const n = pick(NAMES)
    const place = pick(PLACES)
    const months = Number.isInteger(T) ? 0 : T * 12
    const time = months ? `${months} months` : yrs(T)
    const texts = {
      I: [
        `${n} saved ${money(P)} in ${place} at ${R}% simple interest per year for ${time}. How much interest will ${n} get?`,
        `${n} borrowed ${money(P)} from ${place} at ${R}% simple interest per year. How much interest will ${n} pay after ${time}?`,
      ],
      A: [
        `${n} saved ${money(P)} at ${R}% simple interest per year for ${time}. How much will ${n} have in total?`,
        `${n} borrowed ${money(P)} from ${place} at ${R}% simple interest per year. What total must ${n} pay back after ${time}?`,
      ],
      P: [
        `${n} earned ${money(I)} simple interest in ${time} at ${R}% per year. How much did ${n} save?`,
        `The simple interest on a loan from ${place} is ${money(I)} after ${time}. The rate is ${R}% per year. How much was borrowed?`,
      ],
      R: [
        `${n} saved ${money(P)} for ${time} and earned ${money(I)} simple interest. What was the rate per year?`,
        `${n} borrowed ${money(P)} from ${place} and paid ${money(I)} simple interest after ${time}. Find the rate per year.`,
      ],
      T: [
        `${n} saved ${money(P)} at ${R}% simple interest per year and earned ${money(I)} interest. How many years did it take?`,
        `${cap(place)} gives ${R}% simple interest per year. How many years must ${n} leave ${money(P)} there to earn ${money(I)} interest?`,
      ],
    }
    const answer = { I, A: P + I, P, R, T }[find]
    const unit = { I: 'naira', A: 'naira', P: 'naira', R: 'percent', T: 'years' }[find]
    const known = { P: find === 'P' ? undefined : P, R: find === 'R' ? undefined : R, T: find === 'T' ? undefined : T, I: ['I', 'A'].includes(find) ? undefined : I }
    return { text: pick(texts[find]), answer, unit, problem: { type: 'interest', find, ...known, months: find === 'T' ? 0 : months } }
  }
}

const SETS = {
  word: {
    primary: [buying, change, sharing, secret, buying],
    jss: [buying, change, ages, sharing, secret, transport],
    ss: [buying, transport, ages, sharing, secret, change],
  },
  interest: {
    primary: [loan('I'), loan('I'), loan('A'), loan('I'), loan('A')],
    jss: [loan('I'), loan('A'), loan('T'), loan('P'), loan('I'), loan('R')],
    ss: [loan('I'), loan('A'), loan('P'), loan('R'), loan('T')],
  },
}

export function makeSet(topic, level, count = 5) {
  const makers = [...SETS[topic][level]]
  for (let i = makers.length - 1; i > 0; i -= 1) {
    const j = int(0, i)
    ;[makers[i], makers[j]] = [makers[j], makers[i]]
  }
  const out = []
  const seen = new Set()
  while (out.length < count) {
    const q = makers[out.length % makers.length](level)
    if (seen.has(q.text)) continue
    seen.add(q.text)
    out.push(q)
  }
  return out
}
