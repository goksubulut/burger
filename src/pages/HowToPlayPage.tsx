import { characters } from '../ui/assets'
import { Badge, Button, Icon, Panel } from '../ui/components'
import { PageShell } from './PageShell'
import styles from './HowToPlayPage.module.css'

export interface HowToPlayPageProps {
  onBack: () => void
  onOpenDossier?: () => void
  onProceed?: () => void
  proceedLabel?: string
}

const ORDER_STEPS = [
  {
    num: '01',
    title: 'Open Order & Recipe',
    body: 'Read the target TMMi Level 2 goal and open the Recipe Card anytime for a short reminder of key concepts.',
  },
  {
    num: '02',
    title: 'Sort Every Evidence Card',
    body: 'Place each company record into Add to Burger, Back to Grill (and pick what is missing), or Discard.',
  },
  {
    num: '03',
    title: 'Rate Goal Achievement',
    body: 'Based on the evidence you sorted, judge whether the goal is Not, Partially, Largely, or Fully Achieved.',
  },
  {
    num: '04',
    title: 'Answer the Customer',
    body: 'The company representative raises a common misconception. Pick the strongest record and reasoning to defend your call.',
  },
  {
    num: '05',
    title: 'Review Expert Feedback',
    body: 'Inspect expert rationale and TMMi v2.0 references for every card, rating, and objection before moving to the next order.',
  },
]

export function HowToPlayPage({
  onBack,
  onOpenDossier,
  onProceed,
  proceedLabel = 'Continue to Session',
}: HowToPlayPageProps) {
  return (
    <PageShell
      width="default"
      meta={<Badge tone="info">How to Play</Badge>}
      actions={
        <Button
          variant="ghost"
          size="sm"
          leadingIcon={<Icon name="back" size="sm" />}
          onClick={onBack}
        >
          Back
        </Button>
      }
      onGoHome={onBack}
    >
      <Panel tone="red" padding="lg">
        <div className={styles.intro}>
          <div className={styles.introCopy}>
            <h1 className={styles.title}>How Each Order Works</h1>
            <p className={styles.lead}>
              You will complete 6 orders covering TMMi Level 2 (20 evidence cards total), bracketed
              by an 8-question pre-test and post-test. There is no forced countdown timer—focus on
              evidence-based reasoning.
            </p>
          </div>
          <img src={characters.chef_thoughtful} alt="" className={styles.chef} />
        </div>
      </Panel>

      <Panel eyebrow="5-step loop" title="Order Workflow" tone="plum">
        <ol className={styles.steps}>
          {ORDER_STEPS.map((step) => (
            <li key={step.num} className={styles.step}>
              <span className={styles.stepNum}>{step.num}</span>
              <p className={styles.stepTitle}>{step.title}</p>
              <p className={styles.stepBody}>{step.body}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel eyebrow="Evidence sorting" title="Three Classification Zones" tone="green">
        <div className={styles.zones}>
          <article className={`${styles.zoneCard} ${styles.zoneBurger}`}>
            <div className={styles.zoneHead}>
              <Icon name="burger" size="md" />
              <div>
                <p className={styles.zoneTitle}>Add to Burger</p>
                <p className={styles.zoneSub}>Supporting</p>
              </div>
            </div>
            <p className={styles.zoneDesc}>
              Directly relevant to the target goal and genuinely demonstrates the practice is in
              place.
            </p>
          </article>

          <article className={`${styles.zoneCard} ${styles.zoneGrill}`}>
            <div className={styles.zoneHead}>
              <Icon name="grill" size="md" />
              <div>
                <p className={styles.zoneTitle}>Back to Grill</p>
                <p className={styles.zoneSub}>Insufficient</p>
              </div>
            </div>
            <p className={styles.zoneDesc}>
              Related to the goal, but incomplete on its own. You will also choose what key
              information is missing.
            </p>
          </article>

          <article className={`${styles.zoneCard} ${styles.zoneTrash}`}>
            <div className={styles.zoneHead}>
              <Icon name="trash" size="md" />
              <div>
                <p className={styles.zoneTitle}>Discard</p>
                <p className={styles.zoneSub}>Irrelevant</p>
              </div>
            </div>
            <p className={styles.zoneDesc}>
              Does not provide meaningful evidence for this specific TMMi goal.
            </p>
          </article>
        </div>
      </Panel>

      <div className={styles.twoCol}>
        <Panel eyebrow="Special card & scoring" title="Chef’s Choice & Points" tone="mustard">
          <ul className={styles.list}>
            <li>
              <strong>Chef’s Choice (3 hints total):</strong> Gives a guiding question or points to
              the relevant recipe concept—never reveals the answer directly.
            </li>
            <li>
              <strong>Game score (32 points):</strong> 20 evidence cards (grill cards also require
              the right missing-info pick) + 6 goal ratings + 6 customer defenses.
            </li>
            <li>
              <strong>Pre-test &amp; Post-test:</strong> Scored separately (8 questions each) so you
              can see your learning gain on the final Results screen.
            </li>
          </ul>
        </Panel>

        <Panel eyebrow="Controls" title="Drag, Click, or Keyboard" tone="neutral">
          <ul className={styles.list}>
            <li>
              <strong>Drag &amp; drop:</strong> Drag any card from the tray directly onto Burger,
              Grill, or Discard.
            </li>
            <li>
              <strong>Click / tap:</strong> Select a card in the tray, then click the target zone.
              Click a placed chip’s return button to undo.
            </li>
            <li>
              <strong>Keyboard shortcuts:</strong> While a card is selected, press{' '}
              <kbd className={styles.kbd}>1</kbd> (Burger), <kbd className={styles.kbd}>2</kbd>{' '}
              (Grill), <kbd className={styles.kbd}>3</kbd> (Discard), or{' '}
              <kbd className={styles.kbd}>Esc</kbd> to deselect.
            </li>
          </ul>
        </Panel>
      </div>

      <footer className={styles.footer}>
        <Button
          variant="secondary"
          leadingIcon={<Icon name="back" size="sm" />}
          onClick={onBack}
        >
          Back to Menu
        </Button>
        <div className={styles.footerRight}>
          {onOpenDossier && (
            <Button
              variant="secondary"
              leadingIcon={<Icon name="recipe" size="sm" />}
              onClick={onOpenDossier}
            >
              Read Company Dossier
            </Button>
          )}
          {onProceed && (
            <Button leadingIcon={<Icon name="play" size="sm" />} onClick={onProceed}>
              {proceedLabel}
            </Button>
          )}
        </div>
      </footer>
    </PageShell>
  )
}
