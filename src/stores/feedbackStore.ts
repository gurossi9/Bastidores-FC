import { create } from 'zustand'
import { uid } from '../lib/random'
import type { AccentColor } from '../types/game'

/** Números flutuantes de feedback ("+R$ 50.000", "-15 Energia") que sobem a partir do último toque. */
export interface FloatingNumber {
  id: string
  text: string
  accent: AccentColor
  x: number
  y: number
}

/** Grande evento em destaque: capa de jornal (bloqueia até fechar) ou alerta urgente de TV (some sozinho). */
export interface HeadlineFlash {
  id: string
  style: 'jornal' | 'urgente'
  /** Chapéu da manchete ("JANELA DE TRANSFERÊNCIAS", "OPERAÇÃO DA PF"). */
  kicker: string
  headline: string
  sub?: string
  tone: 'good' | 'bad' | 'neutral'
}

interface FeedbackState {
  floats: FloatingNumber[]
  flashes: HeadlineFlash[]
  pushFloat: (items: { text: string; accent: AccentColor }[], at: { x: number; y: number }) => void
  pushFlash: (flash: Omit<HeadlineFlash, 'id'>) => void
  dismissFlash: (id: string) => void
}

const FLOAT_MS = 1600

export const useFeedbackStore = create<FeedbackState>()((set) => ({
  floats: [],
  flashes: [],
  pushFloat: (items, at) => {
    const created = items.slice(0, 4).map((item, i) => ({ ...item, id: uid('float'), x: at.x, y: at.y - i * 22 }))
    if (created.length === 0) return
    set((s) => ({ floats: [...s.floats, ...created].slice(-12) }))
    const ids = new Set(created.map((c) => c.id))
    window.setTimeout(() => set((s) => ({ floats: s.floats.filter((f) => !ids.has(f.id)) })), FLOAT_MS)
  },
  pushFlash: (flash) => set((s) => ({ flashes: [...s.flashes, { ...flash, id: uid('flash') }].slice(-3) })),
  dismissFlash: (id) => set((s) => ({ flashes: s.flashes.filter((f) => f.id !== id) })),
}))

// ── Último toque do jogador: os números nascem onde ele clicou.

let lastPointer = { x: 0, y: 0, at: 0 }
let tracking = false

export const trackPointer = (): (() => void) => {
  if (tracking || typeof window === 'undefined') return () => undefined
  tracking = true
  const onDown = (e: PointerEvent) => {
    lastPointer = { x: e.clientX, y: e.clientY, at: Date.now() }
  }
  window.addEventListener('pointerdown', onDown, { capture: true, passive: true })
  return () => {
    window.removeEventListener('pointerdown', onDown, { capture: true })
    tracking = false
  }
}

/** Posição do toque se ele aconteceu há pouco (a mudança veio de uma decisão do jogador). */
export const recentPointer = (withinMs = 1500): { x: number; y: number } | null =>
  Date.now() - lastPointer.at <= withinMs ? { x: lastPointer.x, y: lastPointer.y } : null
