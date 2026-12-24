import { useStore } from '../store.jsx'
import { Button, Sheet } from './ui.jsx'

export default function ClearSheet({ open, onClose }) {
  const { clear } = useStore()
  return (
    <Sheet open={open} onClose={onClose} title="Clear all your progress?">
      <p>Your lessons and scores will be deleted from this device. You can’t get them back.</p>
      <Button onClick={onClose}>Keep my progress</Button>
      <Button look="red" onClick={() => { clear(); onClose() }}>Clear everything</Button>
    </Sheet>
  )
}
