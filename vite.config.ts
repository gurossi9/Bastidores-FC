import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Origem do Supabase (se for domínio próprio em vez de *.supabase.co, entra explicitamente no CSP). */
const supabaseOrigins = (url: string | undefined): string[] => {
  if (!url) return []
  try {
    const { host, protocol } = new URL(url)
    if (host.endsWith('.supabase.co')) return []
    return [`${protocol}//${host}`, `wss://${host}`]
  } catch {
    return []
  }
}

/**
 * Content-Security-Policy do jogo. A mesma política está em deploy/security-headers.conf para ser
 * aplicada como cabeçalho HTTP (o cabeçalho também cobre frame-ancestors, que a meta tag não aceita).
 */
export const buildCsp = (supabaseUrl?: string): string =>
  [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://*.googleusercontent.com",
    ['connect-src', "'self'", 'https://*.supabase.co', 'wss://*.supabase.co', ...supabaseOrigins(supabaseUrl)].join(' '),
    "media-src 'self' blob: data:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ')

/**
 * Meta tags de segurança só no build de produção: no `vite dev` o HMR injeta scripts inline,
 * que um CSP estrito bloquearia.
 */
const securityMeta = (supabaseUrl?: string): Plugin => ({
  name: 'bastidores-security-meta',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html.replace(
        '<meta charset="UTF-8" />',
        [
          '<meta charset="UTF-8" />',
          `<meta http-equiv="Content-Security-Policy" content="${buildCsp(supabaseUrl)}" />`,
          '<meta name="referrer" content="strict-origin-when-cross-origin" />',
        ].join('\n    '),
      ),
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), securityMeta(env.VITE_SUPABASE_URL)],
    build: {
      // Sem source maps públicos: dificulta a engenharia reversa trivial das fórmulas de balanceamento.
      sourcemap: false,
    },
  }
})
