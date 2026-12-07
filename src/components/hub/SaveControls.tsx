import { Download, Trash2, Upload, Volume2, VolumeX } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { applySaveJson, downloadSaveFile, resetAllProgress } from '../../lib/saveSystem'
import { useSharedStore } from '../../stores/sharedStore'
import { Modal } from '../shared/Modal'

type Feedback = { kind: 'ok' | 'error'; text: string } | null

export function SaveControls() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const soundEnabled = useSharedStore((s) => s.soundEnabled)
  const toggleSound = useSharedStore((s) => s.toggleSound)

  const handleExport = () => {
    downloadSaveFile()
    setFeedback({ kind: 'ok', text: 'Save exportado. Guarde o arquivo JSON em local seguro.' })
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const result = applySaveJson(await file.text())
    setFeedback(
      result.ok ? { kind: 'ok', text: 'Save importado com sucesso.' } : { kind: 'error', text: result.error },
    )
  }

  const handleReset = () => {
    resetAllProgress()
    setConfirmReset(false)
    setFeedback({ kind: 'ok', text: 'Todo o progresso foi apagado.' })
  }

  const btn =
    'flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-card-hover hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none'

  return (
    <section aria-label="Save e configurações" className="rounded-3xl border border-line bg-card/60 p-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" className={btn} onClick={handleExport}>
          <Download size={16} aria-hidden="true" /> Exportar save
        </button>
        <button type="button" className={btn} onClick={() => fileRef.current?.click()}>
          <Upload size={16} aria-hidden="true" /> Importar save
        </button>
        <button type="button" className={btn} onClick={toggleSound} aria-pressed={soundEnabled}>
          {soundEnabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
          Som {soundEnabled ? 'ligado' : 'desligado'}
        </button>
        <button
          type="button"
          className={`${btn} hover:border-crisis/50 hover:text-crisis`}
          onClick={() => setConfirmReset(true)}
        >
          <Trash2 size={16} aria-hidden="true" /> Apagar tudo
        </button>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleFile} />
      {feedback ? (
        <p role="status" className={`mt-3 text-center text-xs ${feedback.kind === 'ok' ? 'text-money' : 'text-crisis'}`}>
          {feedback.text}
        </p>
      ) : null}

      <Modal open={confirmReset} title="Apagar todo o progresso" onClose={() => setConfirmReset(false)}>
        <div className="p-6">
          <h2 className="font-display text-3xl tracking-wide text-crisis">Apagar todo o progresso?</h2>
          <p className="mt-2 text-sm text-muted">
            As carreiras de Empresário e de Presidente salvas neste navegador serão apagadas. Exporte um save antes se
            quiser guardar uma cópia.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-line py-3 text-sm font-semibold transition hover:bg-card-hover"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl bg-crisis py-3 text-sm font-semibold text-white transition hover:bg-red-400"
            >
              Apagar
            </button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
