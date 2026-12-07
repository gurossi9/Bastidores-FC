import { useEffect, useState } from 'react'

/** Chama `onTick(agora)` imediatamente e a cada `intervalMs` enquanto o componente estiver montado. */
export const useInterval = (onTick: (now: number) => void, intervalMs: number, enabled = true): void => {
  useEffect(() => {
    if (!enabled) return
    onTick(Date.now())
    const id = window.setInterval(() => onTick(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [onTick, intervalMs, enabled])
}

/** Relógio de UI atualizado a cada segundo (para contagens regressivas). */
export const useNow = (intervalMs = 1000): number => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}
