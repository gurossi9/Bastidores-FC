/**
 * Lê um item de uma lista fixa do jogo com o índice limitado ao intervalo válido.
 * Protege contra níveis ou índices fora do esperado vindos de saves antigos ou editados.
 */
export const at = <T>(list: readonly T[], index: number): T => {
  if (list.length === 0) throw new Error('Lista de dados do jogo vazia')
  const safeIndex = Number.isFinite(index) ? Math.min(list.length - 1, Math.max(0, Math.floor(index))) : 0
  return list[safeIndex] as T
}

/** Primeiro item de uma lista fixa do jogo (que nunca é vazia). */
export const first = <T>(list: readonly T[]): T => at(list, 0)

/** Número finito ou o valor padrão (protege contra NaN, Infinity e campos ausentes). */
export const finiteOr = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

/** Inteiro limitado ao intervalo [min, max]; valores inválidos viram `fallback`. */
export const intInRange = (value: unknown, min: number, max: number, fallback: number): number =>
  Math.min(max, Math.max(min, Math.round(finiteOr(value, fallback))))

/** Lista ou lista vazia. */
export const arrayOr = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])

/** Objeto simples ou objeto vazio. */
export const recordOr = <T>(value: unknown): Record<string, T> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, T>) : {}

/** Mescla campo a campo um objeto de números, mantendo o padrão onde o valor salvo é inválido. */
export const mergeNumbers = <T extends object>(base: T, saved: unknown): T => {
  const src = recordOr<unknown>(saved)
  const out = { ...base }
  for (const key of Object.keys(base) as (keyof T)[]) {
    const fallback = base[key]
    if (typeof fallback === 'number') out[key] = finiteOr(src[key as string], fallback) as T[keyof T]
  }
  return out
}
