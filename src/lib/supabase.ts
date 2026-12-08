import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Cliente Supabase opcional. Sem `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` o jogo roda 100%
 * offline (LocalStorage), sem erro: `supabase` fica `null` e a interface mostra "Modo Offline".
 *
 * A chave anon é pública por natureza (vai para o navegador); quem protege os dados é o RLS
 * definido em `supabase/schema.sql`. Nunca coloque a chave `service_role` em variável `VITE_`.
 */
const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

const validUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'
  } catch {
    return false
  }
}

export const isCloudConfigured = validUrl(url) && anonKey.length > 20

export const supabase: SupabaseClient | null = isCloudConfigured
  ? createClient(url, anonKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'bastidores-fc:auth',
      },
    })
  : null

/**
 * Endereço base para os links de retorno do login (Google, confirmação de e-mail, troca de senha).
 * Usa `VITE_SITE_URL` se definida; senão a origem atual, então funciona igual em `localhost`,
 * em prévias e no domínio próprio, sem URL chumbada no código.
 */
export const siteUrl = (): string => {
  const configured = (import.meta.env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '')
  if (configured && validUrl(configured)) return configured
  return window.location.origin
}

/** URL de retorno padrão das chamadas de autenticação. */
export const authRedirectUrl = (): string => `${siteUrl()}/`
