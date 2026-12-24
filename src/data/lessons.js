/*
  Lesson blocks
  ['text', words]            words can use {y:unknown} {k:known} {g:total} for coloured labels
  ['story', words]           same, in larger type
  ['bar', parts, total]      parts are [label, size, tone]
  ['maths', line, line...]   worked lines
  ['pairs', [left, right]…]  words on the left, maths on the right
  ['equation', words]        big coloured equation
  ['hundreds', count, rate]  ₦100 notes, each earning the rate
  ['tip', words]
*/

const penBar = (label) => ['bar', [[label, 1, 'unknown'], [label, 1, 'unknown'], [label, 1, 'unknown'], ['₦200', 1.5, 'known']], '₦650']
const ada = 'Ada bought {y:3 pens} and a {k:₦200 book}. She paid {g:₦650}. How much is one pen?'
const tolu = 'Tolu is {k:5 years} older than Musa. Together they are {g:31}. How old is Musa?'

export const TOPICS = {
  word: {
    name: 'Word problems',
    short: 'Turn a story into maths',
    intro: 'A story hides a number. Your job is to find it.',
  },
  interest: {
    name: 'Simple interest',
    short: 'What happens when money is saved or borrowed',
    intro: 'Save money and it grows. Borrow money and you pay extra.',
  },
}

