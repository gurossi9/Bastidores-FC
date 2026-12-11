import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import type { PointerEvent } from 'react'

gsap.registerPlugin(useGSAP)

/** Padrões de movimento do jogo: entradas rápidas e firmes, sem exagero. */
gsap.defaults({ ease: 'power3.out', duration: 0.5 })

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches

/** Atualiza as variáveis do brilho `.spotlight` conforme o ponteiro anda sobre o card. */
export const trackSpotlight = (event: PointerEvent<HTMLElement>): void => {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  el.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

export { gsap, useGSAP }
