export type GameModeId = 'agent' | 'president' | 'player' | 'fans'

export type ModeAvailability = 'available' | 'locked'

export type AccentColor = 'money' | 'gold' | 'vip' | 'crisis'

export interface ModeMechanic {
  title: string
  description: string
}

export interface GameModeDefinition {
  id: GameModeId
  order: number
  name: string
  tagline: string
  description: string
  availability: ModeAvailability
  badge: string
  accent: AccentColor
  icon: 'briefcase' | 'crown' | 'shirt' | 'flag'
  highlights: string[]
  mechanics: ModeMechanic[]
}

export type Screen = 'hub' | GameModeId

export interface SaveFile {
  game: 'bastidores-fc'
  version: number
  exportedAt: string
  shared: unknown
  agent: unknown
  president: unknown
  /** Modo 3 (Da Várzea ao Topo). Ausente em saves anteriores ao Ciclo 22. */
  player?: unknown
  /** Bastidores Phone (conversas, feed e extrato). Ausente em saves anteriores ao celular. */
  phone?: unknown
  /** Modo 4 (Rei da Arquibancada). Ausente em saves anteriores ao Ciclo 24. */
  ultras?: unknown
  /** Progresso do tutorial interativo. Ausente em saves anteriores ao tutorial. */
  tutorial?: unknown
  /** Selo SHA-256 de integridade (saves a partir da v0.2). */
  integrity?: { alg: 'SHA-256'; hash: string; signedAt: string }
}
