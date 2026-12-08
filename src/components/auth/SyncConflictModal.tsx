import { Cloud, HardDrive } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useAuthStore, type SlotConflict, type SlotSide } from '../../stores/authStore'
import { Modal } from '../shared/Modal'

const when = (iso: string | null): string => (iso ? new Date(iso).toLocaleString('pt-BR') : 'data desconhecida')

function Side({ side, label, icon, selected, newer, onPick }: { side: SlotSide; label: string; icon: ReactNode; selected: boolean; newer: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={selected}
      className={`rounded-xl border p-2.5 text-left transition ${selected ? 'border-gold bg-gold/10' : 'border-line hover:border-zinc-500'}`}
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
        {icon} {label}
        {newer ? <span className="ml-auto rounded bg-money/15 px-1.5 py-0.5 text-[10px] text-money">mais recente</span> : null}
      </div>
      <div className="mt-1 truncate text-[11px] text-muted">{side.summary}</div>
      <div className="text-[10px] text-muted">{when(side.savedAt)}</div>
    </button>
  )
}

function ConflictRow({ conflict, choice, onChoose }: { conflict: SlotConflict; choice: 'local' | 'cloud'; onChoose: (c: 'local' | 'cloud') => void }) {
  return (
    <li className="rounded-2xl border border-line bg-black/30 p-3">
      <div className="text-sm font-semibold">Slot {conflict.slot}</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Side side={conflict.local} label="Este navegador" icon={<HardDrive size={12} aria-hidden="true" />} selected={choice === 'local'} newer={conflict.newer === 'local'} onPick={() => onChoose('local')} />
        <Side side={conflict.cloud} label="Nuvem" icon={<Cloud size={12} aria-hidden="true" />} selected={choice === 'cloud'} newer={conflict.newer === 'cloud'} onPick={() => onChoose('cloud')} />
      </div>
    </li>
  )
}

/** Ao logar, slots diferentes no navegador e na nuvem: o jogador escolhe qual versão manter em cada um. */
export function SyncConflictModal() {
  const conflicts = useAuthStore((s) => s.conflicts)
  const resolve = useAuthStore((s) => s.resolveConflicts)
  const [choices, setChoices] = useState<Record<number, 'local' | 'cloud'>>({})
  const [busy, setBusy] = useState(false)
  const open = conflicts.length > 0

  return (
    <Modal open={open} title="Escolha quais saves manter" onClose={() => undefined}>
      <div className="p-6">
        <h2 className="pr-10 font-display text-3xl tracking-wide text-gold">Conflito de saves</h2>
        <p className="mt-1 text-xs text-muted">
          Estes slots têm versões diferentes neste navegador e na nuvem. Escolha qual manter em cada um; a outra será substituída. A mais recente já vem marcada.
        </p>
        <ul className="mt-4 space-y-2">
          {conflicts.map((c) => (
            <ConflictRow key={c.slot} conflict={c} choice={choices[c.slot] ?? c.newer} onChoose={(v) => setChoices((prev) => ({ ...prev, [c.slot]: v }))} />
          ))}
        </ul>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            await resolve(choices)
            setChoices({})
            setBusy(false)
          }}
          className="mt-5 w-full rounded-xl bg-gold py-3 font-semibold text-black transition hover:bg-amber-400 disabled:opacity-40"
        >
          {busy ? 'Sincronizando…' : 'Confirmar escolhas'}
        </button>
      </div>
    </Modal>
  )
}
