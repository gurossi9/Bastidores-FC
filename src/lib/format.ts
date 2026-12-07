const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export const formatMoney = (value: number): string => brl.format(Math.round(value))

export const formatCompactMoney = (value: number): string =>
  Math.abs(value) >= 100000 ? `R$ ${compact.format(value)}` : formatMoney(value)

export const formatPercent = (value: number): string => `${Math.round(value)}%`

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))
