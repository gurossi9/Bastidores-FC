import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { TERMS_VERSION, type LegalDocId } from '../data/legal/texts'

interface LegalPersisted {
  acceptedVersion: string | null
  acceptedAt: string | null
}

interface LegalState extends LegalPersisted {
  /** Documento aberto para leitura no LegalModal (null = fechado). */
  openDoc: LegalDocId | null
  accept: () => void
  open: (doc: LegalDocId) => void
  close: () => void
  forget: () => void
}

export const useLegalStore = create<LegalState>()(
  persist(
    (set) => ({
      acceptedVersion: null,
      acceptedAt: null,
      openDoc: null,
      accept: () => set({ acceptedVersion: TERMS_VERSION, acceptedAt: new Date().toISOString() }),
      open: (doc) => set({ openDoc: doc }),
      close: () => set({ openDoc: null }),
      forget: () => set({ acceptedVersion: null, acceptedAt: null }),
    }),
    {
      name: 'bastidores-fc:legal',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): LegalPersisted => ({ acceptedVersion: s.acceptedVersion, acceptedAt: s.acceptedAt }),
    },
  ),
)

/** Aceite vigente (versão atual dos termos). */
export const hasAcceptedCurrentTerms = (): boolean => useLegalStore.getState().acceptedVersion === TERMS_VERSION
