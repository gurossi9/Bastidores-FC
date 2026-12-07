export const randFloat = (min: number, max: number): number => min + Math.random() * (max - min)

export const randInt = (min: number, max: number): number => Math.floor(randFloat(min, max + 1))

export const pick = <T>(list: readonly T[]): T => {
  if (list.length === 0) throw new Error('Lista vazia em pick()')
  return list[Math.floor(Math.random() * list.length)] as T
}

export const chance = (probability: number): boolean => Math.random() < probability

export const uid = (prefix = 'id'): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

/** Sorteia um item ponderado por `weight`. */
export const weightedPick = <T extends { weight: number }>(list: readonly T[]): T => {
  const total = list.reduce((sum, item) => sum + item.weight, 0)
  let roll = Math.random() * total
  for (const item of list) {
    roll -= item.weight
    if (roll <= 0) return item
  }
  const last = list[list.length - 1]
  if (last === undefined) throw new Error('Lista vazia em weightedPick()')
  return last
}

/** Amostra de Poisson (algoritmo de Knuth), usada em placares. */
export const poisson = (lambda: number): number => {
  const limit = Math.exp(-lambda)
  let k = 0
  let p = 1
  do {
    k += 1
    p *= Math.random()
  } while (p > limit)
  return k - 1
}
