import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/motion'

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  /** Largura no desktop (padrão `md`). */
  size?: 'md' | 'lg'
}

export function Modal({ open, title, onClose, children, size = 'md' }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  // Entrada: o fundo escurece e o painel sobe (folha inferior no celular, cartão central no desktop).
  useGSAP(
    () => {
      if (!open || !rootRef.current || prefersReducedMotion()) return
      const mobile = window.matchMedia('(max-width: 639px)').matches
      gsap
        .timeline()
        .from('.modal-backdrop', { autoAlpha: 0, duration: 0.25, ease: 'power1.out' })
        .from(
          '.modal-panel',
          mobile ? { yPercent: 40, autoAlpha: 0, duration: 0.45, ease: 'expo.out' } : { y: 18, scale: 0.97, autoAlpha: 0, duration: 0.4, ease: 'expo.out' },
          0.03,
        )
    },
    { dependencies: [open], scope: rootRef, revertOnUpdate: true },
  )

  if (!open) return null

  // Portal no <body>: cards com vidro fosco (backdrop-filter) não podem prender o modal.
  return createPortal(
    <div ref={rootRef} className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="presentation">
      <button
        type="button"
        aria-label="Fechar"
        tabIndex={-1}
        className="modal-backdrop absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`modal-panel relative max-h-[90vh] w-full overflow-y-auto rounded-t-[1.75rem] border border-white/8 border-t-white/15 bg-gradient-to-b from-surface-3/95 to-surface-1/98 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_60px_-10px_rgb(0_0_0/0.8),0_30px_80px_-20px_rgb(0_0_0/0.9)] backdrop-blur-xl sm:rounded-[var(--radius-card)] sm:pb-0 ${size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}
      >
        <div className="sticky top-0 z-10 flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-white/20" />
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-bg/80 text-muted transition hover:border-line-strong hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <X size={18} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  )
}
