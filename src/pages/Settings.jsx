import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import ClassSheet from '../components/ClassSheet.jsx'
import ClearSheet from '../components/ClearSheet.jsx'
import { Button } from '../components/ui.jsx'
import { hasModel } from '../lib/model.js'
import { levelName, useStore } from '../store.jsx'

export default function Settings() {
  const { level, lessons, practice } = useStore()
  const [open, setOpen] = useState('')
  const some = lessons.length > 0 || practice.length > 0
  return (
    <Layout title="Settings and about" back="/" tabs={false}>
      <div className="pad stack">
        <h1 className="page-title">Settings and about</h1>
        <div className="card">
          <h2>Your class</h2>
          <p>{levelName(level)}</p>
          <Button look="line" onClick={() => setOpen('class')}>Change class</Button>
        </div>
        <div className="card">
          <h2>Your progress</h2>
          <p className="soft">It is saved on this device only. We do not ask for your name.</p>
          <Button look="line" disabled={!some} onClick={() => setOpen('clear')}>{some ? 'Clear my progress' : 'Nothing saved yet'}</Button>
        </div>
        <div className="card">
          <h2>About Maths Tutor</h2>
          <p className="soft">
            {hasModel
              ? 'A small language model reads your question and turns it into an equation. The website does the sums and checks the answer before you see it. Your question is sent to the model, so don’t type your name or phone number.'
              : 'For now, the tutor works with fixed rules, so it only knows some kinds of question. Your questions stay on this device.'}
          </p>
          <p className="soft">It can still make mistakes. If something looks wrong, ask your teacher.</p>
          <p className="soft small">
            Design adapted from <a href="https://www.figma.com/community/file/1320603899831100076/eduflix-mobile-education-application" target="_blank" rel="noreferrer">Eduflix Mobile Education Application</a> on Figma Community, used under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Changes were made.
          </p>
        </div>
      </div>
      <ClassSheet open={open === 'class'} onClose={() => setOpen('')} />
      <ClearSheet open={open === 'clear'} onClose={() => setOpen('')} />
    </Layout>
  )
}
