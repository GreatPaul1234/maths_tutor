import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './store.jsx'
import Start from './pages/Start.jsx'
import Home from './pages/Home.jsx'
import Topic from './pages/Topic.jsx'
import Lesson from './pages/Lesson.jsx'
import Practice from './pages/Practice.jsx'
import Tutor from './pages/Tutor.jsx'
import Progress from './pages/Progress.jsx'
import Settings from './pages/Settings.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  const { level } = useStore()
  const { pathname } = useLocation()
  const first = useRef(true)

  // move focus to the new page's heading so keyboard and screen reader users follow along
  useEffect(() => {
    window.scrollTo(0, 0)
    if (first.current) {
      first.current = false
      return
    }
    const heading = document.querySelector('h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus({ preventScroll: true })
  }, [pathname])

  if (!level) {
    return (
      <Routes>
        <Route path="*" element={<Start />} />
      </Routes>
    )
  }
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/topic/:topic" element={<Topic />} />
      <Route path="/lesson/:id" element={<Lesson key={pathname} />} />
      <Route path="/practice" element={<Navigate to="/practice/word" replace />} />
      <Route path="/practice/:topic" element={<Practice key={pathname} />} />
      <Route path="/tutor" element={<Tutor />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
