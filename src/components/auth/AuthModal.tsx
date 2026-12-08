import { Check, Cloud, CloudOff, KeyRound, LogOut, Mail, RefreshCw, ShieldAlert, Trash2, UserRound, X } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { TERMS_VERSION } from '../../data/legal/texts'
import { isCloudConfigured } from '../../lib/supabase'
import { checkPassword, isValidEmail, useAuthStore, type AuthResult, type AuthView } from '../../stores/authStore'
import { useLegalStore } from '../../stores/legalStore'
import { useToastStore } from '../../stores/toastStore'
import { Modal } from '../shared/Modal'

const input =
  'mt-1.5 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-gold focus:shadow-[0_0_0_3px_rgb(245_158_11/0.2)]'
const primary =
  'flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3 font-semibold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

function Feedback({ result }: { result: AuthResult | null }) {
  if (!result) return null
  const text = result.ok ? result.message : result.error
  if (!text) return null
  return (
    <p role="status" className={`mt-3 rounded-xl border px-3 py-2 text-xs ${result.ok ? 'border-money/40 bg-money/10 text-emerald-200' : 'border-crisis/40 bg-crisis/10 text-red-200'}`}>
      {text}
    </p>
  )
}

function PasswordRules({ password }: { password: string }) {
  const check = checkPassword(password)
  return (
    <ul className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
      {check.rules.map((r) => (
        <li key={r.label} className={`flex items-center gap-1 ${r.ok ? 'text-money' : 'text-muted'}`}>
          {r.ok ? <Check size={11} aria-hidden="true" /> : <X size={11} aria-hidden="true" />} {r.label}
        </li>
      ))}
    </ul>
  )
}

/** Aceite dos termos dentro do modal (necessário antes de criar conta ou usar o Google). */
function TermsCheckbox({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  const accept = useLegalStore((s) => s.accept)
  const open = useLegalStore((s) => s.open)
  return (
    <label className="mt-4 flex items-start gap-2 text-xs text-muted">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => {
          if (e.target.checked) accept()
          onChange(e.target.checked)
        }}
        className="mt-0.5 h-4 w-4 shrink-0 accent-amber-500"
      />
      <span>
        Li e aceito os{' '}
        <button type="button" className="text-gold underline" onClick={() => open('termos')}>
          Termos de Uso
        </button>
        , a{' '}
        <button type="button" className="text-gold underline" onClick={() => open('isencao')}>
          Isenção de Responsabilidade Esportiva
        </button>{' '}
        e a{' '}
        <button type="button" className="text-gold underline" onClick={() => open('privacidade')}>
          Política de Privacidade (LGPD)
        </button>
        .
      </span>
    </label>
  )
}

