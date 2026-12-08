import { Landmark, Package, ShoppingCart } from 'lucide-react'
import { findStadiumSector, getSectorType, getUltrasMaterial, getUltrasRank, getUltrasWing, materialsForRank, sectorRequirements, stadiumFor } from '../../../data/ultras'
import { formatMoney } from '../../../lib/format'
import { useUltrasStore } from '../../../stores/ultrasStore'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { formatMembers, runUltras } from '../shared'

export function StadiumTab() {
  const s = useUltrasStore()
  if (!s.group) return null
  const stadium = stadiumFor(s.group.clubId)
  const current = findStadiumSector(s.sectorId)
  const shop = materialsForRank(s.rank)
  const fee = 3_000 + getUltrasRank(s.rank).index * 2_500

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Estádio e setores" icon={<Landmark size={14} aria-hidden="true" />}>
        {stadium ? (
          <>
            <p className="text-sm text-zinc-300">
              {stadium.name}, {stadium.city} · {stadium.capacity.toLocaleString('pt-BR')} lugares. A divisão em setores é genérica: o jogo usa só a geometria do estádio.
            </p>
            <p className="mt-1 text-[12px] text-muted">
              Setor atual: <span className="font-semibold text-white">{current?.name ?? 'nenhum'}</span>. Mudar de setor custa {formatMoney(fee)}.
            </p>
            <div className="mt-3 space-y-2">
              {stadium.sectors.map((sec) => {
                const type = getSectorType(sec.typeId)
                const check = sectorRequirements(sec.typeId, { members: s.members, respect: s.status.respeito, diretoria: s.status.relacaoDiretoria })
                const here = s.sectorId === sec.id
                return (
                  <div key={sec.id} className={`rounded-2xl border p-3 ${here ? 'border-crisis/50 bg-crisis/10' : 'border-white/5 bg-black/30'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold">
                        {sec.name} <span className="text-[11px] text-muted">{sec.capacity.toLocaleString('pt-BR')} lugares</span>
                      </div>
                      {here ? (
                        <Pill accent="crisis">Casa da organizada</Pill>
                      ) : (
                        <ActionButton accent="crisis" size="sm" disabled={!check.ok || s.cash < fee} onClick={() => runUltras((x) => x.requestSector(sec.typeId), sec.name)}>
                          Pleitear
                        </ActionButton>
                      )}
                    </div>
                    <div className="text-[11px] text-muted">{type.description}</div>
                    <div className="mt-1 text-[11px] text-zinc-400">
                      Festa +{type.festaPerMatch}/jogo · visibilidade na TV {Math.round(type.visibility * 100)}%
                    </div>
                    {!here && !check.ok ? <div className="text-[10px] text-zinc-500">Falta: {check.missing.join(', ')}</div> : null}
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">Estádio indisponível.</p>
        )}
      </Section>

      <div className="space-y-4">
        <Section title="Estoque" icon={<Package size={14} aria-hidden="true" />}>
          {s.materials.length === 0 ? (
            <p className="text-sm text-muted">Estoque vazio. Compre bandeiras, faixas e instrumentos na loja abaixo.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {s.materials.map((m) => {
                const def = getUltrasMaterial(m.materialId)
                return (
                  <li key={m.materialId} className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-black/20 px-3 py-1.5">
                    <span className="truncate">{def?.name ?? m.materialId}</span>
                    <span className="shrink-0 text-[12px] text-muted tabular-nums">
                      {formatMembers(m.quantity)}x{def && def.durability > 0 ? ` · ${m.usesLeft} usos` : ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Section>
        <Section title="Loja de materiais" icon={<ShoppingCart size={14} aria-hidden="true" />}>
          <div className="space-y-2">
            {shop.map((m) => {
              const wingMissing = m.requiresWing && !s.wings.some((w) => w.id === m.requiresWing)
              const noCash = s.cash < m.cost
              return (
                <div key={m.id} className="rounded-2xl border border-white/5 bg-black/30 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 text-sm font-semibold">
                      {m.name} {m.restricted ? <Pill accent="crisis">Proibido</Pill> : null}
                    </div>
                    <ActionButton accent="crisis" size="sm" disabled={Boolean(wingMissing) || noCash} onClick={() => runUltras((x) => x.buyMaterial(m.id, 1), m.name)}>
                      Comprar · {formatMoney(m.cost)}
                    </ActionButton>
                  </div>
                  <div className="text-[11px] text-muted">{m.description}</div>
                  <div className="text-[10px] text-zinc-500">
                    {m.durability > 0 ? `Dura ${m.durability} jogos · +${m.festaBonus} festa por jogo` : 'Consumível, usado nas festas'}
                    {wingMissing && m.requiresWing ? ` · exige a ala ${getUltrasWing(m.requiresWing).name}` : ''}
                    {m.restricted ? ` · +${m.heatIfUsed} de calor se usado` : ''}
                  </div>
                </div>
              )
            })}
          </div>
        </Section>
      </div>
    </div>
  )
}
