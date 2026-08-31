import { Icon, type IconName } from './Icon'

export function CategoryIcon({
  icon,
  cor,
  small,
}: {
  icon: string
  cor: string
  small?: boolean
}) {
  return (
    <span className={`cat-icon${small ? ' cat-icon--sm' : ''}`} style={{ background: cor }}>
      <Icon name={icon as IconName} size={small ? 17 : 19} stroke={1.9} />
    </span>
  )
}
