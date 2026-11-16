import { useEffect, useRef, useState } from 'react'

export function useFullscreen<T extends HTMLElement>() {
  const target = useRef<T>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    function sync() {
      setFullscreen(Boolean(target.current && document.fullscreenElement === target.current))
    }

    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  async function toggle() {
    const element = target.current
    if (!element) return
    setError('')
    try {
      if (document.fullscreenElement === element) await document.exitFullscreen()
      else await element.requestFullscreen()
    } catch {
      setError('Fullscreen is unavailable in this browser.')
    }
  }

  return { target, fullscreen, toggle, error }
}

