import { motion } from 'motion/react'
import { useState } from 'react'
import { characters } from '../ui/assets'
import { Badge, Button, Icon, Panel, StepProgress } from '../ui/components'
import { PageShell } from './PageShell'
import styles from './HowToPlayPage.module.css'

export interface HowToPlayPageProps {
  onBack: () => void
  onGoHome?: () => void
  onOpenDossier?: () => void
  onProceed?: () => void
  proceedLabel?: string
}

const STEP_LABELS = [
  '1. Order & Recipe',
  '2. Sort Evidence',
  '3. Rate the Goal',
  '4. Answer Customer',
  '5. Hints & Score',
] as const

const ease = [0.22, 1, 0.36, 1] as const

export function HowToPlayPage({
  onBack,
  onGoHome,
  onOpenDossier,
  onProceed,
  proceedLabel = 'Continue to Session',
}: HowToPlayPageProps) {
  const [step, setStep] = useState(0)
  const isFirst = step === 0
  const isLast = step === STEP_LABELS.length - 1

  return (
    <PageShell
      width="default"
      journeyStep="briefing"
      meta={<Badge tone="info">How to Play · Step {step + 1} of 5</Badge>}
      actions={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled
            aria-current="page"
            leadingIcon={<Icon name="help" size="sm" />}
          >
            How to Play
          </Button>
          {onOpenDossier && (
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={<Icon name="recipe" size="sm" />}
              onClick={onOpenDossier}
            >
              Company Dossier
            </Button>
          )}
          {onGoHome && (
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={<Icon name="home" size="sm" />}
              onClick={onGoHome}
            >
              Main Menu
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="back" size="sm" />}
            onClick={onBack}
          >
            Back
          </Button>
        </>
      }
      onGoHome={onGoHome ?? onBack}
    >
      <Panel tone="red" padding="md">
        <div className={styles.topCard}>
          <div className={styles.headerRow}>
            <h1 className={styles.title}>How Each Order Works</h1>
            <StepProgress current={step + 1} total={STEP_LABELS.length} label="Tutorial step" />
          </div>

          <ol className={styles.stepTabs} aria-label="Walkthrough steps">
            {STEP_LABELS.map((label, idx) => (
              <li key={label}>
                <button
                  type="button"
                  className={styles.stepTab}
                  data-active={idx === step ? 'true' : undefined}
                  data-done={idx < step ? 'true' : undefined}
                  aria-current={idx === step ? 'step' : undefined}
                  onClick={() => setStep(idx)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </Panel>

      <Panel
        eyebrow={`Step 0${step + 1} / 05`}
        tone={step === 1 ? 'green' : step === 2 ? 'plum' : step === 4 ? 'mustard' : 'neutral'}
        padding="lg"
      >
        <motion.div
          key={step}
          className={styles.stage}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22, ease }}
        >
            {step === 0 && (
              <>
                <div className={styles.stageCopy}>
                  <h2 className={styles.stepHeading}>Read the Order &amp; Open the Recipe</h2>
                  <p className={styles.stepLead}>
                    Every order focuses on one TMMi Level 2 goal with 3–4 real-world style company
                    records to inspect.
                  </p>
                  <div className={styles.miniCards}>
                    <div className={styles.miniCard}>
                      <Icon name="order" size="md" />
                      <div>
                        <p className={styles.miniTitle}>Order Ticket</p>
                        <p className={styles.miniText}>Shows the unit (K1–K3) and target goal.</p>
                      </div>
                    </div>
                    <div className={styles.miniCard}>
                      <Icon name="recipe" size="md" />
                      <div>
                        <p className={styles.miniTitle}>Recipe Card</p>
                        <p className={styles.miniText}>Open anytime for key TMMi concepts.</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={styles.characterBox}>
                  <img src={characters.chef_curious} alt="Chef checking the recipe" className={styles.characterImg} />
                  <p className={styles.bubble}>“Always peek at the Recipe Card before sorting!”</p>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className={styles.stageCopy}>
                  <h2 className={styles.stepHeading}>Sort Every Evidence Card</h2>
                  <p className={styles.stepLead}>
                    Place each record into one of three kitchen stations:
                  </p>
                  <div className={styles.zones}>
                    <article className={`${styles.zoneCard} ${styles.zoneBurger}`}>
                      <div className={styles.zoneHead}>
                        <Icon name="burger" size="sm" />
                        <div>
                          <p className={styles.zoneTitle}>Add to Burger</p>
                          <p className={styles.zoneSub}>Supporting</p>
                        </div>
                      </div>
                      <p className={styles.zoneDesc}>Directly proves the goal is practiced.</p>
                    </article>

                    <article className={`${styles.zoneCard} ${styles.zoneGrill}`}>
                      <div className={styles.zoneHead}>
                        <Icon name="grill" size="sm" />
                        <div>
                          <p className={styles.zoneTitle}>Back to Grill</p>
                          <p className={styles.zoneSub}>Insufficient</p>
                        </div>
                      </div>
                      <p className={styles.zoneDesc}>Related, but incomplete—pick what’s missing.</p>
                    </article>

                    <article className={`${styles.zoneCard} ${styles.zoneTrash}`}>
                      <div className={styles.zoneHead}>
                        <Icon name="trash" size="sm" />
                        <div>
                          <p className={styles.zoneTitle}>Discard</p>
                          <p className={styles.zoneSub}>Irrelevant</p>
                        </div>
                      </div>
                      <p className={styles.zoneDesc}>No meaningful evidence for this goal.</p>
                    </article>
                  </div>
                  <div className={styles.controlsStrip}>
                    <strong>Controls:</strong> Drag &amp; drop, tap card → tap station, or use keys{' '}
                    <kbd className={styles.kbd}>1</kbd> <kbd className={styles.kbd}>2</kbd>{' '}
                    <kbd className={styles.kbd}>3</kbd> (<kbd className={styles.kbd}>Esc</kbd> to
                    clear).
                  </div>
                </div>
                <div className={styles.characterBox}>
                  <img src={characters.chef_happy} alt="Chef sorting ingredients" className={styles.characterImg} />
                  <p className={styles.bubble}>“Changed your mind? Click a chip’s return button to undo.”</p>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className={styles.stageCopy}>
                  <h2 className={styles.stepHeading}>Rate Goal Achievement</h2>
                  <p className={styles.stepLead}>
                    Look at the balance of supporting vs. missing evidence, then choose one rating:
                  </p>
                  <ul className={styles.scale}>
                    <li className={styles.scaleItem}>
                      <span className={styles.scaleName}>Not Achieved</span>
                      <span className={styles.scaleHint}>Little or no valid supporting evidence.</span>
                    </li>
                    <li className={styles.scaleItem}>
                      <span className={styles.scaleName}>Partially Achieved</span>
                      <span className={styles.scaleHint}>Some evidence, with notable gaps.</span>
                    </li>
                    <li className={styles.scaleItem}>
                      <span className={styles.scaleName}>Largely Achieved</span>
                      <span className={styles.scaleHint}>Strong evidence, only minor weaknesses.</span>
                    </li>
                    <li className={styles.scaleItem}>
                      <span className={styles.scaleName}>Fully Achieved</span>
                      <span className={styles.scaleHint}>Complete, consistent supporting evidence.</span>
                    </li>
                  </ul>
                </div>
                <div className={styles.characterBox}>
                  <img src={characters.chef_thoughtful} alt="Chef evaluating goal rating" className={styles.characterImg} />
                  <p className={styles.bubble}>“Judge from the records in front of you, not assumptions.”</p>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className={styles.stageCopy}>
                  <h2 className={styles.stepHeading}>Answer the Customer’s Objection</h2>
                  <p className={styles.stepLead}>
                    The company representative challenges your verdict with a common testing
                    misconception. Defend your decision in two clicks:
                  </p>
                  <div className={styles.miniCards}>
                    <div className={styles.miniCard}>
                      <Icon name="evidence" size="md" />
                      <div>
                        <p className={styles.miniTitle}>1. Pick the Best Record</p>
                        <p className={styles.miniText}>Point to the concrete evidence card.</p>
                      </div>
                    </div>
                    <div className={styles.miniCard}>
                      <Icon name="dialogue" size="md" />
                      <div>
                        <p className={styles.miniTitle}>2. Pick Your Reasoning</p>
                        <p className={styles.miniText}>Explain why it counters the claim.</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={styles.characterBox}>
                  <img src={characters.customer_skeptical} alt="Skeptical company representative" className={styles.characterImg} />
                  <p className={styles.bubble}>“Are you sure? We already ran tests before release!”</p>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div className={styles.stageCopy}>
                  <h2 className={styles.stepHeading}>Chef’s Choice Hints &amp; Scoring</h2>
                  <p className={styles.stepLead}>
                    Stuck on a tricky record? Use <strong>Chef’s Choice</strong> (3 hints per
                    session) for a guiding question without spoiling the answer. After each order,
                    inspect expert feedback with TMMi v2.0 references.
                  </p>
                  <div className={styles.scoreChips}>
                    <div className={styles.scoreChip}>
                      <span className={styles.scoreNum}>20 pts</span>
                      <span className={styles.scoreLabel}>Evidence cards</span>
                    </div>
                    <div className={styles.scoreChip}>
                      <span className={styles.scoreNum}>6 pts</span>
                      <span className={styles.scoreLabel}>Goal ratings</span>
                    </div>
                    <div className={styles.scoreChip}>
                      <span className={styles.scoreNum}>6 pts</span>
                      <span className={styles.scoreLabel}>Customer defenses</span>
                    </div>
                  </div>
                </div>
                <div className={styles.characterBox}>
                  <img src={characters.chef_excited} alt="Chef ready to start" className={styles.characterImg} />
                  <p className={styles.bubble}>“32 game points total—plus Pre &amp; Post tests to track your growth!”</p>
                </div>
              </>
            )}
        </motion.div>

        <footer className={styles.footer}>
          <Button
            variant="secondary"
            disabled={isFirst}
            leadingIcon={<Icon name="back" size="sm" />}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Previous Step
          </Button>

          <div className={styles.footerRight}>
            {onOpenDossier && (
              <Button
                variant="ghost"
                leadingIcon={<Icon name="recipe" size="sm" />}
                onClick={onOpenDossier}
              >
                Read Company Dossier
              </Button>
            )}
            {!isLast ? (
              <Button
                trailingIcon={<Icon name="next" size="sm" />}
                onClick={() => setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1))}
              >
                Next Step
              </Button>
            ) : onProceed ? (
              <Button leadingIcon={<Icon name="play" size="sm" />} onClick={onProceed}>
                {proceedLabel}
              </Button>
            ) : (
              <Button leadingIcon={<Icon name="home" size="sm" />} onClick={onBack}>
                Back to Menu
              </Button>
            )}
          </div>
        </footer>
      </Panel>
    </PageShell>
  )
}
