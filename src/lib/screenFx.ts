import gsap from 'gsap'

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let shaking = false

/** Tremor de tela curto para impactos (operação da PF, crise, derrota em clássico). Respeita "reduzir movimento". */
export const shakeScreen = (intensity = 1): void => {
  if (typeof document === 'undefined' || reduced() || shaking) return
  const el = document.getElementById('root')
  if (!el) return
  shaking = true
  const d = 6 * intensity
  gsap
    .timeline({ onComplete: () => { gsap.set(el, { clearProps: 'transform' }); shaking = false } })
    .to(el, { x: -d, y: d * 0.4, duration: 0.05 })
    .to(el, { x: d, y: -d * 0.3, duration: 0.05 })
    .to(el, { x: -d * 0.6, y: d * 0.2, duration: 0.05 })
    .to(el, { x: d * 0.4, y: 0, duration: 0.05 })
    .to(el, { x: 0, y: 0, duration: 0.08, ease: 'power2.out' })
}
