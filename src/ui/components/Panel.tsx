import type { HTMLAttributes, ReactNode } from 'react'
import styles from './Panel.module.css'

export type PanelTone = 'neutral' | 'red' | 'plum' | 'green' | 'mustard'

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Small caps label above the title, e.g. "Order ticket". */
  eyebrow?: ReactNode
  title?: ReactNode
  /** Accent color of the eyebrow and the top hairline. */
  tone?: PanelTone
  /** Element shown on the right of the header (e.g. a counter). */
  aside?: ReactNode
  padding?: 'md' | 'lg'
  as?: 'section' | 'article' | 'aside' | 'div'
}

/** Card container used for every panel on the game screen. */
export function Panel({
  eyebrow,
  title,
  tone = 'neutral',
  aside,
  padding = 'md',
  as: Tag = 'section',
  className,
  children,
  ...rest
}: PanelProps) {
  const hasHeader = eyebrow || title || aside
  return (
    <Tag
      className={[styles.panel, styles[tone], styles[`pad-${padding}`], className].filter(Boolean).join(' ')}
      {...rest}
    >
      {hasHeader && (
        <header className={styles.header}>
          <div className={styles.heading}>
            {eyebrow && <p className={styles.eyebrow} data-part="eyebrow">{eyebrow}</p>}
            {title && <h2 className={styles.title}>{title}</h2>}
          </div>
          {aside && <div className={styles.aside}>{aside}</div>}
        </header>
      )}
      {children}
    </Tag>
  )
}
