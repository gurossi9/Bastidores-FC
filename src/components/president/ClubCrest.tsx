import type { ClubColors } from '../../types/president'
import { ClubBadge } from '../shared/ClubBadge'

/** Escudo do clube do usuário (contorno dourado). */
export function ClubCrest({ short, colors, size = 56 }: { short: string; colors: ClubColors; size?: number }) {
  return <ClubBadge short={short} colors={colors} size={size * 0.85} highlight />
}

/** Escudo de um rival: usa as cores do clube real quando houver; rivais antigos usam a cor única. */
export function RivalBadge({ short, color, colors, size = 28 }: { short: string; color: string; colors?: ClubColors; size?: number }) {
  return <ClubBadge short={short} colors={colors ?? { primary: color, secondary: '#09090b', pattern: 'solid' }} size={size * 0.85} />
}
