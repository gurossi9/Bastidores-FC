import { Lock } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'

/**
 * Tela de senha para a versão de teste publicada.
 * Afasta visitantes casuais; não é proteção forte (o código roda no navegador).
 * Para trocar a senha, gere o SHA-256 da nova senha e substitua ACCESS_HASH.
 */
const ACCESS_HASH = '65b63f26198b32b262a01532eec7eb6d26f819f4ed0d5ddb161984b57df8751a'
const STORAGE_KEY = 'bastidores-fc:access'

const sha256 = async (text: string): Promise<string> => {
  const data = new TextEncoder().encode(text.trim().toLowerCase())
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

const readUnlocked = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === ACCESS_HASH
  } catch {
    return false
  }
}

/** Sai da área VIP: apaga a liberação deste navegador e volta para a tela de senha. O progresso fica salvo. */
export const lockAccess = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Sem armazenamento: a recarga já pede a senha de novo.
  }
  window.location.reload()
}

export function AccessGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(readUnlocked)
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const [checking, setChecking] = useState(false)

  if (unlocked) return <>{children}</>

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setChecking(true)
    const ok = (await sha256(value)) === ACCESS_HASH
    setChecking(false)
    if (!ok) {
      setError(true)
      return
    }
    try {
      localStorage.setItem(STORAGE_KEY, ACCESS_HASH)
    } catch {
      // Sem armazenamento disponível: libera só nesta sessão.
    }
    setUnlocked(true)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <form onSubmit={submit} className="glass animate-fade-up w-full max-w-sm rounded-3xl p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10">
          <Lock size={22} className="text-gold" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-5xl leading-none tracking-wide">
          BASTIDORES <span className="text-money">FC</span>
        </h1>
        <p className="mt-2 text-sm text-muted">Versão de teste. Área VIP: só entra quem tem a senha.</p>
        <label className="mt-6 block text-left text-sm font-medium">
          Senha
          <input
            type="password"
            value={value}
            autoFocus
            autoComplete="current-password"
            onChange={(e) => {
              setValue(e.target.value)
              setError(false)
            }}
            className={`mt-1.5 w-full rounded-xl border bg-black/40 px-4 py-3 text-base outline-none transition focus:border-gold ${
              error ? 'border-crisis' : 'border-line'
            }`}
          />
        </label>
        {error ? <p className="mt-2 text-xs text-crisis">Senha errada. O segurança do camarote não deixou passar.</p> : null}
        <button
          type="submit"
          disabled={value.trim().length === 0 || checking}
          className="mt-5 w-full rounded-xl bg-gold py-3 font-semibold text-black transition hover:bg-amber-400 disabled:opacity-40"
        >
          Entrar nos bastidores
        </button>
      </form>
    </div>
  )
}
