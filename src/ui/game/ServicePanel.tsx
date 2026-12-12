import type { ReactNode } from 'react'
import { Button, Icon, Panel } from '../components'
import type { HintState } from '../../types/game'
import styles from './ServicePanel.module.css'

export interface ChecklistItem {
  label: string
  done: boolean
  current?: boolean
}

export interface ServicePanelProps {
  hints: HintState
  hintsAvailable: boolean
  onRequestHint: () => void
  checklist: ChecklistItem[]
  /** Main action for the current phase (e.g. Confirm Classification). */
  action?: ReactNode
}

/** Right-bottom column: Chef's Choice, order checklist and the main action. */
export function ServicePanel({ hints, hintsAvailable, onRequestHint, checklist, action }: ServicePanelProps) {
  return (
    <Panel as="aside" aria-label="Service" className={styles.panel}>
      <div className={styles.chef}>
        <Icon name="chef_hat" size={36} />
        <div className={styles.chefCopy}>
          <p className={styles.chefTitle}>Chef’s Choice</p>
          <p className={styles.chefMeta}>
            {hints.remaining} of {hints.total} hints left
          </p>
        </div>
        <Button variant="hint" size="sm" onClick={onRequestHint} disabled={!hintsAvailable}>
          Ask
        </Button>
      </div>
      {hints.current && (
        <p className={styles.hint} role="status">
          {hints.current}
        </p>
      )}

      <div>
        <p className={styles.caps}>Order checklist</p>
        <ol className={styles.checklist}>
          {checklist.map((item) => (
            <li
              key={item.label}
              className={item.done ? styles.done : item.current ? styles.current : undefined}
              aria-current={item.current ? 'step' : undefined}
            >
              <span className={styles.mark} aria-hidden="true" />
              <span>
                {item.label}
                {item.done && <span className="tk-visually-hidden"> (done)</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {action && <div className={styles.action}>{action}</div>}
    </Panel>
  )
}
