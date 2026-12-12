import type { ReactNode } from 'react'
import { Panel } from '../components'
import type { HintState } from '../../types/game'
import { ChefsChoice } from './hint/ChefsChoice'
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
  onShowHint?: () => void
  checklist: ChecklistItem[]
  /** Main action for the current phase (e.g. Confirm Classification). */
  action?: ReactNode
  /** Optional short coaching line shown under the current step (first order only). */
  tip?: { text: string; onDismiss?: () => void }
}

/** Right-bottom column: Chef's Choice, order checklist and the main action. */
export function ServicePanel({ hints, hintsAvailable, onRequestHint, onShowHint, checklist, action, tip }: ServicePanelProps) {
  return (
    <Panel as="aside" aria-label="Service" className={styles.panel}>
      <ChefsChoice hints={hints} enabled={hintsAvailable} onAsk={onRequestHint} onShowLast={onShowHint} />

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
              {item.current && tip && (
                <p className={styles.tip} role="note" aria-label="Chef’s tip">
                  <span className={styles.tipLabel}>Chef’s tip</span> {tip.text}
                  {tip.onDismiss && (
                    <button type="button" className={styles.tipDismiss} aria-label="Dismiss tip" onClick={tip.onDismiss}>
                      ×
                    </button>
                  )}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>

      {action && <div className={styles.action}>{action}</div>}
    </Panel>
  )
}
