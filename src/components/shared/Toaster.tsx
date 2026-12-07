import { AlertTriangle, CheckCircle2, Info, Trophy, X } from 'lucide-react'
import { useToastStore, type ToastKind } from '../../stores/toastStore'

const STYLE: Record<ToastKind, { icon: typeof Info; cls: string }> = {
  success: { icon: CheckCircle2, cls: 'border-money/40 text-money' },
  error: { icon: AlertTriangle, cls: 'border-crisis/40 text-crisis' },
  info: { icon: Info, cls: 'border-vip/40 text-vip' },
  achievement: { icon: Trophy, cls: 'border-gold/60 text-gold' },
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-3 sm:top-auto sm:right-4 sm:bottom-4 sm:left-auto sm:items-end"
    >
      {toasts.map((t) => {
        const { icon: Icon, cls } = STYLE[t.kind]
        return (
          <div
            key={t.id}
            className={`animate-fade-up pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-card/95 p-3 shadow-2xl backdrop-blur ${cls}`}
          >
            <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{t.title}</div>
              {t.message ? <div className="text-xs text-zinc-300">{t.message}</div> : null}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Fechar aviso" className="text-muted hover:text-white">
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
