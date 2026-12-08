import { HardDriveDownload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNow } from '../../hooks/useGameClock'

type Subscribe = (listener: () => void) => () => void

const ago = (ms: number): string => {
  const s = Math.floor(ms / 1000)
  if (s < 5) return 'agora'
  if (s < 60) return `há ${s}s`
  const m = Math.floor(s / 60)
  return m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)} h`
}

/** Indicador de sincronização do save: a store grava no navegador a cada mudança. */
export function SaveSyncBadge({ subscribe, compact = false }: { subscribe: Subscribe; compact?: boolean }) {
  const [savedAt, setSavedAt] = useState(() => Date.now())
  const now = useNow(5000)
  useEffect(() => subscribe(() => setSavedAt(Date.now())), [subscribe])
  const fresh = now - savedAt < 15000
  return (
    <div className="flex items-center gap-2 text-[11px] text-muted" title="O progresso é gravado neste navegador a cada ação. Use o Hub para exportar o save em JSON.">
      <span className="relative flex h-2 w-2">
        {fresh ? <span className="absolute inset-0 animate-ping rounded-full bg-money/60" /> : null}
        <span className="relative h-2 w-2 rounded-full bg-money" />
      </span>
      {compact ? null : <HardDriveDownload size={12} aria-hidden="true" />}
      <span>Save local · {ago(Math.max(0, now - savedAt))}</span>
    </div>
  )
}
