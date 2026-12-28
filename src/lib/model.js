import { readReply } from './reply.js'

const API = (import.meta.env.VITE_TUTOR_API ?? '').trim().replace(/\/+$/, '')
export const hasModel = API !== ''

const LONGEST = 240000
const wait = (ms) => new Promise((done) => { setTimeout(done, ms) })

// A free server sleeps when nobody uses it. Opening the tutor page wakes it up early.
export function wake() {
  if (hasModel) fetch(`${API}/health`).catch(() => {})
}

/*
  POST /explain takes { question, level, simpler } and returns JSON:
  { status: "ok" | "unclear" | "offtopic", equation, answer, unit, headline, steps: [{ text, maths }], message, sure }
  Only status and equation are needed. The website can work out the rest.
*/
export async function askModel({ question, level, simpler, stopped = () => false }) {
  const end = Date.now() + LONGEST
  while (Date.now() < end && !stopped()) {
    let reply
    try {
      // sent as plain text so the browser does not need an extra trip to ask for permission
      reply = await fetch(`${API}/explain`, { method: 'POST', body: JSON.stringify({ question, level, simpler }), signal: AbortSignal.timeout(end - Date.now()) })
    } catch {
      if (!navigator.onLine) return { status: 'offline' }
    }
    if (reply?.ok) {
      const raw = await reply.json().catch(() => null)
      return raw ? readReply(raw, question, level) : { status: 'failed' }
    }
    if (reply?.status === 429) return { status: 'busy' }
    // 502 and 503 mean it is still waking up
    if (reply && ![502, 503, 504].includes(reply.status)) return { status: 'failed' }
    await wait(4000)
  }
  return { status: 'failed' }
}
