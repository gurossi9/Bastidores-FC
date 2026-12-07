import { FileText, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { POSITION_LABELS } from '../../data/agent/players'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS, formLabel, KEY_ATTRIBUTES, PERSONALITIES, playerAttributes } from '../../lib/football'
import { formatCompactMoney } from '../../lib/format'
import type { Position } from '../../types/agent'
import type { ContractClauses, Personality } from '../../types/football'
import { Modal } from './Modal'
import { MiniBar, Pill } from './ui'

export interface SheetPlayer {
  id: string
  name: string
  nickname: string
  age: number
  position: Position
  overall: number
  potential?: number
  personality: Personality
  form: number
  morale: number
  salary: number
  contractYears: number
  clauses: ContractClauses
  isStar?: boolean
  workRate?: number
}

interface PlayerSheetProps {
  player: SheetPlayer | null
  salaryUnit: string
  value?: number
  subtitle?: string
  footer?: ReactNode
  onClose: () => void
}

/** Cor relativa ao próprio overall: mostra os pontos fortes e fracos do atleta. */
const barAccent = (v: number, overall: number) => (v >= overall + 2 ? 'money' : v >= overall - 10 ? 'gold' : 'crisis')

export function PlayerSheet({ player, salaryUnit, value, subtitle, footer, onClose }: PlayerSheetProps) {
  if (!player) return null
  const attrs = playerAttributes(player)
  const keys = KEY_ATTRIBUTES[player.position]
  const persona = PERSONALITIES[player.personality]
  const form = formLabel(player.form)
  const c = player.clauses
  const ordered = [
    ...keys,
    ...ATTRIBUTE_KEYS.filter((k) => !keys.includes(k) && !(k === 'reflexos' && player.position !== 'GOL')),
  ]

  return (
    <Modal open title={`Ficha de ${player.nickname}`} onClose={onClose}>
      <div className="p-5">
        <div className="flex items-start gap-3 pr-10">
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-line bg-bg">
            <span className="font-display text-3xl leading-none tabular-nums">{player.overall}</span>
            <span className="text-[9px] text-muted">OVR</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 font-display text-2xl leading-none tracking-wide">
              {player.isStar ? <Star size={16} className="text-gold" aria-label="Medalhão" /> : null}
              {player.nickname}
            </div>
            <div className="truncate text-xs text-muted">
              {player.name} · {Math.floor(player.age)} anos · {POSITION_LABELS[player.position]}
            </div>
            {subtitle ? <div className="truncate text-xs text-muted">{subtitle}</div> : null}
            <div className="mt-1.5 flex flex-wrap gap-1">
              <Pill accent="vip">{persona.label}</Pill>
              <Pill accent={form.tone}>
                Forma {player.form.toFixed(1)} · {form.label}
              </Pill>
              {player.potential ? <Pill accent="gold">Pot. {player.potential}</Pill> : null}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-zinc-300 italic">{persona.description}</p>

        <h3 className="mt-4 text-[11px] font-semibold tracking-widest text-muted uppercase">Atributos</h3>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
          {ordered.map((k) => (
            <li key={k}>
              <div className="flex justify-between text-xs">
                <span className={keys.includes(k) ? 'font-semibold text-white' : 'text-muted'}>{ATTRIBUTE_LABELS[k]}</span>
                <span className="tabular-nums">{attrs[k]}</span>
              </div>
              <MiniBar value={attrs[k]} max={99} accent={barAccent(attrs[k], player.overall)} />
            </li>
          ))}
          <li>
            <div className="flex justify-between text-xs">
              <span className="text-muted">Moral</span>
              <span className="tabular-nums">{Math.round(player.morale)}</span>
            </div>
            <MiniBar value={player.morale} accent={player.morale < 40 ? 'crisis' : 'money'} />
          </li>
          {player.workRate !== undefined ? (
            <li>
              <div className="flex justify-between text-xs">
                <span className="text-muted">Entrega</span>
                <span className="tabular-nums">{Math.round(player.workRate * 100)}%</span>
              </div>
              <MiniBar value={player.workRate * 100} accent={player.workRate < 0.6 ? 'crisis' : 'money'} />
            </li>
          ) : null}
        </ul>

        <h3 className="mt-5 flex items-center gap-1.5 text-[11px] font-semibold tracking-widest text-muted uppercase">
          <FileText size={12} aria-hidden="true" /> Contrato
        </h3>
        <dl className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
          {[
            ['Salário', `${formatCompactMoney(player.salary)}${salaryUnit}`],
            ['Duração', `${player.contractYears.toFixed(player.contractYears % 1 ? 2 : 0)} ano(s)`],
            ['Luvas pagas', formatCompactMoney(c.signingBonus)],
            ['Multa rescisória', formatCompactMoney(c.releaseClause)],
            ['Bônus por gol', formatCompactMoney(c.goalBonus)],
            ['Direitos de imagem', `${c.imageRights}% do atleta`],
            ['% de revenda', `${c.sellOnPercent}%`],
            ...(value !== undefined ? [['Valor de mercado', formatCompactMoney(value)]] : []),
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-line bg-bg/50 px-2.5 py-1.5">
              <dt className="text-[10px] text-muted">{k}</dt>
              <dd className="font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        {c.underTable > 0 || c.kickback > 0 ? (
          <div className="mt-2 rounded-xl border border-crisis/40 bg-crisis/5 px-3 py-2 text-xs text-crisis">
            Contrato de gaveta:
            {c.underTable > 0 ? ` ${formatCompactMoney(c.underTable)} por fora.` : ''}
            {c.kickback > 0 ? ` Retorno de ${formatCompactMoney(c.kickback)} combinado com o dirigente.` : ''}
          </div>
        ) : null}
        {footer ? <div className="mt-4">{footer}</div> : null}
      </div>
    </Modal>
  )
}
