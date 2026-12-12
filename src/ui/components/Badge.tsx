import type { ReactNode } from 'react'
import styles from './Badge.module.css'

export type BadgeTone =
  | 'neutral' | 'k1' | 'k2' | 'k3' | 'success' | 'warning' | 'danger' | 'info' | 'accent'

export interface BadgeProps {
  tone?: BadgeTone
  icon?: ReactNode
  children: ReactNode
  className?: string
}

export function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span className={[styles.badge, styles[tone], className].filter(Boolean).join(' ')}>
      {icon}
      {children}
    </span>
  )
}
