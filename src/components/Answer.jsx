import { pretty } from '../lib/pretty.js'
import { Bar, Hundreds } from './ui.jsx'
import Icon from './Icon.jsx'

function Checked({ rounded }) {
  return (
    <p className="checked"><Icon name="tick" size={20} weight={3} />Answer checked{rounded ? ', rounded to 2 decimal places' : ''}</p>
  )
}

export function Steps({ steps }) {
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li key={i}>
          <span className="step-no" aria-hidden="true">{i + 1}</span>
          <div>
            {s.text && <p>{s.text}</p>}
            {s.maths && <p className="maths">{pretty(s.maths)}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Answer({ answer, head = true }) {
  return (
    <>
      {head && <h2 className="answer">{answer.headline}</h2>}
      {answer.bars?.map((b, i) => <Bar key={i} {...b} />)}
      {answer.intro && <p>{answer.intro}</p>}
      {answer.lines?.length > 0 && <div className="lines">{answer.lines.map((l, i) => <p key={i} className="maths">{pretty(l)}</p>)}</div>}
      {answer.steps?.length > 0 && <Steps steps={answer.steps} />}
      {answer.proof && <p className="soft">Check: {answer.proof}</p>}
      {answer.checked && <Checked rounded={answer.rounded} />}
    </>
  )
}

export function SimpleAnswer({ simple }) {
  return (
    <>
      <h2>{simple.title}</h2>
      {simple.parts.map((p, i) => (
        <div key={i} className="simple-part">
          <p>{p.text}</p>
          {p.bar && <Bar {...p.bar} />}
          {p.maths && <p className="maths">{pretty(p.maths)}</p>}
          {p.hundreds && <Hundreds {...p.hundreds} />}
        </div>
      ))}
      <p className="ending">{simple.ending}.</p>
      {simple.checked && <Checked rounded={simple.rounded} />}
    </>
  )
}
