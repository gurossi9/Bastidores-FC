import { Download, FolderOpen, Save, Trash2, Upload, Volume2, VolumeX } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { playSound } from '../../lib/audio'
import {
  applySaveJson,
  deleteSlot,
  downloadSaveFile,
  listSlots,
  loadFromSlot,
  resetAllProgress,
  saveToSlot,
  type SlotInfo,
} from '../../lib/saveSystem'
import { useSharedStore } from '../../stores/sharedStore'
import { useToastStore } from '../../stores/toastStore'
import { ConfirmModal } from '../shared/ConfirmModal'
import { Modal } from '../shared/Modal'
import { ActionButton } from '../shared/ui'

const toast = (ok: boolean, title: string, message?: string) =>
  useToastStore.getState().push({ kind: ok ? 'success' : 'error', title, message })

export function SaveControls() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [slotsOpen, setSlotsOpen] = useState(false)
  const [slots, setSlots] = useState<SlotInfo[]>([])
  const soundEnabled = useSharedStore((s) => s.soundEnabled)
  const volume = useSharedStore((s) => s.volume)
  const toggleSound = useSharedStore((s) => s.toggleSound)
  const setVolume = useSharedStore((s) => s.setVolume)

  const openSlots = () => {
    setSlots(listSlots())
    setSlotsOpen(true)
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const result = applySaveJson(await file.text())
    if (result.ok) toast(true, 'Save importado')
    else toast(false, 'Falha ao importar', result.error)
  }

  const btn =
    'flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-card-hover hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none'

  return (
    <section aria-label="Save e configurações" className="rounded-3xl border border-line bg-card/60 p-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" className={btn} onClick={openSlots}>
          <FolderOpen size={16} aria-hidden="true" /> Slots de save
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => {
            downloadSaveFile()
            toast(true, 'Save exportado', 'Guarde o arquivo JSON em local seguro.')
          }}
        >
          <Download size={16} aria-hidden="true" /> Exportar JSON
        </button>
        <button type="button" className={btn} onClick={() => fileRef.current?.click()}>
          <Upload size={16} aria-hidden="true" /> Importar JSON
        </button>
        <button type="button" className={`${btn} hover:border-crisis/50 hover:text-crisis`} onClick={() => setConfirmReset(true)}>
          <Trash2 size={16} aria-hidden="true" /> Apagar tudo
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-bg/50 px-3 py-2">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Desligar som' : 'Ligar som'}
          className="text-zinc-300 hover:text-white"
        >
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(volume * 100)}
          disabled={!soundEnabled}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          onPointerUp={() => playSound('coins')}
          aria-label="Volume dos efeitos"
          className="flex-1 accent-emerald-500 disabled:opacity-40"
        />
        <span className="w-10 text-right text-xs text-muted tabular-nums">{soundEnabled ? `${Math.round(volume * 100)}%` : 'mudo'}</span>
      </div>

      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleFile} />

      <Modal open={slotsOpen} title="Slots de save" onClose={() => setSlotsOpen(false)}>
        <div className="p-6">
          <h2 className="font-display text-3xl tracking-wide">Slots de save</h2>
          <p className="mt-1 text-xs text-muted">Cada slot guarda as duas carreiras e as conquistas neste navegador.</p>
          <ul className="mt-4 space-y-2">
            {slots.map((s) => (
              <li key={s.slot} className="rounded-2xl border border-line bg-bg/50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">Slot {s.slot}</div>
                    <div className="truncate text-xs text-muted">{s.summary}</div>
                    {s.savedAt ? (
                      <div className="text-[10px] text-muted">{new Date(s.savedAt).toLocaleString('pt-BR')}</div>
                    ) : null}
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  <ActionButton
                    size="sm"
                    onClick={() => {
                      const r = saveToSlot(s.slot)
                      toast(r.ok, r.ok ? `Salvo no slot ${s.slot}` : 'Falha ao salvar', r.ok ? undefined : r.error)
                      setSlots(listSlots())
                    }}
                  >
                    <Save size={12} aria-hidden="true" /> Salvar
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant="outline"
                    accent="vip"
                    disabled={!s.savedAt}
                    onClick={() => {
                      const r = loadFromSlot(s.slot)
                      toast(r.ok, r.ok ? `Slot ${s.slot} carregado` : 'Falha ao carregar', r.ok ? undefined : r.error)
                      if (r.ok) setSlotsOpen(false)
                    }}
                  >
                    Carregar
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    disabled={!s.savedAt}
                    onClick={() => {
                      deleteSlot(s.slot)
                      setSlots(listSlots())
                    }}
                  >
                    Limpar
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Modal>

      <ConfirmModal
        open={confirmReset}
        title="Apagar todo o progresso?"
        body="As carreiras de Empresário e de Presidente e as conquistas deste navegador serão apagadas. Os slots de save continuam guardados."
        confirmLabel="Apagar"
        onConfirm={() => {
          resetAllProgress()
          setConfirmReset(false)
          toast(true, 'Progresso apagado')
        }}
        onClose={() => setConfirmReset(false)}
      />
    </section>
  )
}
