import type { AccentColor } from '../../types/game'

export interface AccentClasses {
  text: string
  bg: string
  softBg: string
  border: string
  ring: string
  bar: string
  button: string
}

export const ACCENTS: Record<AccentColor, AccentClasses> = {
  money: {
    text: 'text-money',
    bg: 'bg-money',
    softBg: 'bg-money/10',
    border: 'border-money/40',
    ring: 'focus-visible:ring-money',
    bar: 'bg-money',
    button: 'bg-money text-black hover:bg-emerald-400',
  },
  gold: {
    text: 'text-gold',
    bg: 'bg-gold',
    softBg: 'bg-gold/10',
    border: 'border-gold/40',
    ring: 'focus-visible:ring-gold',
    bar: 'bg-gold',
    button: 'bg-gold text-black hover:bg-amber-400',
  },
  vip: {
    text: 'text-vip',
    bg: 'bg-vip',
    softBg: 'bg-vip/10',
    border: 'border-vip/40',
    ring: 'focus-visible:ring-vip',
    bar: 'bg-vip',
    button: 'bg-vip text-white hover:bg-blue-400',
  },
  crisis: {
    text: 'text-crisis',
    bg: 'bg-crisis',
    softBg: 'bg-crisis/10',
    border: 'border-crisis/40',
    ring: 'focus-visible:ring-crisis',
    bar: 'bg-crisis',
    button: 'bg-crisis text-white hover:bg-red-400',
  },
}
