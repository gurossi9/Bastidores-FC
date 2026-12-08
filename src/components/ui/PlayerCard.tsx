import {
  Briefcase,
  Crown,
  DollarSign,
  Flame,
  PartyPopper,
  Popcorn,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Minus,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { KEY_ATTRIBUTES, PERSONALITIES, playerAttributes } from '../../lib/football'
import type { Position } from '../../types/agent'
import type { AttributeKey, Personality } from '../../types/football'

/** Raridade da carta pelo overall. */
export type CardRarity = 'bronze' | 'prata' | 'ouro' | 'craque'

export const rarityOf = (overall: number): CardRarity =>
  overall >= 85 ? 'craque' : overall >= 75 ? 'ouro' : overall >= 65 ? 'prata' : 'bronze'

export const RARITY_LABEL: Record<CardRarity, string> = {
  bronze: 'Bronze',
  prata: 'Prata',
  ouro: 'Ouro',
  craque: 'Craque',
}

interface RarityStyle {
  /** Fundo da carta. */
  face: string
  /** Borda externa. */
  frame: string
  /** Cor do texto principal. */
  ink: string
  /** Texto secundário. */
  soft: string
  /** Trilho e preenchimento das barras. */
  track: string
  fill: string
  /** Silhueta. */
  silhouette: string
  /** Faixa do nome. */
  plate: string
}

const RARITY: Record<CardRarity, RarityStyle> = {
  bronze: {
    face: 'bg-[linear-gradient(160deg,#c08457_0%,#8a5530_45%,#4a2b16_100%)]',
    frame: 'border-[#d7a47a]/60',
    ink: 'text-[#fff3e6]',
    soft: 'text-[#f1cfae]',
    track: 'bg-black/30',
    fill: 'bg-[#ffd9b3]',
    silhouette: '#2b170a',
    plate: 'bg-black/25',
  },
  prata: {
    face: 'bg-[linear-gradient(160deg,#f4f4f5_0%,#b8bcc4_42%,#5d636e_100%)]',
    frame: 'border-white/70',
    ink: 'text-zinc-900',
    soft: 'text-zinc-700',
    track: 'bg-black/15',
    fill: 'bg-zinc-800',
    silhouette: '#3f444d',
    plate: 'bg-white/35',
  },
  ouro: {
    face: 'bg-[linear-gradient(160deg,#fff1b8_0%,#f5c542_35%,#c98a0b_70%,#7a4d05_100%)]',
    frame: 'border-[#ffe28a]',
    ink: 'text-[#2b1a00]',
    soft: 'text-[#5a3b00]',
    track: 'bg-black/15',
    fill: 'bg-[#2b1a00]',
    silhouette: '#6b4206',
    plate: 'bg-white/30',
  },
  craque: {
    face: 'bg-[radial-gradient(120%_80%_at_50%_0%,#0f5c47_0%,#06261d_55%,#030c09_100%)]',
    frame: 'border-gold',
    ink: 'text-[#fde68a]',
    soft: 'text-emerald-200',
    track: 'bg-white/10',
    fill: 'bg-[linear-gradient(90deg,#10b981,#f59e0b)]',
    silhouette: '#0b3b2e',
    plate: 'bg-black/35',
  },
}

const PERSONALITY_ICON: Record<Personality, LucideIcon> = {
  profissional: Briefcase,
  baladeiro: PartyPopper,
  mercenario: DollarSign,
  lider: Crown,
  pipoqueiro: Popcorn,
  racudo: Flame,
  vaidoso: Sparkles,
}

const ATTR_SHORT: Record<AttributeKey, string> = {
  finalizacao: 'FIN',
  passe: 'PAS',
  drible: 'DRI',
  velocidade: 'VEL',
  marcacao: 'MAR',
  fisico: 'FIS',
  cabeceio: 'CAB',
  reflexos: 'REF',
}

export interface CardPlayer {
  id: string
  nickname: string
  position: Position
  overall: number
  age: number
  form: number
  personality: Personality
  potential?: number
  morale?: number
  isStar?: boolean
}

export interface PlayerCardProps {
  player: CardPlayer
  size?: 'sm' | 'md'
  /** Selo inferior: % do passe, salário, preço. */
  tag?: { label: string; value: string }
  /** Escudo no canto (clube atual). */
  club?: ReactNode
  /** Marcadores de estado (lesão, suspensão, titular). */
  status?: ReactNode
  selected?: boolean
  dimmed?: boolean
  onClick?: () => void
  ariaLabel?: string
}

/** Seta e cor da forma física recente (6,5 = normal). */
function FormChip({ form, className }: { form: number; className: string }) {
  const Icon = form >= 7.2 ? TrendingUp : form <= 5.8 ? TrendingDown : Minus
  const tone = form >= 7.2 ? 'text-emerald-500' : form <= 5.8 ? 'text-red-500' : ''
  return (
    <span className={`flex items-center gap-0.5 ${className}`} title={`Forma ${form.toFixed(1)}`}>
      <Icon size={10} strokeWidth={3} className={tone} aria-hidden="true" />
      <span className="font-mono text-[9px] font-bold">{form.toFixed(1)}</span>
    </span>
  )
}

/** Silhueta estilizada de atleta (cabeça e ombros com gola de camisa). */
function Silhouette({ color, accent }: { color: string; accent: string }) {
  return (
    <svg viewBox="0 0 100 90" className="h-full w-full" aria-hidden="true">
      <circle cx="50" cy="30" r="17" fill={color} />
      <path d="M50 49 C28 49 14 60 10 90 L90 90 C86 60 72 49 50 49 Z" fill={color} />
      <path d="M40 50 L50 62 L60 50" fill="none" stroke={accent} strokeWidth="3" strokeLinejoin="round" opacity="0.7" />
    </svg>
  )
}

/** Carta colecionável do atleta, com raridade pelo overall, forma, personalidade e atributos principais. */
export function PlayerCard({ player, size = 'md', tag, club, status, selected, dimmed, onClick, ariaLabel }: PlayerCardProps) {
  const rarity = rarityOf(player.overall)
  const r = RARITY[rarity]
  const attrs = playerAttributes(player)
  const keys = KEY_ATTRIBUTES[player.position]
  const shown: AttributeKey[] = size === 'sm' ? keys.slice(0, 3) : [...keys, ...(['velocidade', 'fisico', 'passe'] as AttributeKey[])]
    .filter((k, i, arr) => arr.indexOf(k) === i)
    .slice(0, 6)
  const PersonaIcon = PERSONALITY_ICON[player.personality]
  const sm = size === 'sm'
  const Tag = onClick ? 'button' : 'div'

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      aria-label={ariaLabel ?? `${player.nickname}, ${player.position}, overall ${player.overall}, carta ${RARITY_LABEL[rarity]}`}
      className={`group relative isolate flex shrink-0 flex-col overflow-hidden border-2 text-left transition duration-200 ${r.face} ${r.frame} ${
        sm ? 'w-[104px] rounded-[14px] p-1.5' : 'w-40 rounded-[18px] p-2.5'
      } ${onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-8px_rgb(0_0_0/0.8)] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none active:scale-[0.97]' : ''} ${
        selected ? 'ring-2 ring-money ring-offset-2 ring-offset-bg' : ''
      } ${dimmed ? 'opacity-55 grayscale-[0.5]' : ''} ${
        rarity === 'craque' ? 'shadow-[0_0_24px_-4px_rgb(245_158_11/0.55),0_0_40px_-10px_rgb(16_185_129/0.6)]' : 'shadow-[0_8px_20px_-10px_rgb(0_0_0/0.9)]'
      }`}
    >
      {/* Brilho da carta */}
      <span className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(90%_55%_at_70%_10%,rgb(255_255_255/0.35),transparent_60%)]" />
      {rarity === 'craque' || rarity === 'ouro' ? (
        <span className="animate-shine pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      ) : null}

      <div className="flex items-start justify-between">
        <div className={`flex flex-col items-center leading-none ${r.ink}`}>
          <span className={`font-display font-bold tabular-nums ${sm ? 'text-2xl' : 'text-4xl'}`} style={{ fontFamily: 'var(--font-display)' }}>
            {player.overall}
          </span>
          <span className={`font-display font-bold ${sm ? 'text-[10px]' : 'text-xs'}`}>{player.position}</span>
          {player.isStar ? <Crown size={sm ? 10 : 12} className="mt-0.5" aria-label="Medalhão" /> : null}
        </div>
        <div className={`flex flex-col items-end gap-1 ${r.soft}`}>
          {club}
          <span title={PERSONALITIES[player.personality].label} className="flex items-center">
            <PersonaIcon size={sm ? 11 : 13} aria-label={PERSONALITIES[player.personality].label} />
          </span>
          <FormChip form={player.form} className={r.ink} />
        </div>
      </div>

      <div className={`-mt-3 self-center ${sm ? 'h-12 w-14' : 'h-20 w-24'}`}>
        <Silhouette color={r.silhouette} accent={rarity === 'craque' ? '#f59e0b' : '#ffffff'} />
      </div>

      <div className={`-mx-2.5 border-y border-white/15 px-1 py-0.5 text-center ${r.plate} ${sm ? '-mx-1.5' : ''}`}>
        <div className={`truncate font-display font-bold leading-tight ${r.ink} ${sm ? 'text-[12px]' : 'text-base'}`}>{player.nickname}</div>
        {!sm ? (
          <div className={`text-[9px] font-semibold tracking-widest uppercase ${r.soft}`}>
            {RARITY_LABEL[rarity]} · {Math.floor(player.age)} anos
            {player.potential !== undefined ? ` · pot ${player.potential}` : ''}
          </div>
        ) : null}
      </div>

      <ul className={`mt-1 grid gap-x-2 gap-y-0.5 ${sm ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {shown.map((k) => (
          <li key={k} className={`flex items-center gap-1 ${r.ink}`}>
            <span className={`w-6 text-[8px] font-bold ${r.soft}`}>{ATTR_SHORT[k]}</span>
            <span className={`h-1 flex-1 overflow-hidden rounded-full ${r.track}`}>
              <span className={`block h-full rounded-full ${r.fill}`} style={{ width: `${attrs[k]}%` }} />
            </span>
            <span className="w-4 text-right font-mono text-[9px] font-bold">{attrs[k]}</span>
          </li>
        ))}
      </ul>

      {player.morale !== undefined && !sm ? (
        <div className={`mt-1 flex items-center gap-1 text-[8px] font-bold ${r.soft}`} title={`Moral ${Math.round(player.morale)}`}>
          MORAL
          <span className={`h-1 flex-1 overflow-hidden rounded-full ${r.track}`}>
            <span
              className={`block h-full rounded-full ${player.morale < 40 ? 'bg-red-500' : r.fill}`}
              style={{ width: `${Math.max(0, Math.min(100, player.morale))}%` }}
            />
          </span>
        </div>
      ) : null}

      {tag ? (
        <div
          className={`mt-1.5 flex items-center justify-between gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-white ${sm ? 'text-[8px] tracking-tighter' : 'text-[10px]'}`}
        >
          <span className="min-w-0 truncate font-semibold uppercase opacity-80">{tag.label}</span>
          <span className="shrink-0 font-mono font-bold whitespace-nowrap text-money">{tag.value}</span>
        </div>
      ) : null}

      {status ? <div className="pointer-events-none absolute top-1 left-1/2 flex -translate-x-1/2 gap-0.5">{status}</div> : null}
    </Tag>
  )
}
