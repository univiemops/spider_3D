import { useState, useSyncExternalStore } from 'react'
import { Button } from './ui'

const darkPreference = window.matchMedia('(prefers-color-scheme: dark)')

function subscribe(onChange: () => void) {
  darkPreference.addEventListener('change', onChange)
  return () => darkPreference.removeEventListener('change', onChange)
}

export function ThemeSwitch() {
  const prefersDark = useSyncExternalStore(subscribe, () => darkPreference.matches)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)
  const dark = theme ? theme === 'dark' : prefersDark

  function toggle() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setTheme(next)
    try {
      localStorage.setItem('scientific-viewer/theme', next)
    } catch {
      // The current tab can still switch themes when storage is unavailable.
    }
  }

  return <Button className="theme-switch" aria-pressed={dark} onClick={toggle}>Dark mode</Button>
}