export const LESSONS = [
  {
    id: 'missing-number',
    topic: 'word',
    title: { primary: 'Find what you don’t know', jss: 'Find what you don’t know', ss: 'Choose what x stands for' },
    done: { primary: 'You can spot the missing number', jss: 'You can name the missing number', ss: 'You can define x clearly' },
    levels: {
      primary: {
        screens: [
          { title: 'Every story hides a number', blocks: [
            ['story', 'Tunde bought a {k:₦300 pie} and a {y:drink}. He paid {g:₦500}. How much is the drink?'],
            ['text', 'We know the pie. We know the total. We don’t know the drink.'],
            ['bar', [['pie ₦300', 3, 'known'], ['drink ?', 2, 'unknown']], '₦500'],
          ] },
          { title: 'The question tells you', blocks: [
            ['text', 'Look at the last sentence. It says what to find.'],
            ['story', '“How much is {y:the drink}?”'],
            ['text', 'So the drink is the missing number.'],
            ['tip', 'In our pictures, yellow is what we don’t know. Black is what we know.'],
          ] },
        ],
        check: {
          ask: 'Amina bought 2 oranges and a ₦100 sweet. She paid ₦500. How much is one orange? What don’t we know?',
          choices: ['The price of the sweet', 'The price of one orange', 'The money she paid'],
          right: 1,
          yes: 'The question asks about one orange, so that is the missing number.',
          no: 'The story already tells you that one. Look at what the question asks.',
        },
      },
      jss: {
        screens: [
          { title: 'Look for the missing number', blocks: [
            ['story', ada],
            ['text', 'We know the book and the total. We don’t know the price of one pen.'],
            penBar('?'),
          ] },
          { title: 'Give it a name', blocks: [
            ['text', 'Writing “the price of one pen” again and again is slow. So we call it x.'],
            penBar('x'),
            ['tip', 'x is a number. Here it is the price of one pen in naira. It is not the pen itself.'],
          ] },
        ],
        check: {
          ask: 'Kemi bought 5 pencils and a ₦400 ruler for ₦900. How much is one pencil? What should x be?',
          choices: ['The number of pencils', 'The price of one pencil', 'The price of the ruler'],
          right: 1,
          yes: 'We don’t know the price of one pencil, so we call it x.',
          no: 'The story already tells you that one. x is for what you don’t know.',
        },
      },
      ss: {
        screens: [
          { title: 'Say what x is, with its unit', blocks: [
            ['story', ada],
            ['text', 'Start your working with one clear line.'],
            ['maths', 'Let x be the price of one pen in naira.'],
            ['tip', '“Let x be the pen” is not enough. x must be a number of something.'],
          ] },
          { title: 'Write the rest using x', blocks: [
            ['story', tolu],
            ['text', 'Let x be Musa’s age in years. Then everything else follows.'],
            ['pairs', ['{y:Musa}', 'x'], ['{y:Tolu}', 'x + 5'], ['{g:Together}', 'x + (x + 5)']],
          ] },
        ],
        check: {
          ask: 'Bola gets ₦100 more than Chidi. Chidi gets ₦x. How much does Bola get, in naira?',
          choices: ['100x', 'x − 100', 'x + 100'],
          right: 2,
          yes: '“More than” means add, so Bola gets x + 100.',
          no: '“₦100 more than” means you add 100 to Chidi’s x.',
        },
      },
    },
  },
  {
    id: 'story-to-maths',
    topic: 'word',
    title: { primary: 'Draw the story as a bar', jss: 'Turn the story into an equation', ss: 'Turn the story into an equation' },
    done: { primary: 'You can draw a story now', jss: 'You can write equations now', ss: 'You can write equations now' },
    levels: {
      primary: {
        screens: [
          { title: 'Draw what she bought', blocks: [
            ['story', ada],
            ['text', 'Draw one box for each pen. Then draw a box for the book.'],
            penBar('pen'),
          ] },
          { title: 'Read the bar', blocks: [
            penBar('pen'),
            ['text', 'The whole bar is ₦650. The black part is ₦200. The yellow parts are the pens.'],
            ['tip', 'Cover the black part with your hand. Only the pens are left.'],
          ] },
        ],
        check: {
          ask: 'Musa bought 4 mangoes and a ₦300 drink. He paid ₦1,100. Which one matches the story?',
          choices: ['4 mangoes and ₦300 make ₦1,100', '3 mangoes and ₦400 make ₦1,100', '4 mangoes make ₦1,100'],
          right: 0,
          yes: '4 yellow boxes for the mangoes, 1 black box for the drink, and ₦1,100 in all.',
          no: 'Count again. There are 4 mangoes and a ₦300 drink, and they make ₦1,100 together.',
        },
      },
      jss: {
        screens: [
          { title: 'Read the story first', blocks: [
            ['story', ada],
            ['text', 'We do not know the price of one pen. Let’s call it x.'],
            penBar('x'),
          ] },
          { title: 'Now write it in maths', blocks: [
            ['pairs', ['{y:3 pens}', '3x'], ['{k:₦200 book}', '200'], ['{g:She paid ₦650}', '650']],
            ['equation', '{y:3x} + {k:200} = {g:650}'],
            ['tip', '3x means 3 times x. Three pens, each costing x.'],
          ] },
        ],
        check: {
          ask: 'Musa bought 4 mangoes and a ₦300 drink. He paid ₦1,100. Which equation is right?',
          choices: ['4x + 300 = 1100', '300x + 4 = 1100', '4x = 300 + 1100'],
          right: 0,
          yes: '4 mangoes is 4x. Add the ₦300 drink and you get ₦1,100.',
          no: 'There are 4 mangoes, so the 4 goes with x. The ₦300 drink is added, and the total is ₦1,100.',
        },
      },
      ss: {
        screens: [
          { title: 'Change each phrase to maths', blocks: [
            ['story', ada],
            ['text', 'Let x be the price of one pen in naira.'],
            ['pairs', ['{y:3 pens}', '3x'], ['{k:a ₦200 book}', '+ 200'], ['{g:She paid ₦650}', '= 650']],
            ['equation', '{y:3x} + {k:200} = {g:650}'],
          ] },
          { title: 'When there are two people', blocks: [
            ['story', tolu],
            ['text', 'Let x be Musa’s age. Tolu is x + 5.'],
            ['maths', 'x + (x + 5) = 31', '2x + 5 = 31'],
            ['tip', 'Use x for the smaller one. Then you add, and there are fewer minus signs to worry about.'],
          ] },
        ],
        check: {
          ask: '₦900 is shared. Bola gets ₦100 more than Chidi, and Chidi gets ₦x. Which equation is right?',
          choices: ['x + 100 = 900', '2x + 100 = 900', '2x − 100 = 900'],
          right: 1,
          yes: 'Chidi has x and Bola has x + 100. Together that is 2x + 100.',
          no: 'Add both shares: x for Chidi and x + 100 for Bola.',
        },
      },
    },
  },
  {
    id: 'solve-it',
    topic: 'word',
    title: { primary: 'Work it out', jss: 'Solve it step by step', ss: 'Solve it step by step' },
    done: { primary: 'You can work it out now', jss: 'You can solve equations now', ss: 'You can solve equations now' },
    levels: {
      primary: {
        screens: [
          { title: 'First, take away what you know', blocks: [
            penBar('pen'),
            ['text', 'The book is ₦200. Take it out of the ₦650.'],
            ['maths', '650 − 200 = 450'],
            ['text', 'So the 3 pens cost ₦450 together.'],
          ] },
          { title: 'Then share what is left', blocks: [
            ['bar', [['pen', 1, 'unknown'], ['pen', 1, 'unknown'], ['pen', 1, 'unknown']], '₦450'],
            ['text', 'There are 3 pens. Share ₦450 by 3.'],
            ['maths', '450 ÷ 3 = 150'],
            ['bar', [['₦150', 1, 'total'], ['₦150', 1, 'total'], ['₦150', 1, 'total']], null],
            ['text', 'One pen is ₦150.'],
          ] },
        ],
        check: {
          ask: 'Musa bought 4 mangoes and a ₦300 drink. He paid ₦1,100. What do you do first?',
          choices: ['Share ₦1,100 by 4', 'Take ₦300 away from ₦1,100', 'Add ₦300 to ₦1,100'],
          right: 1,
          yes: 'Take the drink away first. Then ₦800 is left for 4 mangoes.',
          no: 'The ₦1,100 still has the drink inside it. Take the drink away first.',
        },
      },
      jss: {
        screens: [
          { title: 'Remove the 200', blocks: [
            ['equation', '{y:3x} + {k:200} = {g:650}'],
            ['text', 'We want x alone. First take 200 away from both sides.'],
            ['maths', '3x + 200 − 200 = 650 − 200', '3x = 450'],
            ['tip', 'An equation is like a scale. If you take from one side, take the same from the other side.'],
          ] },
          { title: 'Then divide by 3', blocks: [
            ['maths', '3x = 450'],
            ['text', '3x means 3 times x. The opposite is to divide by 3.'],
            ['maths', '3x ÷ 3 = 450 ÷ 3', 'x = 150'],
            ['text', 'One pen is ₦150.'],
          ] },
        ],
        check: {
          ask: '4x + 300 = 1100. What comes next?',
          choices: ['4x = 1400', '4x = 800', 'x = 1100'],
          right: 1,
          yes: 'Take 300 away from both sides. 1100 − 300 is 800.',
          no: 'Take 300 away from both sides. What is 1100 − 300?',
        },
      },
      ss: {
        screens: [
          { title: 'Collect the x’s first', blocks: [
            ['text', 'Musa is x and Tolu is x + 5. Together they are 31.'],
            ['maths', 'x + (x + 5) = 31', '2x + 5 = 31', '2x = 26', 'x = 13'],
            ['text', 'Musa is 13 and Tolu is 18.'],
          ] },
          { title: 'When x is on both sides', blocks: [
            ['text', '5 pens and ₦100 cost the same as 3 pens and ₦500. How much is one pen?'],
            ['maths', '5x + 100 = 3x + 500', '2x + 100 = 500', '2x = 400', 'x = 200'],
            ['tip', 'Take the smaller x term away from both sides first. Here that is 3x.'],
          ] },
        ],
        check: {
          ask: 'Solve 4x + 50 = 2x + 250.',
          choices: ['x = 50', 'x = 100', 'x = 150'],
          right: 1,
          yes: 'Take 2x away: 2x + 50 = 250. Then 2x = 200, so x = 100.',
          no: 'Take 2x away from both sides first. That gives 2x + 50 = 250.',
        },
      },
    },
  },
  {
    id: 'check-it',
    topic: 'word',
    title: { primary: 'Check your answer', jss: 'Check your answer', ss: 'Check your answer' },
    done: { primary: 'You can check your own work', jss: 'You can check your own work', ss: 'You can check your own work' },
    levels: {
      primary: {
        screens: [
          { title: 'Put the answer back', blocks: [
            ['story', ada],
            ['text', 'We said one pen is ₦150. Let’s test it.'],
            ['maths', '3 × 150 = 450', '450 + 200 = 650'],
            ['text', 'She paid ₦650, so ₦150 is right.'],
          ] },
          { title: 'What a wrong answer looks like', blocks: [
            ['text', 'Suppose you said one pen is ₦200.'],
            ['maths', '3 × 200 = 600', '600 + 200 = 800'],
            ['text', 'But she paid ₦650, not ₦800. So ₦200 is too big.'],
            ['tip', 'If it does not match the story, try again. Everybody does this.'],
          ] },
        ],
        check: {
          ask: '4 mangoes and a ₦300 drink cost ₦1,100. Is one mango ₦200?',
          choices: ['Yes, it makes ₦1,100', 'No, it is too small', 'No, it is too big'],
          right: 0,
          yes: '4 mangoes at ₦200 is ₦800. Add the ₦300 drink and you get ₦1,100.',
          no: 'Work it out: 4 × 200, then add 300. What do you get?',
        },
      },
      jss: {
        screens: [
          { title: 'Put your answer in place of x', blocks: [
            ['maths', '3x + 200 = 650'],
            ['text', 'We found x = 150. Put 150 where x was.'],
            ['maths', '3 × 150 + 200', '450 + 200', '650'],
            ['text', 'Both sides are 650, so x = 150 is right.'],
          ] },
          { title: 'When the sides don’t match', blocks: [
            ['text', 'Suppose you got x = 200.'],
            ['maths', '3 × 200 + 200 = 800'],
            ['text', 'The other side is 650. They don’t match, so x is not 200.'],
            ['tip', 'Then read your question again. Does your answer make sense for a pen?'],
          ] },
        ],
        check: {
          ask: 'Is x = 5 right for 2x + 3 = 15?',
          choices: ['Yes', 'No, the left side makes 13', 'No, the left side makes 28'],
          right: 1,
          yes: '2 × 5 + 3 is 13, not 15. The right answer is x = 6.',
          no: 'Put 5 in place of x: 2 × 5 + 3. What do you get?',
        },
      },
      ss: {
        screens: [
          { title: 'Substitute and compare', blocks: [
            ['maths', '2x + 5 = 31,  x = 13'],
            ['text', 'Work out the left side with your answer.'],
            ['maths', '2(13) + 5 = 26 + 5', '= 31'],
            ['text', 'The left side equals the right side, so x = 13 is correct.'],
          ] },
          { title: 'Does it fit the story?', blocks: [
            ['text', 'An equation can be solved well and still be the wrong equation.'],
            ['text', 'So check the story too. Musa is 13 and Tolu is 18. Is Tolu 5 years older? Yes. Together 31? Yes.'],
            ['tip', 'A price or an age should not be below zero. If you get x = −3 for an age, look at your signs.'],
          ] },
        ],
        check: {
          ask: 'You solved 2x + 5 = 31 and got x = 13. Which check is right?',
          choices: ['2(13) + 5 = 31', '2 + 13 + 5 = 20', '2(18) + 5 = 41'],
          right: 0,
          yes: '2x means 2 times x, so 2 × 13 is 26. Add 5 and you get 31.',
          no: '2x means 2 times x. Put 13 in place of x and multiply.',
        },
      },
    },
  },
  {
    id: 'what-is-interest',
    topic: 'interest',
    title: { primary: 'What is interest?', jss: 'What is interest?', ss: 'The words and the formula' },
    done: { primary: 'You know what interest is', jss: 'You know what interest is', ss: 'You know the formula' },
    levels: {
      primary: {
        screens: [
          { title: 'Money that grows', blocks: [
            ['text', 'When you keep money in a bank, the bank can add a little extra. That extra is called interest.'],
            ['bar', [['you saved ₦1,000', 2.4, 'unknown'], ['+ ₦100', 1, 'total']], '₦1,100'],
            ['text', 'Here the interest is ₦100.'],
          ] },
          { title: 'It works the other way too', blocks: [
            ['text', 'If you borrow money, you may pay extra when you give it back.'],
            ['story', 'Musa borrowed {y:₦2,000}. He paid back {k:₦2,200}.'],
            ['maths', '2,200 − 2,000 = 200'],
            ['text', 'The interest is ₦200.'],
          ] },
        ],
        check: {
          ask: 'Kemi saved ₦500. Later she had ₦550. What is the interest?',
          choices: ['₦500', '₦50', '₦550'],
          right: 1,
          yes: 'The interest is only the extra: 550 − 500 is 50.',
          no: 'The interest is only the extra money. How much more does she have now?',
        },
      },
      jss: {
        screens: [
          { title: 'Three words to know', blocks: [
            ['pairs', ['{y:Principal}', '₦1,000'], ['{g:Interest}', '₦100'], ['{k:Amount}', '₦1,100']],
            ['text', 'The principal is the money you start with. The interest is the extra. The amount is both together.'],
            ['bar', [['principal ₦1,000', 2.4, 'unknown'], ['+ ₦100', 1, 'total']], 'amount ₦1,100'],
          ] },
          { title: 'What makes interest bigger?', blocks: [
            ['text', 'Three things decide how much interest there is.'],
            ['pairs', ['{y:How much money}', 'principal'], ['{y:What percent}', 'rate'], ['{y:How many years}', 'time']],
            ['tip', 'If any one of them gets bigger, the interest gets bigger.'],
          ] },
        ],
        check: {
          ask: 'Bola borrowed ₦4,000 and paid back ₦4,600. What is the principal?',
          choices: ['₦600', '₦4,000', '₦4,600'],
          right: 1,
          yes: 'The principal is the money at the start. She borrowed ₦4,000.',
          no: 'The principal is the money at the start, before any interest.',
        },
      },
      ss: {
        screens: [
          { title: 'Five letters', blocks: [
            ['pairs', ['Principal, the money at the start', 'P'], ['Rate, percent per year', 'R'], ['Time, in years', 'T'], ['Interest, the extra', 'I'], ['Amount, everything', 'A']],
          ] },
          { title: 'Two formulas', blocks: [
            ['maths', 'I = (P × R × T) ÷ 100', 'A = P + I'],
            ['text', 'We divide by 100 because the rate is a percent, and percent means out of 100.'],
            ['tip', 'In simple interest, every year’s interest is worked out on the first money only.'],
          ] },
        ],
        check: {
          ask: 'Which formula gives the amount?',
          choices: ['A = P × I', 'A = P + I', 'A = I − P'],
          right: 1,
          yes: 'The amount is the money at the start plus the interest.',
          no: 'The amount is everything together: the money at the start and the extra.',
        },
      },
    },
  },
  {
    id: 'percent',
    topic: 'interest',
    title: { primary: 'What does 5% mean?', jss: 'What does 5% mean?', ss: 'Rates and percent' },
    done: { primary: 'You know what 5% means', jss: 'You know what 5% means', ss: 'You can work with rates' },
    levels: {
      primary: {
        screens: [
          { title: '5% means ₦5 on every ₦100', blocks: [
            ['text', 'Bola saves ₦500. That is five ₦100 notes.'],
            ['hundreds', 5, 5],
            ['maths', '5 × ₦5 = ₦25'],
            ['text', 'So 5% of ₦500 is ₦25.'],
          ] },
          { title: 'Try ₦1,000', blocks: [
            ['text', '₦1,000 is ten ₦100 notes.'],
            ['hundreds', 10, 5],
            ['maths', '10 × ₦5 = ₦50'],
            ['tip', 'First ask: how many ₦100s are there?'],
          ] },
        ],
        check: {
          ask: 'What is 5% of ₦400?',
          choices: ['₦5', '₦20', '₦400'],
          right: 1,
          yes: '₦400 has four ₦100s. 4 × ₦5 is ₦20.',
          no: 'Count the ₦100s in ₦400. Each one gives ₦5.',
        },
      },
      jss: {
        screens: [
          { title: '5% means ₦5 on every ₦100', blocks: [
            ['text', 'Bola saves ₦1,000. That is ten ₦100 notes.'],
            ['hundreds', 10, 5],
            ['maths', '10 × ₦5 = ₦50'],
          ] },
          { title: 'A quicker way', blocks: [
            ['text', 'Multiply by the rate, then divide by 100.'],
            ['maths', '5% of ₦3,000', '(3,000 × 5) ÷ 100', '= ₦150'],
            ['tip', '“5% per annum” means 5% every year. Per annum is another way to say each year.'],
          ] },
        ],
        check: {
          ask: 'What is 8% of ₦2,000?',
          choices: ['₦16', '₦160', '₦1,600'],
          right: 1,
          yes: '2,000 × 8 is 16,000. Divide by 100 and you get 160.',
          no: 'Work out 2,000 × 8, then divide by 100.',
        },
      },
      ss: {
        screens: [
          { title: 'A percent is a fraction of 100', blocks: [
            ['text', 'So 5% is 5 ÷ 100. To find 5% of any money, multiply by 5 and divide by 100.'],
            ['maths', '5% of ₦24,000', '= (24,000 × 5) ÷ 100', '= ₦1,200'],
          ] },
          { title: 'The rate is for one year', blocks: [
            ['text', 'If the time is in months, change it to years first.'],
            ['maths', '6 months = 6 ÷ 12 = 0.5 year', 'I = (24,000 × 5 × 0.5) ÷ 100', 'I = ₦600'],
            ['tip', 'Half a year gives half of the ₦1,200.'],
          ] },
        ],
        check: {
          ask: 'What is 9% of ₦30,000?',
          choices: ['₦270', '₦2,700', '₦27,000'],
          right: 1,
          yes: '30,000 × 9 is 270,000. Divide by 100 and you get 2,700.',
          no: 'Work out 30,000 × 9, then divide by 100. Count the zeros carefully.',
        },
      },
    },
  },
  {
    id: 'many-years',
    topic: 'interest',
    title: { primary: 'Interest for many years', jss: 'Interest for many years', ss: 'Interest, amount and months' },
    done: { primary: 'You can find interest for many years', jss: 'You can find interest and amount', ss: 'You can find interest and amount' },
    levels: {
      primary: {
        screens: [
          { title: 'The same extra every year', blocks: [
            ['text', 'Bola saves ₦1,000 at 5%. She gets ₦50 every year.'],
            ['bar', [['year 1 ₦50', 1, 'total'], ['year 2 ₦50', 1, 'total'], ['year 3 ₦50', 1, 'total']], '₦150'],
            ['maths', '3 × ₦50 = ₦150'],
          ] },
          { title: 'How much does she have now?', blocks: [
            ['text', 'Put the interest together with the money she saved.'],
            ['bar', [['₦1,000', 2.4, 'unknown'], ['+ ₦150', 1, 'total']], '₦1,150'],
            ['maths', '1,000 + 150 = 1,150'],
            ['tip', 'Read the question well. Does it ask for the extra only, or for everything?'],
          ] },
        ],
        check: {
          ask: 'You get ₦20 interest every year. How much interest in 4 years?',
          choices: ['₦24', '₦80', '₦204'],
          right: 1,
          yes: '4 years at ₦20 each is 4 × 20, which is ₦80.',
          no: 'You get ₦20 again and again, 4 times. What is 4 × 20?',
        },
      },
      jss: {
        screens: [
          { title: 'One rule for any number of years', blocks: [
            ['text', 'Interest is money × rate × years, divided by 100.'],
            ['story', 'Bola saves {y:₦1,000} at {k:5%} for {k:3 years}.'],
            ['maths', '(1,000 × 5 × 3) ÷ 100', '15,000 ÷ 100', '= ₦150'],
          ] },
          { title: 'Then find the amount', blocks: [
            ['text', 'The amount is the principal and the interest together.'],
            ['bar', [['₦1,000', 2.4, 'unknown'], ['+ ₦150', 1, 'total']], '₦1,150'],
            ['maths', '1,000 + 150 = 1,150'],
            ['tip', '“How much interest?” means only the extra. “How much in total?” means the amount.'],
          ] },
        ],
        check: {
          ask: '₦2,000 is saved at 10% for 3 years. How much interest?',
          choices: ['₦200', '₦600', '₦2,600'],
          right: 1,
          yes: '(2,000 × 10 × 3) ÷ 100 is ₦600.',
          no: '₦200 is for 1 year, and ₦2,600 has the savings inside. Find the interest for 3 years.',
        },
      },
      ss: {
        screens: [
          { title: 'Interest, then amount', blocks: [
            ['story', '{y:₦40,000} is invested at {k:7.5%} for {k:4 years}.'],
            ['maths', 'I = (40,000 × 7.5 × 4) ÷ 100', 'I = ₦12,000', 'A = 40,000 + 12,000', 'A = ₦52,000'],
          ] },
          { title: 'Years and months', blocks: [
            ['text', 'The same ₦40,000 at 7.5%, but for 18 months.'],
            ['maths', 'T = 18 ÷ 12 = 1.5 years', 'I = (40,000 × 7.5 × 1.5) ÷ 100', 'I = ₦4,500'],
            ['tip', 'Never put 18 in place of T. The rate is per year, so T must be in years.'],
          ] },
        ],
        check: {
          ask: '₦50,000 is saved at 6% for 2 years. What is the amount?',
          choices: ['₦6,000', '₦53,000', '₦56,000'],
          right: 2,
          yes: 'The interest is ₦6,000. Add the ₦50,000 and the amount is ₦56,000.',
          no: 'Find the interest for 2 years, then add the ₦50,000.',
        },
      },
    },
  },
  {
    id: 'missing-interest',
    topic: 'interest',
    title: { primary: 'Find the missing number', jss: 'Find the missing number', ss: 'Find P, R or T' },
    done: { primary: 'You can find missing numbers', jss: 'You can find missing numbers', ss: 'You can rearrange the formula' },
    levels: {
      primary: {
        screens: [
          { title: 'How many years?', blocks: [
            ['text', 'Bola gets ₦50 interest every year. She now has ₦200 interest. How many years is that?'],
            ['bar', [['₦50', 1, 'total'], ['₦50', 1, 'total'], ['₦50', 1, 'total'], ['₦50', 1, 'total']], '₦200'],
            ['maths', '200 ÷ 50 = 4'],
            ['text', 'It took 4 years.'],
          ] },
          { title: 'How much was saved?', blocks: [
            ['text', 'At 5%, every ₦100 gives ₦5 in a year. Musa got ₦30 in 1 year.'],
            ['maths', '30 ÷ 5 = 6'],
            ['hundreds', 6, 5],
            ['text', 'So he had six ₦100s. He saved ₦600.'],
          ] },
        ],
        check: {
          ask: 'You get ₦40 interest every year. How many years to get ₦120?',
          choices: ['2 years', '3 years', '4 years'],
          right: 1,
          yes: '120 ÷ 40 is 3, so it takes 3 years.',
          no: 'How many ₦40s make ₦120?',
        },
      },
      jss: {
        screens: [
          { title: 'Find the years', blocks: [
            ['text', '₦1,000 at 5% gives ₦200 interest. How many years? Call it x.'],
            ['maths', '(1,000 × 5 × x) ÷ 100 = 200', '50x = 200', 'x = 4'],
            ['text', 'It took 4 years. This is the same as a word problem: one number is missing.'],
          ] },
          { title: 'Find the money', blocks: [
            ['text', 'Some money at 5% for 2 years gives ₦300 interest. Call the money x.'],
            ['maths', '(x × 5 × 2) ÷ 100 = 300', '10x = 30,000', 'x = 3,000'],
            ['tip', 'Multiply both sides by 100 first. Then the dividing is gone.'],
          ] },
        ],
        check: {
          ask: '₦2,000 at x% gives ₦100 interest in 1 year. What is x?',
          choices: ['2', '5', '20'],
          right: 1,
          yes: '1% of ₦2,000 is ₦20. ₦100 is five of those, so x is 5.',
          no: '1% of ₦2,000 is ₦20. How many of those make ₦100?',
        },
      },
      ss: {
        screens: [
          { title: 'Turn the formula around', blocks: [
            ['maths', 'I = (P × R × T) ÷ 100', '100 × I = P × R × T'],
            ['text', 'Now divide both sides by the letters you know.'],
            ['maths', 'P = (100 × I) ÷ (R × T)', 'R = (100 × I) ÷ (P × T)', 'T = (100 × I) ÷ (P × R)'],
          ] },
          { title: 'Find the rate', blocks: [
            ['story', '{y:₦30,000} gives {g:₦9,000} interest in {k:5 years}.'],
            ['maths', 'R = (100 × 9,000) ÷ (30,000 × 5)', 'R = 900,000 ÷ 150,000', 'R = 6'],
            ['text', 'The rate is 6% per year.'],
            ['tip', 'You don’t have to memorise all three. Start from I and rearrange.'],
          ] },
        ],
        check: {
          ask: '₦25,000 gives ₦4,000 interest in 2 years. What is the rate?',
          choices: ['4%', '8%', '16%'],
          right: 1,
          yes: '400,000 ÷ 50,000 is 8, so the rate is 8% per year.',
          no: '16% would be for both years together. The rate is for one year.',
        },
      },
    },
  },
]

