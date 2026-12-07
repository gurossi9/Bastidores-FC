import type { ReactNode } from 'react'
import { Modal } from './Modal'

interface ConfirmModalProps {
  open: boolean
  title: string
  body: ReactNode
  confirmLabel: string
  danger?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmModal({ open, title, body, confirmLabel, danger = true, onConfirm, onClose }: ConfirmModalProps) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="p-6">
        <h2 className={`pr-10 font-display text-3xl tracking-wide ${danger ? 'text-crisis' : 'text-gold'}`}>{title}</h2>
        <div className="mt-2 text-sm text-muted">{body}</div>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line py-3 text-sm font-semibold transition hover:bg-card-hover"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl py-3 text-sm font-semibold transition ${
              danger ? 'bg-crisis text-white hover:bg-red-400' : 'bg-gold text-black hover:bg-amber-400'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
