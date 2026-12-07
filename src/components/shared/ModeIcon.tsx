import { Briefcase, Crown, Flag, Shirt, type LucideProps } from 'lucide-react'
import type { GameModeDefinition } from '../../types/game'

const ICONS = {
  briefcase: Briefcase,
  crown: Crown,
  shirt: Shirt,
  flag: Flag,
} as const

interface ModeIconProps extends LucideProps {
  icon: GameModeDefinition['icon']
}

export function ModeIcon({ icon, ...props }: ModeIconProps) {
  const Icon = ICONS[icon]
  return <Icon aria-hidden="true" {...props} />
}
