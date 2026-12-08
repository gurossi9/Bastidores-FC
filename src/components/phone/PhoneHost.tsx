import { useEffect } from 'react'
import { phoneModeFor, phoneTick, startPhoneEngine } from '../../lib/phoneEngine'
import { useAgentStore } from '../../stores/agentStore'
import { usePhoneStore } from '../../stores/phoneStore'
import { usePresidentStore } from '../../stores/presidentStore'
import { useSharedStore } from '../../stores/sharedStore'
import { BastidoresPhone } from './BastidoresPhone'
import { PhoneLauncher } from './PhoneLauncher'

const isTyping = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

/** Monta o celular quando o jogador está nos modos Empresário ou Cartola com carreira iniciada. */
export function PhoneHost() {
  const screen = useSharedStore((s) => s.screen)
  const agentStarted = useAgentStore((s) => s.profile !== null)
  const presidentStarted = usePresidentStore((s) => s.profile !== null && s.gameOver === null)
  const open = usePhoneStore((s) => s.open)
  const setOpen = usePhoneStore((s) => s.setOpen)
  const toggle = usePhoneStore((s) => s.toggle)
  const mode = screen === 'agent' && agentStarted ? 'agent' : screen === 'president' && presidentStarted ? 'president' : null

  useEffect(() => startPhoneEngine(), [])

  useEffect(() => {
    phoneTick(screen)
    const t = window.setInterval(() => phoneTick(useSharedStore.getState().screen), 3000)
    return () => window.clearInterval(t)
  }, [screen])

  useEffect(() => {
    if (!mode) {
      if (usePhoneStore.getState().open) setOpen(false)
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target) || phoneModeFor(useSharedStore.getState().screen) === null) return
      const key = e.key.toLowerCase()
      if (key === 'c' || key === 'p') {
        e.preventDefault()
        toggle()
      } else if (key === 'escape' && usePhoneStore.getState().open) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, setOpen, toggle])

  if (!mode) return null
  return open ? <BastidoresPhone mode={mode} /> : <PhoneLauncher mode={mode} />
}
