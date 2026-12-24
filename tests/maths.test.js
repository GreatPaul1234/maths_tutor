import test from 'node:test'
import assert from 'node:assert/strict'
import { solve, near, readAnswer } from '../src/lib/maths.js'
import { makeSet, setRandom } from '../src/lib/questions.js'
import { explain, explainSimply, hintFor, whatWentWrong, whyRight } from '../src/lib/explain.js'
import { readQuestion } from '../src/lib/read.js'

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

test('solves equations', () => {
  assert.equal(solve('3x + 200 = 650'), 150)
  assert.equal(solve('x + (x + 5) = 31'), 13)
  assert.equal(solve('(x × 5 × 2) ÷ 100 = 300'), 3000)
  assert.equal(solve('5x + 100 = 3x + 500'), 200)
  assert.equal(solve('2(y − 3) = 10', 'y'), 8)
  assert.equal(solve('x = x'), null)
  assert.equal(solve('x × x = 4'), null)
  assert.equal(solve('alert(1) = 2'), null)
})

test('reads typed answers', () => {
  assert.equal(readAnswer('₦1,100'), 1100)
  assert.equal(readAnswer('N750'), 750)
  assert.equal(readAnswer('4 years'), 4)
  assert.equal(readAnswer('7.5%'), 7.5)
  assert.equal(readAnswer('abc'), null)
  assert.equal(readAnswer(''), null)
})

test('every practice question is right at every level, and the tutor reads it the same way', () => {
  setRandom(seeded(7))
  for (const topic of ['word', 'interest']) {
    for (const level of ['primary', 'jss', 'ss']) {
      for (let i = 0; i < 150; i += 1) {
        for (const q of makeSet(topic, level)) {
          for (const l of ['primary', 'jss', 'ss']) {
            const e = explain(q.problem, l)
            assert.ok(e.checked, q.text)
            assert.ok(near(e.answer, q.answer), `${q.text} ${e.answer} ${q.answer}`)
            assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(e)), q.text)
          }
          assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify([explainSimply(q.problem), hintFor(q.problem), whyRight(q.problem.find && !'IA'.includes(q.problem.find) ? { ...q.problem, P: q.problem.P ?? q.answer, R: q.problem.R ?? q.answer, T: q.problem.T ?? q.answer } : q.problem), whatWentWrong(q.problem, 1)])), q.text)
          const r = readQuestion(q.text)
          assert.equal(r.status, 'ok', `${q.text} ${JSON.stringify(r)}`)
          assert.ok(near(explain(r.problem, 'jss').answer, q.answer), q.text)
        }
      }
    }
  }
})

const right = [
  ['Ada bought 3 pens and a ₦200 book. She paid ₦650. How much is one pen?', 150],
  ['ada bought 3 pens and a N200 book. she paid N650. how much is one pen', 150],
  ['Ada bought three pens and a 200 naira book. She paid 650 naira. How much is one pen?', 150],
  ['5 pencils cost ₦400. How much is one pencil?', 80],
  ['Musa bought 4 mangoes and a ₦300 drink. He paid ₦1,100. Find the cost of one mango.', 200],
  ['Ada had ₦1000. She bought 3 pens and had ₦550 left. How much is each pen?', 150],
  ['Tolu is 5 years older than Musa. Together they are 31. How old is Tolu?', 18],
  ['Share ₦900 so that Bola gets ₦100 more than Chidi. How much does Chidi get?', 400],
  ['I think of a number, double it and add 7. I get 25. What is the number?', 9],
  ['3 times a number minus 4 equals 20. Find the number.', 8],
  ['3x + 200 = 650', 150],
  ['Solve for x: 2x - 5 = 11', 8],
  ['Find y if 4y = 28', 7],
  ['I save ₦1,000 at 5% simple interest for 2 years. How much interest do I get?', 100],
  ['Find the simple interest on ₦20,000 for 3 years at 5% per annum.', 3000],
  ['Kemi borrowed ₦50,000 at 6 percent simple interest for 18 months. How much interest?', 4500],
  ['Bola saved ₦2000 at 10% simple interest for 3 years. How much will she have in total?', 2600],
  ['What principal will give ₦300 simple interest in 2 years at 5% per annum?', 3000],
]
test('reads everyday questions', () => {
  for (const [text, answer] of right) {
    const r = readQuestion(text)
    assert.equal(r.status, 'ok', `${text} ${JSON.stringify(r)}`)
    const e = explain(r.problem, 'jss')
    assert.ok(e.checked && near(e.answer, answer), `${text} gave ${e.answer}`)
  }
})

const notAnswered = [
  '3 pens cost ₦50 each. How much is one pen?',
  '3 pens cost ₦50 each. How much for all?',
  'Ada had ₦1000. She bought 3 pens for ₦450. How much is one pen?',
  '5 more than twice a number is 25. Find the number.',
  'Add 3 to a number then multiply by 2. You get 20. What is the number?',
  'Ada bought 3 pens and 2 books for ₦900. How much is one pen?',
  'A car travels 60 km in 2 hours. What is its speed?',
  'I save ₦1,000 at 5% compound interest for 2 years. How much interest do I get?',
  '₦1000 amounts to ₦1200 in 4 years at simple interest. Find the rate.',
  'What is 25% of 80?',
  'Ada bought 3 pens and a ₦200 book with a ₦50 discount. She paid ₦650. How much is one pen?',
  'x + y = 10',
  'A shop sold 5 shirts for ₦10,000 and a cap for ₦500. How much is one shirt?',
  'Ada had ₦2000. She bought 3 pens and a ₦200 book. How much is one pen?',
  'Ada paid ₦900 for 3 pens and a book. The book cost ₦100 more than a pen. How much is one pen?',
  '6 boys share ₦900 equally and a girl gets ₦200. How much does each boy get after 2 days?',
  'I save ₦1,000 at 5% simple interest for 2 years then add ₦500. How much interest do I get?',
  'Bola gets twice as much as Chidi. They share ₦900. How much does Chidi get?',
  'What is 12 + 30?',
  'Ada bought some pens and a book for ₦650. How much is one pen?',
  'I save ₦1,000 at simple interest for 2 years. How much interest do I get?',
  'Who won the match yesterday?',
]
test('steps stay exact when months do not divide evenly', () => {
  const { problem } = readQuestion('Kemi borrowed ₦50,000 at 6% simple interest for 7 months. How much interest?')
  for (const level of ['primary', 'jss', 'ss']) {
    const e = explain(problem, level)
    assert.equal(e.answer, 1750)
    assert.ok(JSON.stringify([e.steps, e.lines]).includes('7/12') && !JSON.stringify([e.steps, e.lines]).includes('0.58'))
  }
})

test('never guesses when a question does not fit', () => {
  for (const text of notAnswered) assert.notEqual(readQuestion(text).status, 'ok', `${text} ${JSON.stringify(readQuestion(text))}`)
})

test('knows ideas, missing numbers and other topics', () => {
  assert.deepEqual(readQuestion('What does x mean?'), { status: 'idea', id: 'x' })
  assert.deepEqual(readQuestion('What does 5% mean?'), { status: 'idea', id: 'percent' })
  assert.equal(readQuestion('Who won the match yesterday?').status, 'offtopic')
  assert.deepEqual(readQuestion('Ada bought some pens and a book for ₦650. How much is one pen?').missing, ['how many there are', 'the price of the other thing'])
  assert.deepEqual(readQuestion('I save ₦1,000 at simple interest for 2 years. How much interest do I get?').missing, ['the rate, like 5%'])
})
