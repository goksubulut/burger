import { useState } from 'react'
import { hasResumableProgress, type SessionData } from '../storage'
import { branding, characters } from '../ui/assets'
import { Badge, Button, Icon, Modal, Panel, SoundToggleButton } from '../ui/components'
import { PageShell } from './PageShell'
import styles from './MainMenuPage.module.css'

export interface MainMenuPageProps {
  session: SessionData
  onStartNew: () => void
  onContinue: () => void
  onOpenHowToPlay: () => void
  onOpenDossier: () => void
}

function describeProgress(session: SessionData): string {
  switch (session.resumeStage) {
    case 'pre-test': {
      const answered = Object.keys(session.preTest.answers).length
      return answered > 0
        ? `Pre-test in progress (${answered}/8 questions answered)`
        : 'Pre-test ready to begin'
    }
    case 'dossier':
    case 'briefing':
      return 'Pre-test complete · Company Dossier ready'
    case 'game': {
      const orderNum = Math.max(1, session.game.currentOrderNumber)
      const total = session.game.totalOrders || 6
      return `Order ${orderNum} of ${total} · Current score: ${session.game.score}`
    }
    case 'post-test': {
      const answered = Object.keys(session.postTest.answers).length
      return answered > 0
        ? `Post-test in progress (${answered}/8 questions answered)`
        : 'All 6 orders complete · Post-test ready'
    }
    case 'results':
      return `Session completed · Final game score: ${session.game.score}/${session.game.maxScore || 32}`
    default:
      return 'Saved progress available'
  }
}

const UNIT_OVERVIEW = [
  {
    unit: 'K1',
    tone: 'k1' as const,
    title: 'Policy & Institutionalization',
    areas: '2.1 Test Policy & Strategy · 2.6 Implementation & Habit (7 cards)',
  },
  {
    unit: 'K2',
    tone: 'k2' as const,
    title: 'Planning & Monitoring',
    areas: '2.2 Test Planning · 2.3 Test Monitoring & Control (7 cards)',
  },
  {
    unit: 'K3',
    tone: 'k3' as const,
    title: 'Design, Execution & Environment',
    areas: '2.4 Test Design & Execution · 2.5 Test Environment (6 cards)',
  },
]

