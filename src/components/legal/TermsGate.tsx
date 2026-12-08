import type { ReactNode } from 'react'
import { TERMS_VERSION } from '../../data/legal/texts'
import { useLegalStore } from '../../stores/legalStore'
import { TermsAcceptance } from './LegalModal'

/** Só libera o jogo depois do aceite da versão vigente dos termos. */
export function TermsGate({ children }: { children: ReactNode }) {
  const accepted = useLegalStore((s) => s.acceptedVersion === TERMS_VERSION)
  return accepted ? <>{children}</> : <TermsAcceptance />
}
