import { create } from 'zustand'
import { sessionValues, submitOffer, type NegotiationResult, type NegotiationSession } from '../lib/negotiation'

type FinishHandler = (result: NegotiationResult) => void

interface NegotiationState {
  session: NegotiationSession | null
  onFinish: FinishHandler | null
  open: (session: NegotiationSession, onFinish: FinishHandler) => void
  setValue: (key: string, value: number) => void
  submit: () => void
  walkAway: () => void
  /** Fecha a mesa e entrega o resultado a quem abriu a negociação. */
  close: () => void
}

/** Mesa de negociação ativa (não é salva: uma negociação aberta some se o jogo for fechado). */
export const useNegotiationStore = create<NegotiationState>()((set, get) => ({
  session: null,
  onFinish: null,
  open: (session, onFinish) => set({ session, onFinish }),
  setValue: (key, value) =>
    set((s) =>
      s.session && s.session.status === 'open'
        ? {
            session: {
              ...s.session,
              fields: s.session.fields.map((f) =>
                f.key === key ? { ...f, value: Math.min(f.max, Math.max(f.min, value)) } : f,
              ),
            },
          }
        : s,
    ),
  submit: () => set((s) => (s.session ? { session: submitOffer(s.session) } : s)),
  walkAway: () =>
    set((s) => (s.session && s.session.status === 'open' ? { session: { ...s.session, status: 'cancelled' } } : s)),
  close: () => {
    const { session, onFinish } = get()
    set({ session: null, onFinish: null })
    if (session && onFinish) {
      onFinish({ status: session.status === 'open' ? 'cancelled' : session.status, values: sessionValues(session), rounds: session.round })
    }
  },
}))
