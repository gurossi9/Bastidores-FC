import { createPortal } from 'react-dom'
import { ACCENTS } from '../shared/accent'
import { useFeedbackStore } from '../../stores/feedbackStore'

/** Camada dos números flutuantes de feedback ("+R$ 50.000", "-15 Energia"). */
export function FloatingNumbers() {
  const floats = useFeedbackStore((s) => s.floats)
  if (floats.length === 0) return null
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {floats.map((f) => (
        <span
          key={f.id}
          className={`animate-float-up absolute font-mono text-sm font-bold whitespace-nowrap drop-shadow-[0_2px_6px_rgb(0_0_0/0.9)] ${ACCENTS[f.accent].text}`}
          style={{ left: f.x, top: f.y - 18 }}
        >
          {f.text}
        </span>
      ))}
    </div>,
    document.body,
  )
}