function Tabs({ view }: { view: AuthView }) {
  const setView = useAuthStore((s) => s.setView)
  const tab = (id: AuthView, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={view === id}
      onClick={() => setView(id)}
      className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${view === id ? 'bg-gold/15 text-gold' : 'text-muted hover:text-white'}`}
    >
      {label}
    </button>
  )
  return (
    <div role="tablist" aria-label="Acesso à conta" className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-black/30 p-1">
      {tab('login', 'Entrar com E-mail')}
      {tab('signup', 'Criar Conta')}
    </div>
  )
}

function useSubmit() {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<AuthResult | null>(null)
  const run = async (fn: () => Promise<AuthResult>) => {
    setBusy(true)
    setResult(null)
    try {
      setResult(await fn())
    } finally {
      setBusy(false)
    }
  }
  return { busy, result, run, setResult }
}

function GuestPanel({ children }: { children: ReactNode }) {
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest)
  return (
    <>
      {children}
      <div className="mt-5 border-t border-white/5 pt-4 text-center">
        <button type="button" onClick={continueAsGuest} className="text-sm font-semibold text-zinc-300 underline-offset-4 hover:text-white hover:underline">
          Jogar como convidado
        </button>
        <p className="mt-1 text-[11px] text-muted">
          Saves ficam só neste navegador. Ao criar uma conta depois, eles sobem para a nuvem automaticamente.
        </p>
      </div>
    </>
  )
}

function SignInView({ view }: { view: 'login' | 'signup' }) {
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle)
  const signInWithEmail = useAuthStore((s) => s.signInWithEmail)
  const signUpWithEmail = useAuthStore((s) => s.signUpWithEmail)
  const setView = useAuthStore((s) => s.setView)
  const alreadyAccepted = useLegalStore((s) => s.acceptedVersion === TERMS_VERSION)
  const [accepted, setAccepted] = useState(alreadyAccepted)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const { busy, result, run } = useSubmit()
  const emailOk = isValidEmail(email)
  const signup = view === 'signup'
  const canSubmit = emailOk && (signup ? checkPassword(password).ok && accepted : password.length > 0)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    void run(() => (signup ? signUpWithEmail(email, password, username) : signInWithEmail(email, password)))
  }

  return (
    <GuestPanel>
      <button
        type="button"
        disabled={busy || !accepted}
        onClick={() => void run(signInWithGoogle)}
        className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white py-3 font-semibold text-zinc-900 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <GoogleIcon /> Continuar com Google
      </button>
      {!accepted ? <p className="mt-1.5 text-center text-[11px] text-muted">Marque o aceite dos termos abaixo para liberar o login.</p> : null}

      <Tabs view={view} />

      <form onSubmit={submit} noValidate>
        {signup ? (
          <label className="mt-4 block text-sm font-medium">
            Nome de usuário <span className="text-muted">(opcional)</span>
            <input className={input} value={username} maxLength={40} onChange={(e) => setUsername(e.target.value)} autoComplete="nickname" placeholder="Ex.: Cartola do Povo" />
          </label>
        ) : null}
        <label className="mt-4 block text-sm font-medium">
          E-mail
          <input
            className={`${input} ${email && !emailOk ? 'border-crisis' : ''}`}
            type="email"
            inputMode="email"
            value={email}
            maxLength={254}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="voce@exemplo.com"
          />
        </label>
        {email && !emailOk ? <p className="mt-1 text-[11px] text-crisis">Formato de e-mail inválido.</p> : null}
        <label className="mt-4 block text-sm font-medium">
          Senha
          <input
            className={input}
            type="password"
            value={password}
            maxLength={72}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={signup ? 'new-password' : 'current-password'}
          />
        </label>
        {signup ? <PasswordRules password={password} /> : null}
        {!signup ? (
          <button type="button" onClick={() => setView('forgot')} className="mt-2 text-xs text-gold hover:underline">
            Esqueci minha senha
          </button>
        ) : null}
        <TermsCheckbox checked={accepted} onChange={setAccepted} />
        <button type="submit" disabled={!canSubmit || busy} className={`${primary} mt-5`}>
          <Mail size={16} aria-hidden="true" /> {busy ? 'Aguarde…' : signup ? 'Criar conta' : 'Entrar'}
        </button>
        <Feedback result={result} />
      </form>
    </GuestPanel>
  )
}

function ForgotView() {
  const sendPasswordReset = useAuthStore((s) => s.sendPasswordReset)
  const setView = useAuthStore((s) => s.setView)
  const [email, setEmail] = useState('')
  const { busy, result, run } = useSubmit()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (isValidEmail(email)) void run(() => sendPasswordReset(email))
      }}
    >
      <p className="mt-2 text-sm text-muted">Digite o e-mail da conta. Enviaremos um link para criar uma nova senha.</p>
      <label className="mt-4 block text-sm font-medium">
        E-mail
        <input className={input} type="email" value={email} maxLength={254} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      <button type="submit" disabled={!isValidEmail(email) || busy} className={`${primary} mt-5`}>
        {busy ? 'Enviando…' : 'Enviar link de recuperação'}
      </button>
      <Feedback result={result} />
      <button type="button" onClick={() => setView('login')} className="mt-4 text-xs text-gold hover:underline">
        Voltar para o login
      </button>
    </form>
  )
}

function ResetView() {
  const updatePassword = useAuthStore((s) => s.updatePassword)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const { busy, result, run } = useSubmit()
  const ok = checkPassword(password).ok && password === confirm
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) void run(() => updatePassword(password))
      }}
    >
      <p className="mt-2 text-sm text-muted">Link confirmado. Escolha a nova senha.</p>
      <label className="mt-4 block text-sm font-medium">
        Nova senha
        <input className={input} type="password" value={password} maxLength={72} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
      </label>
      <PasswordRules password={password} />
      <label className="mt-4 block text-sm font-medium">
        Repita a nova senha
        <input className={input} type="password" value={confirm} maxLength={72} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
      </label>
      {confirm && password !== confirm ? <p className="mt-1 text-[11px] text-crisis">As senhas não coincidem.</p> : null}
      <button type="submit" disabled={!ok || busy} className={`${primary} mt-5`}>
        <KeyRound size={16} aria-hidden="true" /> {busy ? 'Salvando…' : 'Salvar nova senha'}
      </button>
      <Feedback result={result} />
    </form>
  )
}

function AccountView() {
  const user = useAuthStore((s) => s.user)
  const sync = useAuthStore((s) => s.sync)
  const syncError = useAuthStore((s) => s.syncError)
  const lastSyncAt = useAuthStore((s) => s.lastSyncAt)
  const activeSlot = useAuthStore((s) => s.activeSlot)
  const syncNow = useAuthStore((s) => s.syncNow)
  const signOut = useAuthStore((s) => s.signOut)
  const deleteAccount = useAuthStore((s) => s.deleteAccount)
  const setView = useAuthStore((s) => s.setView)
  const openLegal = useLegalStore((s) => s.open)
  const acceptedAt = useLegalStore((s) => s.acceptedAt)
  const [danger, setDanger] = useState(false)
  const [typed, setTyped] = useState('')
  const [wipeLocal, setWipeLocal] = useState(true)
  const { busy, result, run } = useSubmit()
  if (!user) return null

  return (
    <div>
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-black/30 p-3">
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="h-11 w-11 rounded-full border border-gold/40" />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-gold/10">
            <UserRound size={20} className="text-gold" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <div className="truncate font-semibold">{user.name ?? 'Cartola sem apelido'}</div>
          <div className="truncate text-xs text-muted">
            {user.email} · {user.provider === 'google' ? 'Google' : 'E-mail'}
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-black/30 p-3 text-xs text-muted">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-semibold text-zinc-200">
            <Cloud size={14} aria-hidden="true" /> Cloud save
          </span>
          <button
            type="button"
            disabled={sync === 'syncing'}
            onClick={() => void syncNow()}
            className="flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[11px] text-zinc-200 hover:bg-white/5 disabled:opacity-40"
          >
            <RefreshCw size={11} className={sync === 'syncing' ? 'animate-spin' : ''} aria-hidden="true" /> Sincronizar agora
          </button>
        </div>
        <p className="mt-1.5">
          {activeSlot ? `Salvamento automático no slot ${activeSlot} (a cada minuto e ao sair da aba).` : 'Salve ou carregue um slot para ligar o salvamento automático na nuvem.'}
        </p>
        {lastSyncAt ? <p>Última sincronização: {new Date(lastSyncAt).toLocaleTimeString('pt-BR')}</p> : null}
        {syncError ? <p className="mt-1 text-crisis">{syncError}</p> : null}
        {acceptedAt ? <p className="mt-1">Termos aceitos em {new Date(acceptedAt).toLocaleDateString('pt-BR')} (versão {TERMS_VERSION}).</p> : null}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setView('reset')} className="rounded-xl border border-line py-2.5 text-sm text-zinc-200 hover:bg-white/5">
          Trocar senha
        </button>
        <button type="button" onClick={() => void signOut()} className="flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-sm text-zinc-200 hover:bg-white/5">
          <LogOut size={14} aria-hidden="true" /> Sair
        </button>
      </div>

      <section className="mt-5 rounded-2xl border border-crisis/30 bg-crisis/5 p-3">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-crisis">
          <ShieldAlert size={15} aria-hidden="true" /> Zona de perigo (LGPD)
        </h3>
        <p className="mt-1 text-xs text-muted">
          Direito de eliminação (art. 18, VI, da LGPD): apaga sua conta, seu perfil e os 3 saves da nuvem de forma definitiva.{' '}
          <button type="button" onClick={() => openLegal('privacidade')} className="text-gold underline">
            Ver política
          </button>
        </p>
        {!danger ? (
          <button
            type="button"
            onClick={() => setDanger(true)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-crisis/60 py-2.5 text-sm font-semibold text-crisis hover:bg-crisis/10"
          >
            <Trash2 size={15} aria-hidden="true" /> Excluir Minha Conta e Todos os Dados
          </button>
        ) : (
          <div className="mt-3">
            <label className="block text-xs text-zinc-300">
              Digite <strong className="text-crisis">EXCLUIR</strong> para confirmar
              <input className={`${input} py-2 text-sm`} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
            </label>
            <label className="mt-2 flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={wipeLocal} onChange={(e) => setWipeLocal(e.target.checked)} className="h-4 w-4 accent-red-500" />
              Apagar também carreiras e slots deste navegador
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setDanger(false)} className="rounded-xl border border-line py-2.5 text-sm">
                Cancelar
              </button>
              <button
                type="button"
                disabled={typed.trim().toUpperCase() !== 'EXCLUIR' || busy}
                onClick={() =>
                  void run(async () => {
                    const r = await deleteAccount(wipeLocal)
                    if (r.ok) useToastStore.getState().push({ kind: 'success', title: 'Conta excluída', message: r.message })
                    return r
                  })
                }
                className="rounded-xl bg-crisis py-2.5 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-40"
              >
                {busy ? 'Excluindo…' : 'Excluir de vez'}
              </button>
            </div>
          </div>
        )}
        <Feedback result={result} />
      </section>
    </div>
  )
}

const TITLES: Record<AuthView, string> = {
  login: 'Sua conta',
  signup: 'Sua conta',
  forgot: 'Esqueci minha senha',
  reset: 'Nova senha',
  account: 'Minha conta',
}

export function AuthModal() {
  const open = useAuthStore((s) => s.modalOpen)
  const view = useAuthStore((s) => s.view)
  const status = useAuthStore((s) => s.status)
  const close = useAuthStore((s) => s.closeModal)

  return (
    <Modal open={open} title={TITLES[view]} onClose={close}>
      <div className="p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10">
          {isCloudConfigured ? <Cloud size={22} className="text-gold" aria-hidden="true" /> : <CloudOff size={22} className="text-muted" aria-hidden="true" />}
        </div>
        <h2 className="mt-3 pr-10 font-display text-4xl leading-none tracking-wide">{TITLES[view]}</h2>
        {!isCloudConfigured ? (
          <div className="mt-3 text-sm text-muted">
            <p>
              <strong className="text-zinc-200">Modo Offline.</strong> Esta instalação ainda não tem nuvem configurada, então login e cloud save estão desligados. Todo o
              progresso fica salvo neste navegador e pode ser exportado em JSON.
            </p>
          </div>
        ) : status === 'loading' ? (
          <p className="mt-3 text-sm text-muted">Conectando ao camarote…</p>
        ) : view === 'account' && status === 'signed-in' ? (
          <AccountView />
        ) : view === 'reset' ? (
          <ResetView />
        ) : view === 'forgot' ? (
          <ForgotView />
        ) : (
          <>
            <p className="mt-2 text-sm text-muted">Entre para guardar até 3 saves na nuvem e continuar em qualquer aparelho.</p>
            <SignInView view={view === 'signup' ? 'signup' : 'login'} />
          </>
        )}
      </div>
    </Modal>
  )
}
