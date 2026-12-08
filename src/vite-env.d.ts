/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL do projeto Supabase (ex.: https://xxxx.supabase.co). Opcional: sem ela o jogo fica offline. */
  readonly VITE_SUPABASE_URL?: string
  /** Chave pública "anon" do Supabase. Opcional. */
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** Endereço público do site (ex.: https://bastidoresfc.com.br). Opcional: padrão é a origem atual. */
  readonly VITE_SITE_URL?: string
  /** E-mail do canal de contato, privacidade e remoção de conteúdo. */
  readonly VITE_CONTACT_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
