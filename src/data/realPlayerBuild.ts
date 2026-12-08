import type { RealPlayer, RealPlayerPosition } from '../types/clubs'

/**
 * Utilitários compartilhados pelos bancos de elencos reais (Séries A, B, C, D e sul-americanos).
 * Seed = [nome conhecido, posição, idade na temporada 2026, valor de mercado estimado em R$ mi, nacionalidade].
 */

export type Seed = [name: string, position: RealPlayerPosition, age: number, valueMillions: number, nationality?: string]

const SEASON = 2026

const slug = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/** Hash estável (FNV-1a) para derivar dados determinísticos a partir do id. */
const hash = (s: string): number => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const clampInt = (v: number, min: number, max: number): number => Math.round(Math.min(max, Math.max(min, v)))

/** Overall proporcional ao valor de mercado, com ajuste de idade (veterano vale menos do que joga; jovem vale pelo potencial). */
export const overallFromValue = (valueMillions: number, age: number): number => {
  const base = 64 + 7 * Math.log10(Math.max(0.2, valueMillions))
  const veteran = age >= 32 ? Math.min(8, (age - 31) * 1.5) : 0
  const youth = age <= 21 ? -2 : 0
  return clampInt(base + veteran + youth, 50, 88)
}

export const potentialFrom = (overall: number, age: number): number => {
  const growth = age <= 19 ? 12 : age <= 21 ? 9 : age <= 23 ? 6 : age <= 25 ? 3 : age <= 27 ? 1 : 0
  return clampInt(overall + growth, overall, 92)
}

/** Fim de contrato estimado: jovens e caros com vínculos mais longos, veteranos com contratos curtos. */
const contractFor = (id: string, age: number, valueMillions: number): number => {
  const spread = hash(id) % 3
  if (age >= 34) return SEASON + (spread === 0 ? 0 : 1)
  if (age <= 23 || valueMillions >= 40) return SEASON + 2 + spread
  return SEASON + 1 + spread
}

/** Salário mensal estimado: ~1% do valor por mês, com piso e adicional de medalhão. */
const salaryFor = (valueMillions: number, age: number): number => {
  const veteran = age >= 32 ? 120000 + Math.min(600000, valueMillions * 40000) : 0
  return Math.round(Math.max(15000, valueMillions * 1_000_000 * 0.01 + veteran) / 1000) * 1000
}

/**
 * Monta os jogadores de um clube. `shift` ajusta a escala da divisão (a Série C joga abaixo do
 * que o valor de mercado sugere) e `maxOverall` limita o teto (um veterano barato não vira craque
 * só pelo bônus de experiência).
 */
export const build = (clubId: string, seeds: Seed[], maxOverall = 88, shift = 0): RealPlayer[] =>
  seeds.map(([name, position, age, value, nationality = 'BRA']) => {
    const id = `${clubId}-${slug(name)}`
    const overall = clampInt(Math.min(maxOverall, overallFromValue(value, age) + shift), 45, 88)
    return {
      id,
      name,
      fullName: name,
      clubId,
      position,
      age,
      nationality,
      marketValue: Math.round(value * 1_000_000),
      overall,
      potential: potentialFrom(overall, age),
      contractUntil: contractFor(id, age, value),
      salary: salaryFor(value, age),
    }
  })
