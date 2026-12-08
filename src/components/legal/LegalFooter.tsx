import { LEGAL_DOCS, LEGAL_ORDER, FICTION_DISCLAIMER } from '../../data/legal/texts'
import { useLegalStore } from '../../stores/legalStore'

/** Rodapé global: aviso de obra ficcional e links para os textos legais. */
export function LegalFooter({ className = '' }: { className?: string }) {
  const open = useLegalStore((s) => s.open)
  return (
    <footer className={`mx-auto max-w-5xl px-4 text-center text-[11px] leading-relaxed text-muted ${className}`}>
      <p className="italic">{FICTION_DISCLAIMER}</p>
      <nav aria-label="Documentos legais" className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        {LEGAL_ORDER.map((id) => (
          <button key={id} type="button" onClick={() => open(id)} className="underline-offset-4 hover:text-white hover:underline">
            {id === 'privacidade' ? 'Privacidade (LGPD)' : id === 'contato' ? 'Contato e Remoção' : LEGAL_DOCS[id].title}
          </button>
        ))}
      </nav>
      <p className="mt-1 opacity-70">Marcas e nomes de clubes pertencem aos titulares. Jogo não oficial, sem vínculo com clubes ou entidades.</p>
    </footer>
  )
}
