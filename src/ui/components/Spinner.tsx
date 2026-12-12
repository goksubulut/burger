import styles from './Spinner.module.css'

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  /** Announced to screen readers. Omit when a parent already announces loading. */
  label?: string
}

export function Spinner({ size = 'md', label }: SpinnerProps) {
  return (
    <span className={`${styles.spinner} ${styles[size]}`} role={label ? 'status' : undefined}>
      <span className={styles.ring} aria-hidden="true" />
      {label && <span className="tk-visually-hidden">{label}</span>}
    </span>
  )
}
