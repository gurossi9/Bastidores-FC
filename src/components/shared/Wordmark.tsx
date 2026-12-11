/**
 * Marca "BASTIDORES FC": letras em spans (`.wm-char`) para a entrada animada do Hub
 * e o "FC" num selo esmeralda. O texto completo fica no aria-label.
 */
export function Wordmark({ className = '', size = 'xl' }: { className?: string; size?: 'md' | 'xl' }) {
  const word = 'BASTIDORES'
  const big = size === 'xl'
  return (
    <span
      role="img"
      aria-label="Bastidores FC"
      className={`inline-flex items-center gap-[0.12em] font-display leading-[0.82] font-extrabold tracking-[-0.01em] ${
        big ? 'text-[clamp(3.4rem,13vw,8.5rem)]' : 'text-5xl'
      } ${className}`}
    >
      <span aria-hidden="true" className="wm-word inline-flex overflow-hidden pb-[0.04em]">
        {word.split('').map((ch, i) => (
          <span key={i} className="wm-char inline-block bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-transparent">
            {ch}
          </span>
        ))}
      </span>
      <span
        aria-hidden="true"
        className="wm-badge relative inline-flex -skew-x-6 items-center rounded-[0.14em] bg-gradient-to-br from-emerald-300 via-money to-emerald-700 px-[0.14em] text-[0.82em] text-black shadow-[0_0_40px_-6px_rgb(16_185_129/0.7)]"
      >
        <span className="inline-block skew-x-6">FC</span>
      </span>
    </span>
  )
}
