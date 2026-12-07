import { Crown, Gavel, Landmark, Megaphone, PiggyBank, Users, Zap } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import {
  CLUB_COLOR_PRESETS,
  DIVISIONS,
  IMPEACHMENT_THRESHOLD,
  SUGGESTED_CLUBS,
} from '../../data/president/divisions'
import { formatMoney } from '../../lib/format'
import { usePresidentStore } from '../../stores/presidentStore'
import { useSharedStore } from '../../stores/sharedStore'
import type { ClubColors } from '../../types/president'
import { Modal } from '../shared/Modal'
import { ModeTopBar } from '../shared/ModeTopBar'
import { StatBar, StatTile } from '../shared/StatBar'

function ClubCrest({ short, colors, size = 56 }: { short: string; colors: ClubColors; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-2xl border-2 font-display tracking-wide"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, ${colors.primary} 0 50%, ${colors.secondary} 50% 100%)`,
        borderColor: '#f59e0b',
        color: '#09090b',
        textShadow: '0 0 6px rgba(255,255,255,0.8)',
      }}
      aria-hidden="true"
    >
      {short || '???'}
    </div>
  )
}

function PresidentSetup() {
  const startCareer = usePresidentStore((s) => s.startCareer)
  const [presidentName, setPresidentName] = useState('')
  const [clubName, setClubName] = useState(SUGGESTED_CLUBS[0].name)
  const [clubShort, setClubShort] = useState(SUGGESTED_CLUBS[0].short)
  const [colorIndex, setColorIndex] = useState(0)
  const colors = CLUB_COLOR_PRESETS[colorIndex].colors
  const valid = presidentName.trim().length >= 2 && clubName.trim().length >= 3 && clubShort.trim().length === 3

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (valid) startCareer({ presidentName, clubName, clubShort, colors })
  }

  const input =
    'mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-gold'

  return (
    <form onSubmit={submit} className="animate-fade-up mx-auto max-w-md rounded-3xl border border-gold/30 bg-card p-6">
      <div className="flex items-center gap-3">
        <ClubCrest short={clubShort.toUpperCase()} colors={colors} />
        <div>
          <h1 className="font-display text-4xl leading-none tracking-wide">Tome posse</h1>
          <p className="text-xs text-muted">Série D · cofre no vermelho · conselho desconfiado</p>
        </div>
      </div>

      <label className="mt-6 block text-sm font-medium">
        Seu nome
        <input
          className={input}
          value={presidentName}
          maxLength={32}
          onChange={(e) => setPresidentName(e.target.value)}
          placeholder="Ex.: Dr. Anselmo Cardoso"
          autoComplete="off"
        />
      </label>

      <fieldset className="mt-4">
        <legend className="text-sm font-medium">Clube tradicional falido</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {SUGGESTED_CLUBS.map((club) => (
            <button
              key={club.short}
              type="button"
              onClick={() => {
                setClubName(club.name)
                setClubShort(club.short)
              }}
              className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                clubName === club.name ? 'border-gold bg-gold/10 text-white' : 'border-line text-muted hover:text-white'
              }`}
            >
              {club.name}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid grid-cols-[1fr_90px] gap-2">
        <label className="block text-sm font-medium">
          Nome do clube
          <input className={input} value={clubName} maxLength={40} onChange={(e) => setClubName(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Sigla
          <input
            className={`${input} uppercase`}
            value={clubShort}
            maxLength={3}
            onChange={(e) => setClubShort(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())}
          />
        </label>
      </div>

      <fieldset className="mt-4">
        <legend className="text-sm font-medium">Cores</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {CLUB_COLOR_PRESETS.map((preset, i) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setColorIndex(i)}
              aria-label={preset.name}
              aria-pressed={i === colorIndex}
              className={`h-9 w-9 rounded-full border-2 transition ${i === colorIndex ? 'border-gold scale-110' : 'border-line'}`}
              style={{
                background: `linear-gradient(135deg, ${preset.colors.primary} 0 50%, ${preset.colors.secondary} 50% 100%)`,
              }}
            />
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={!valid}
        className="mt-6 w-full rounded-xl bg-gold py-3 font-semibold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Assinar o termo de posse
      </button>
    </form>
  )
}

function PresidentOverview() {
  const profile = usePresidentStore((s) => s.profile)
  const resources = usePresidentStore((s) => s.resources)
  const division = usePresidentStore((s) => s.division)
  const season = usePresidentStore((s) => s.season)
  if (!profile) return null
  const div = DIVISIONS.find((d) => d.id === division)
  const atRisk = resources.approval < IMPEACHMENT_THRESHOLD + 10

  return (
    <div className="animate-fade-up space-y-4">
      <section className="flex items-center gap-4 rounded-3xl border border-gold/30 bg-card p-5">
        <ClubCrest short={profile.clubShort} colors={profile.colors} size={64} />
        <div className="min-w-0">
          <div className="text-xs font-semibold tracking-widest text-gold uppercase">
            {div?.short} · Temporada {season}
          </div>
          <h1 className="font-display text-3xl leading-none tracking-wide sm:text-4xl">{profile.clubName}</h1>
          <p className="mt-1 text-sm text-muted">Presidente {profile.presidentName}</p>
        </div>
      </section>

      <section aria-label="Recursos" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <StatTile label="Cofre do clube" value={formatMoney(resources.clubVault)} accent="money" icon={Landmark} />
        <StatTile label="Patrimônio pessoal" value={formatMoney(resources.personalWealth)} accent="gold" icon={PiggyBank} />
        <StatBar
          label="Energia política"
          value={resources.politicalEnergy}
          max={resources.maxPoliticalEnergy}
          accent="vip"
          icon={Zap}
        />
        <StatBar
          label="Aprovação"
          value={resources.approval}
          accent={atRisk ? 'crisis' : 'money'}
          icon={Users}
          display={`${Math.round(resources.approval)}%`}
        />
        <StatBar
          label="Pressão mídia/STJD"
          value={resources.mediaPressure}
          accent="crisis"
          icon={Megaphone}
          display={`${Math.round(resources.mediaPressure)}%`}
        />
        <StatTile
          label="Impeachment"
          value={`< ${IMPEACHMENT_THRESHOLD}%`}
          accent="crisis"
          icon={Gavel}
          hint="Aprovação mínima para seguir no cargo"
        />
      </section>

      <section className="rounded-3xl border border-line bg-card p-5">
        <h2 className="flex items-center gap-2 text-xs font-semibold tracking-widest text-muted uppercase">
          <Crown size={14} className="text-gold" aria-hidden="true" /> Caminho até o topo
        </h2>
        <ol className="mt-3 grid grid-cols-5 gap-1.5">
          {[...DIVISIONS].reverse().map((d) => {
            const current = d.id === division
            const reached = div ? d.tier >= div.tier : false
            return (
              <li
                key={d.id}
                className={`flex min-w-0 items-center justify-center rounded-xl border px-0.5 py-2 text-center text-[10px] leading-tight font-semibold hyphens-manual sm:text-[11px] ${
                  current
                    ? 'border-gold bg-gold/15 text-gold'
                    : reached
                      ? 'border-line text-zinc-300'
                      : 'border-line text-zinc-600'
                }`}
              >
                {d.id === 'libertadores' ? 'Liberta\u00addores' : d.short}
              </li>
            )
          })}
        </ol>
      </section>

      <p className="text-center text-xs text-muted">
        Elenco, tabela, política e estádio abrem nas próximas atualizações.
      </p>
    </div>
  )
}

export function PresidentMode() {
  const goTo = useSharedStore((s) => s.goTo)
  const profile = usePresidentStore((s) => s.profile)
  const resetCareer = usePresidentStore((s) => s.resetCareer)
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div className="min-h-dvh">
      <ModeTopBar
        title="Cartola / Presidente"
        subtitle={profile ? profile.clubName : 'Nova gestão'}
        accent="gold"
        onBack={() => goTo('hub')}
        onReset={profile ? () => setConfirmReset(true) : undefined}
      />
      <main className="mx-auto max-w-5xl px-4 py-6">{profile ? <PresidentOverview /> : <PresidentSetup />}</main>

      <Modal open={confirmReset} title="Renunciar à presidência" onClose={() => setConfirmReset(false)}>
        <div className="p-6">
          <h2 className="font-display text-3xl tracking-wide text-crisis">Renunciar ao cargo?</h2>
          <p className="mt-2 text-sm text-muted">A gestão atual será apagada e você assume um novo clube na Série D.</p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-line py-3 text-sm font-semibold hover:bg-card-hover"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                resetCareer()
                setConfirmReset(false)
              }}
              className="rounded-xl bg-crisis py-3 text-sm font-semibold text-white hover:bg-red-400"
            >
              Renunciar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
