import { LEVELS, useStore } from '../store.jsx'
import Icon from './Icon.jsx'
import { Button, Sheet } from './ui.jsx'

export default function ClassSheet({ open, onClose }) {
  const { level, setLevel } = useStore()
  return (
    <Sheet open={open} onClose={onClose} title="Change your class">
      <p className="soft">Your progress stays the same. Only the way we explain changes.</p>
      {LEVELS.map((l) => (
        <button key={l.id} type="button" className="class-card" aria-pressed={l.id === level} onClick={() => { setLevel(l.id); onClose() }}>
          <span><b>{l.name}</b><small>{l.note}</small></span>
          {l.id === level && <Icon name="tick" weight={3} />}
        </button>
      ))}
      <Button look="line" onClick={onClose}>Close</Button>
    </Sheet>
  )
}
