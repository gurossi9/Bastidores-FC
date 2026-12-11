import { useEffect } from 'react'
import { safeScreen } from '../../data/shared/modes'
import { phoneModeFor, phoneTick, startPhoneEngine } from '../../lib/phoneEngine'
import { useAgentStore } from '../../stores/agentStore'
import { usePlayerCareerStore } from '../../stores/playerCareerStore'
import { useUltrasStore } from '../../stores/ultrasStore'
import { usePhoneStore } from '../../stores/phoneStore'
import { usePresidentStore } from '../../stores/presidentStore'
import { useSharedStore } from '../../stores/sharedStore'
import type { PhoneMode } from '../../types/phone'
import { BastidoresPhone } from './BastidoresPhone'
import { PhoneLauncher } from './PhoneLauncher'
import { PhonePeek } from './PhonePeek'

const isTyping = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

/** Monta o celular quando o jogador está em um dos quatro modos com carreira iniciada. */
export function PhoneHost() {
  const screen = safeScreen(useSharedStore((s) => s.screen))
  const agentStarted = useAgentStore((s) => s.profile !== null)
  const presidentStarted = usePresidentStore((s) => s.profile !== null && s.gameOver === null)
  const playerStarted = usePlayerCareerStore((s) => s.profile !== null && !s.retired)
  const fansStarted = useUltrasStore((s) => s.leader !== null && !s.retired)
  const open = usePhoneStore((s) => s.open)
  const setOpen = usePhoneStore((s) => s.setOpen)
  const toggle = usePhoneStore((s) => s.toggle)
  const mode: PhoneMode | null =
    screen === 'agent' && agentStarted
      ? 'agent'
      : screen === 'president' && presidentStarted
        ? 'president'
        : screen === 'player' && playerStarted
          ? 'player'
          : screen === 'fans' && fansStarted
            ? 'fans'
            : null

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
  return open ? (
    <BastidoresPhone mode={mode} />
  ) : (
    <>
      <PhonePeek mode={mode} />
      <PhoneLauncher mode={mode} />
    </>
  )
}
