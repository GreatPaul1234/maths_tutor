const PATHS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  tick: 'M5 12.5l5 5 9-11',
  cross: 'M6 6l12 12M18 6L6 18',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  chat: 'M4 5h16v11H11l-5 4v-4H4z',
  chart: 'M5 20v-7M12 20V5M19 20v-11',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  lock: 'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3',
  bulb: 'M9 18h6M10 21h4M8 14a5.5 5.5 0 118 0c-.8.8-1 1.5-1 2H9c0-.5-.2-1.200-1-2z',
  offline: 'M4 9a12 12 0 0116 0M7.5 13a7 7 0 019 0M12 18h.01M4 4l16 16',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 104 0 2 2 0 10-4 0M6 17a2 2 0 104 0 2 2 0 10-4 0',
}

export default function Icon({ name, size = 24, weight = 2.2 }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
