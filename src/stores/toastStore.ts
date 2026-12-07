import { create } from 'zustand'
import { uid } from '../lib/random'

export type ToastKind = 'success' | 'error' | 'info' | 'achievement'

export interface Toast {
  id: string
  kind: ToastKind
  title: string
  message?: string
}

interface ToastState {
  toasts: Toast[]
  push: (toast: Omit<Toast, 'id'>) => void
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  push: (toast) => {
    const id = uid('toast')
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }].slice(-4) }))
    window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), toast.kind === 'achievement' ? 5000 : 3200)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Atalho para mostrar o resultado de uma operação de store. */
export const notify = (result: { ok: boolean; message: string }, title?: string): void => {
  useToastStore.getState().push({
    kind: result.ok ? 'success' : 'error',
    title: title ?? (result.ok ? 'Feito' : 'Não rolou'),
    message: result.message,
  })
}
