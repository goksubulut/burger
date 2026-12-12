import type { HTMLAttributes, ReactNode } from 'react'
import type { IconName } from '../assets'
import { Icon } from '../components'
import styles from './CardFrame.module.css'

export type CardKind = 'order' | 'evidence' | 'recipe' | 'feedback' | 'chef'

const defaults: Record<CardKind, { icon: IconName; label: string }> = {
  order: { icon: 'burger', label: 'Order' },
  evidence: { icon: 'evidence', label: 'Evidence' },
  recipe: { icon: 'recipe', label: 'Recipe' },
  feedback: { icon: 'feedback', label: 'Expert Feedback' },
  chef: { icon: 'chef_hat', label: 'Chef’s Choice' },
}

export interface CardFrameProps extends HTMLAttributes<HTMLElement> {
  kind: CardKind
  /** Overrides the default type label shown in the header. */
  label?: string
  /** Small text on the right of the header, e.g. the card id. */
  meta?: ReactNode
  /** Hide the clipboard clip (e.g. for very compact cards). */
  clip?: boolean
  as?: 'article' | 'div' | 'section'
  children: ReactNode
}

/**
 * Shared clipboard frame for every card type, recreated in CSS from the approved templates.
 * The frame color is the card *type*, never the correct answer.
 */
export function CardFrame({
  kind,
  label,
  meta,
  clip = true,
  as: Tag = 'article',
  className,
  children,
  ...rest
}: CardFrameProps) {
  const d = defaults[kind]
  return (
    <Tag className={[styles.frame, styles[kind], clip && styles.withClip, className].filter(Boolean).join(' ')} {...rest}>
      {clip && <span className={styles.clip} aria-hidden="true" />}
      <header className={styles.header}>
        <Icon name={d.icon} size={22} />
        <span className={styles.label}>{label ?? d.label}</span>
        {meta && <span className={styles.meta}>{meta}</span>}
      </header>
      <div className={styles.body}>{children}</div>
    </Tag>
  )
}
