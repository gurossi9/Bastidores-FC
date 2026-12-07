const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export const formatMoney = (value: number): string => brl.format(Math.round(value))

export const formatCompactMoney = (value: number): string =>
  Math.abs(value) >= 100000 ? `R$ ${compact.format(value)}` : formatMoney(value)

export const formatPercent = (value: number): string => `${Math.round(value)}%`

export const formatNumber = (value: number): string => compact.format(value)

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))

export const formatDuration = (totalSeconds: number): string => {
  const s = Math.max(0, Math.ceil(totalSeconds))
  const m = Math.floor(s / 60)
  const rest = s % 60
  return m > 0 ? `${m}:${rest.toString().padStart(2, '0')}` : `${rest}s`
}

export const formatSigned = (value: number, formatter: (v: number) => string = (v) => `${Math.round(v)}`): string =>
  `${value >= 0 ? '+' : '−'}${formatter(Math.abs(value))}`

export const timeAgo = (at: number, now: number): string => {
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 60) return 'agora'
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} h` : `${Math.floor(h / 24)} d`
}