export function MainMenuPage({
  session,
  onStartNew,
  onContinue,
  onOpenHowToPlay,
  onOpenDossier,
}: MainMenuPageProps) {
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false)
  const canContinue = hasResumableProgress(session)
  const isCompleted = session.resumeStage === 'results'

  return (
    <PageShell showTopBar={false} journeyStep="briefing" width="default">
      <section className={styles.hero} aria-labelledby="main-menu-title">
        <div className={styles.heroCopy}>
          <div className={styles.logoRow}>
            <img src={branding.logo} alt="Test Kitchen" className={styles.logo} />
            <Badge tone="accent">TMMi Level 2 · Web Edition</Badge>
            <SoundToggleButton />
          </div>

          <h1 id="main-menu-title" className={styles.title}>
            Evidence Sorting in the Test Kitchen
          </h1>
          <p className={styles.tagline}>Less bugs. Better burgers.</p>
          <p className={styles.lead}>
            Step into the kitchen as a software testing chef. Inspect company records from a single
            release incident, sort supporting evidence into the burger, send incomplete records back
            to the grill, discard noise, rate each TMMi Level 2 goal, and defend your call.
          </p>

          <ul className={styles.stats} aria-label="Session overview">
            <li>
              <Badge tone="neutral" icon={<Icon name="chef_hat" size={14} />}>
                1 Player
              </Badge>
            </li>
            <li>
              <Badge tone="k1" icon={<Icon name="order" size={14} />}>
                6 Orders
              </Badge>
            </li>
            <li>
              <Badge tone="k2" icon={<Icon name="evidence" size={14} />}>
                20 Evidence Cards
              </Badge>
            </li>
            <li>
              <Badge tone="k3" icon={<Icon name="timer" size={14} />}>
                30–45 min
              </Badge>
            </li>
          </ul>

          <div className={styles.ctaRow}>
            {canContinue ? (
              <>
                <Button
                  size="lg"
                  leadingIcon={<Icon name={isCompleted ? 'results' : 'play'} size="sm" />}
                  onClick={onContinue}
                >
                  {isCompleted ? 'View Results' : 'Continue Session'}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  leadingIcon={<Icon name="retry" size="sm" />}
                  onClick={() => setConfirmRestartOpen(true)}
                >
                  {isCompleted ? 'Start New Shift' : 'Start New Session'}
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                leadingIcon={<Icon name="play" size="sm" />}
                onClick={onStartNew}
              >
                Start Shift
              </Button>
            )}
          </div>
        </div>

        <div className={styles.chefWrap}>
          <img
            src={canContinue ? characters.chef_excited : characters.chef_happy}
            alt="Test Kitchen chef welcoming you"
            className={styles.chefImg}
          />
          <p className={styles.chefNote}>
            {canContinue
              ? 'Welcome back, Chef! Your station is just how you left it.'
              : 'Ready to inspect evidence and serve a clean TMMi Level 2 assessment?'}
          </p>
        </div>
      </section>

      {canContinue && (
        <Panel
          eyebrow="Saved progress"
          title={isCompleted ? 'Shift completed' : 'Pick up where you left off'}
          tone="green"
        >
          <div className={styles.resumeBanner}>
            <div className={styles.resumeMeta}>
              <p className={styles.resumeLabel}>{describeProgress(session)}</p>
              <p className={styles.resumeDetail}>
                Progress is saved automatically in this browser so you can pause and return anytime.
              </p>
            </div>
            <div className={styles.resumeActions}>
              <Button onClick={onContinue} leadingIcon={<Icon name="next" size="sm" />}>
                {isCompleted ? 'View Results' : 'Resume'}
              </Button>
            </div>
          </div>
        </Panel>
      )}

      <div className={styles.grid}>
        <Panel
          eyebrow="First-time guide"
          title="How to Play"
          tone="mustard"
          aside={session.hasVisitedHowToPlay ? <Badge tone="success">Reviewed</Badge> : undefined}
        >
          <div className={styles.cardBody}>
            <p className={styles.cardText}>
              Learn the 5-step order loop: sorting cards into Burger, Grill, and Trash, picking
              missing information, rating goals, answering customer objections, and using Chef’s
              Choice hints.
            </p>
            <div>
              <Button
                variant="secondary"
                leadingIcon={<Icon name="help" size="sm" />}
                onClick={onOpenHowToPlay}
              >
                Read How to Play
              </Button>
            </div>
          </div>
        </Panel>

        <Panel
          eyebrow="Case brief"
          title="Company Dossier"
          tone="plum"
          aside={session.hasVisitedDossier ? <Badge tone="success">Reviewed</Badge> : undefined}
        >
          <div className={styles.cardBody}>
            <p className={styles.cardText}>
              Review the fictional software company, the release incident behind all 6 orders, and
              the quick guide to TMMi Level 2 process areas before you start auditing evidence.
            </p>
            <div>
              <Button
                variant="secondary"
                leadingIcon={<Icon name="recipe" size="sm" />}
                onClick={onOpenDossier}
              >
                Open Company Dossier
              </Button>
            </div>
          </div>
        </Panel>
      </div>

      <Panel eyebrow="Curriculum" title="TMMi Level 2 Menu" tone="red">
        <ul className={styles.units}>
          {UNIT_OVERVIEW.map((item) => (
            <li key={item.unit} className={styles.unitCard}>
              <div>
                <Badge tone={item.tone}>{item.unit}</Badge>
              </div>
              <p className={styles.unitTitle}>{item.title}</p>
              <p className={styles.unitAreas}>{item.areas}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Modal
        open={confirmRestartOpen}
        onClose={() => setConfirmRestartOpen(false)}
        eyebrow="Confirm reset"
        title="Start a brand-new session?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmRestartOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setConfirmRestartOpen(false)
                onStartNew()
              }}
            >
              Reset & Start New
            </Button>
          </>
        }
      >
        <p>
          This will clear your saved progress ({describeProgress(session)}) from this browser and
          start from the beginning.
        </p>
      </Modal>
    </PageShell>
  )
}
