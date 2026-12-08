import { FileText, Scale, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { FICTION_DISCLAIMER, LEGAL_DOCS, LEGAL_ORDER, TERMS_UPDATED_LABEL, TERMS_VERSION, type LegalDocId } from '../../data/legal/texts'
import { useLegalStore } from '../../stores/legalStore'
import { Modal } from '../shared/Modal'

function DocTabs({ active, onChange }: { active: LegalDocId; onChange: (id: LegalDocId) => void }) {
  return (
    <div role="tablist" aria-label="Documentos legais" className="flex flex-wrap gap-1.5">
      {LEGAL_ORDER.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={active === id}
          onClick={() => onChange(id)}
          className={`rounded-full border px-3 py-1 text-xs transition ${active === id ? 'border-gold bg-gold/10 text-white' : 'border-line text-muted hover:text-white'}`}
        >
          {LEGAL_DOCS[id].short}
        </button>
      ))}
    </div>
  )
}

export function LegalDocument({ id }: { id: LegalDocId }) {
  const doc = LEGAL_DOCS[id]
  return (
    <article className="mt-4 space-y-4 text-sm leading-relaxed text-zinc-300">
      <header>
        <h3 className="font-display text-2xl tracking-wide text-white">{doc.title}</h3>
        <p className="text-[11px] text-muted">
          Versão {TERMS_VERSION} · atualizado em {TERMS_UPDATED_LABEL}
        </p>
      </header>
      {doc.sections.map((section) => (
        <section key={section.heading}>
          <h4 className="font-semibold text-zinc-100">{section.heading}</h4>
          {section.paragraphs.map((p) => (
            <p key={p.slice(0, 48)} className="mt-1.5">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  )
}

/** Leitura dos textos legais (aberto pelo rodapé, pelo login ou pela conta). */
export function LegalModal() {
  const openDoc = useLegalStore((s) => s.openDoc)
  const open = useLegalStore((s) => s.open)
  const close = useLegalStore((s) => s.close)
  return (
    <Modal open={openDoc !== null} title="Documentos legais" onClose={close} size="lg">
      <div className="p-6">
        <div className="flex items-center gap-2 pr-10">
          <Scale size={20} className="text-gold" aria-hidden="true" />
          <h2 className="font-display text-3xl tracking-wide">Jurídico & Privacidade</h2>
        </div>
        <div className="mt-4">
          <DocTabs active={openDoc ?? 'termos'} onChange={open} />
        </div>
        <LegalDocument id={openDoc ?? 'termos'} />
      </div>
    </Modal>
  )
}

/**
 * Aceite obrigatório antes do primeiro jogo (e a cada nova versão dos termos).
 * Três caixas: Termos de Uso, Isenção de Responsabilidade Esportiva e Política de Privacidade (LGPD).
 */
export function TermsAcceptance() {
  const accept = useLegalStore((s) => s.accept)
  const previous = useLegalStore((s) => s.acceptedVersion)
  const [doc, setDoc] = useState<LegalDocId>('isencao')
  const [checks, setChecks] = useState({ termos: false, isencao: false, privacidade: false })
  const all = checks.termos && checks.isencao && checks.privacidade
  const items: { id: keyof typeof checks; label: string }[] = [
    { id: 'termos', label: 'Li e aceito os Termos de Uso.' },
    { id: 'isencao', label: 'Entendo que o jogo é ficção e sátira (Isenção de Responsabilidade Esportiva).' },
    { id: 'privacidade', label: 'Li a Política de Privacidade (LGPD) e concordo com o tratamento descrito.' },
  ]

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="glass animate-fade-up w-full max-w-2xl rounded-3xl p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10">
            <ShieldCheck size={22} className="text-gold" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-4xl leading-none tracking-wide">
              BASTIDORES <span className="text-money">FC</span>
            </h1>
            <p className="text-xs text-muted">{previous ? 'Os termos foram atualizados. Confirme para continuar.' : 'Antes do apito inicial, o contrato.'}</p>
          </div>
        </div>

        <p className="mt-4 rounded-2xl border border-gold/30 bg-gold/5 p-3 text-xs leading-relaxed text-amber-100/90 italic">{FICTION_DISCLAIMER}</p>

        <div className="mt-4">
          <DocTabs active={doc} onChange={setDoc} />
        </div>
        <div className="mt-2 max-h-64 overflow-y-auto rounded-2xl border border-line bg-black/30 px-4 pb-4">
          <LegalDocument id={doc} />
        </div>

        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">Aceite obrigatório</legend>
          {items.map((item) => (
            <label key={item.id} className="flex items-start gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={checks[item.id]}
                onChange={(e) => setChecks((c) => ({ ...c, [item.id]: e.target.checked }))}
                className="mt-0.5 h-4 w-4 shrink-0 accent-amber-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>

        <button
          type="button"
          disabled={!all}
          onClick={accept}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3 font-semibold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FileText size={16} aria-hidden="true" /> Aceitar e entrar nos bastidores
        </button>
      </div>
    </div>
  )
}
