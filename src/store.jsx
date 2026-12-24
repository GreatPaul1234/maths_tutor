import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'maths-tutor'
const EMPTY = { level: null, lessons: [], last: null, practice: [] }

export const LEVELS = [
  { id: 'primary', name: 'Primary 4 to 6', note: 'Pictures and small numbers' },
  { id: 'jss', name: 'JSS1 to JSS3', note: 'Meet x, one step at a time' },
  { id: 'ss', name: 'SS1', note: 'Full equations and working' },
]
export const levelName = (id) => LEVELS.find((l) => l.id === id)?.name ?? ''

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {}
    return {
      level: LEVELS.some((l) => l.id === saved.level) ? saved.level : null,
      lessons: Array.isArray(saved.lessons) ? saved.lessons.filter((s) => typeof s === 'string') : [],
      last: typeof saved.last === 'string' ? saved.last : null,
      practice: Array.isArray(saved.practice) ? saved.practice.filter((p) => p && ['word', 'interest'].includes(p.topic) && p.total > 0) : [],
    }
  } catch {
    return EMPTY
  }
}

const Store = createContext(null)
export const useStore = () => useContext(Store)

export function StoreProvider({ children }) {
  const [data, setData] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      // storage can be blocked or full; the site still works without it
    }
  }, [data])

  const setLevel = useCallback((level) => setData((d) => ({ ...d, level })), [])
  const openLesson = useCallback((id) => setData((d) => ({ ...d, last: id })), [])
  const finishLesson = useCallback((id) => setData((d) => ({ ...d, last: d.last === id ? null : d.last, lessons: d.lessons.includes(id) ? d.lessons : [...d.lessons, id] })), [])
  const savePractice = useCallback((entry) => setData((d) => ({ ...d, practice: [{ ...entry, at: Date.now() }, ...d.practice].slice(0, 100) })), [])
  const clear = useCallback(() => setData((d) => ({ ...EMPTY, level: d.level })), [])

  const value = useMemo(() => ({ ...data, setLevel, openLesson, finishLesson, savePractice, clear }), [data, setLevel, openLesson, finishLesson, savePractice, clear])
  return <Store.Provider value={value}>{children}</Store.Provider>
}
