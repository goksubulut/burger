import type { ButtonHTMLAttributes } from 'react'
import type { IconName } from '../assets'
import { Icon } from './Icon'
import styles from './IconButton.module.css'

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  icon: IconName
  /** Required: icon-only buttons need an accessible name. */
  label: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'plain' | 'soft'
}

export function IconButton({
  icon,
  label,
  size = 'md',
  variant = 'soft',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[styles.iconButton, styles[size], styles[variant], className].filter(Boolean).join(' ')}
      {...rest}
    >
      <Icon name={icon} size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md'} />
    </button>
  )
}
