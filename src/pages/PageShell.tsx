import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { backgrounds, branding } from '../ui/assets'
import { SoundToggleButton } from '../ui/components'
import { JourneyBar, type JourneyStepId } from './JourneyBar'
import styles from './PageShell.module.css'

export interface PageShellProps {
  /** Optional width preset for the centered content column. */
  width?: 'narrow' | 'default' | 'wide'
  /** Optional top bar; omit on splash/hero screens that render their own header. */
  showTopBar?: boolean
  /** Always-visible top journey indicator step. */
  journeyStep?: JourneyStepId
  /** Optional badge or breadcrumb shown next to the logo in the top bar. */
  meta?: ReactNode
  /** Optional right-side actions in the top bar. */
  actions?: ReactNode
  /** When provided, clicking the logo in the top bar navigates home. */
  onGoHome?: () => void
  children: ReactNode
}

const ease = [0.22, 1, 0.36, 1] as const

/** Shared responsive frame for all non-game screens, matching GameScreen's backdrop and tokens. */
export function PageShell({
  width = 'default',
  showTopBar = true,
  journeyStep,
  meta,
  actions,
  onGoHome,
  children,
}: PageShellProps) {
  return (
    <div
      className={styles.screen}
      style={{ ['--bg-image' as string]: `url(${backgrounds.restaurant})` }}
    >
      <div className={`${styles.inner} ${styles[width]}`}>
        {journeyStep && <JourneyBar activeStep={journeyStep} />}
        {showTopBar && (
          <header className={styles.topbar}>
            <div className={styles.brandGroup}>
              {onGoHome ? (
                <button
                  type="button"
                  className={styles.brandButton}
                  onClick={onGoHome}
                  aria-label="Return to main menu"
                >
                  <img src={branding.logo} alt="Test Kitchen" className={styles.logo} />
                </button>
              ) : (
                <img src={branding.logo} alt="Test Kitchen" className={styles.logo} />
              )}
              {meta && <div className={styles.topbarMeta}>{meta}</div>}
            </div>
            <div className={styles.actions}>
              {actions}
              <SoundToggleButton />
            </div>
          </header>
        )}

        <motion.main
          className={styles.main}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease }}
        >
          {children}
        </motion.main>
      </div>
    </div>
  )
}
