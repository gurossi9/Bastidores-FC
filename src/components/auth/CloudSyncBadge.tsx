import { AlertTriangle, Cloud, CloudOff, Loader2, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { isProgressTampered, onTamperChange } from '../../utils/progressSeal'

/**
 * Indicador discreto de sincronização: "Nuvem Sincronizada ✓", "Sincronizando…", "Modo Offline".
 * Clicar abre o login ou a conta.
 */
export function CloudSyncBadge({ compact = false }: { compact?: boolean }) {
  const status = useAuthStore((s) => s.status)
  const sync = useAuthStore((s) => s.sync)
  const openModal = useAuthStore((s) => s.openModal)
  const [tampered, setTampered] = useState(isProgressTampered)
  useEffect(() => onTamperChange(setTampered), [])

  let icon = <CloudOff size={13} aria-hidden="true" />
  let label = 'Modo Offline'
  let tone = 'border-white/10 text-muted'
  if (tampered) {
    icon = <AlertTriangle size={13} aria-hidden="true" />
    label = 'Save alterado fora do jogo'
    tone = 'border-crisis/40 text-crisis'
  } else if (status === 'signed-in') {
    if (sync === 'syncing') {
      icon = <Loader2 size={13} className="animate-spin" aria-hidden="true" />
      label = 'Sincronizando…'
      tone = 'border-vip/40 text-sky-300'
    } else if (sync === 'error' || sync === 'blocked') {
      icon = <AlertTriangle size={13} aria-hidden="true" />
      label = 'Falha na nuvem'
      tone = 'border-crisis/40 text-crisis'
    } else {
      icon = <Cloud size={13} aria-hidden="true" />
      label = 'Nuvem Sincronizada ✓'
      tone = 'border-money/40 text-money'
    }
  } else if (status === 'guest') {
    icon = <UserRound size={13} aria-hidden="true" />
    label = compact ? 'Convidado' : 'Convidado · Modo Offline'
  } else if (status === 'loading') {
    icon = <Loader2 size={13} className="animate-spin" aria-hidden="true" />
    label = 'Conectando…'
  }

  return (
    <button
      type="button"
      onClick={() => openModal()}
      title={status === 'offline' ? 'Saves guardados neste navegador' : 'Conta e cloud save'}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition hover:bg-white/5 ${tone}`}
    >
      {icon}
      <span className={compact ? 'hidden sm:inline' : ''}>{label}</span>
    </button>
  )
}