export const lessonsFor = (topic) => LESSONS.filter((l) => l.topic === topic)

export const IDEAS = {
  x: {
    title: 'x is a number we don’t know yet',
    lines: ['Think of a closed box with a number inside.', 'What plus 2 gives 5? It must be 3. So x is 3.'],
    box: '+ 2 = 5',
  },
  equation: {
    title: 'An equation says two things are equal',
    lines: ['It has an equals sign in the middle, like a scale that is level.', 'If x + 2 = 5, then x must be 3, because 3 + 2 is 5.'],
    box: '+ 2 = 5',
  },
  principal: { title: 'The principal is the money at the start', lines: ['If you save ₦1,000, then ₦1,000 is the principal.', 'Any interest is added on top of it.'] },
  rate: { title: 'The rate is the percent for one year', lines: ['A rate of 5% means ₦5 on every ₦100, every year.', 'A bigger rate means more interest.'] },
  percent: { title: 'Percent means “out of every 100”', lines: ['5% means ₦5 on every ₦100.', '₦1,000 has ten ₦100s, so 5% of ₦1,000 is ₦50.'] },
  interest: { title: 'Interest is extra money', lines: ['When you save, the bank can add a little extra. When you borrow, you may pay a little extra.', 'If you save ₦1,000 and later have ₦1,100, the interest is ₦100.'] },
}
