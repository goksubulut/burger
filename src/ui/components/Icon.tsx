import { icons, type IconName } from '../assets'
import styles from './Icon.module.css'

export interface IconProps {
  name: IconName
  size?: 'sm' | 'md' | 'lg' | number
  /** Leave empty for decorative icons next to visible text. */
  label?: string
  className?: string
}

export function Icon({ name, size = 'md', label, className }: IconProps) {
  const px = typeof size === 'number' ? `${size}px` : `var(--tk-icon-${size})`
  return (
    <img
      src={icons[name]}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      className={[styles.icon, className].filter(Boolean).join(' ')}
      style={{ width: px, height: px }}
      draggable={false}
      decoding="async"
    />
  )
}
