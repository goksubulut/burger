import { useMemo, useState } from 'react'
import {
  buildPilotExport,
  formatPilotExportCsv,
  formatPilotExportJson,
  triggerPilotJsonDownload,
  type LearningObjective,
  type SessionData,
} from '../storage'
import type { Unit } from '../types/game'
import { characters } from '../ui/assets'
import { Badge, Button, Icon, Modal, Panel, ProgressBar } from '../ui/components'
import { POST_TEST_QUESTIONS, type AssessmentQuestion } from './assessment/questions'
import { formatConstructiveLearningGain } from './certificate'
import { CertificateCard } from './CertificateCard'
import { PageShell } from './PageShell'
import { TamarVerdictCard } from './TamarVerdictCard'
import styles from './ResultsPage.module.css'

export interface ResultsPageProps {
  session: SessionData
  postTestQuestions?: AssessmentQuestion[]
  onOpenHowToPlay?: () => void
  onOpenDossier?: () => void
  onRestart: () => void
  onBackToMenu: () => void
}

const UNIT_TITLES: Record<Unit, string> = {
  K1: 'Policy & Institutionalization',
  K2: 'Planning & Monitoring',
  K3: 'Design, Execution & Environment',
}

const LO_LABELS: Record<LearningObjective, string> = {
  LO1: 'Classify evidence by TMMi goal',
  LO2: 'Rate goal achievement from evidence',
  LO3: 'Counter misconceptions with evidence',
}

const OBJECTIVES: readonly LearningObjective[] = ['LO1', 'LO2', 'LO3']

function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '< 1 min'
  const totalSec = Math.round(ms / 1000)
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs}s`
}

export function ResultsPage({
  session,
  postTestQuestions = POST_TEST_QUESTIONS,
  onOpenHowToPlay,
  onOpenDossier,
  onRestart,
  onBackToMenu,
}: ResultsPageProps) {
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [copyStatus, setCopyStatus] = useState<string | null>(null)

  const payload = useMemo(() => buildPilotExport(session), [session])
  const gamePct =
    payload.game.maxScore > 0
      ? Math.round((payload.game.score / payload.game.maxScore) * 100)
      : 0

  const gainAbs = payload.learningGain.absolute
  const gainDisplay = formatConstructiveLearningGain(
    payload.preTest.score ?? null,
    payload.postTest.score ?? null,
    gainAbs,
    payload.learningGain.percentagePoints,
    payload.preTest.total ?? 8,
    payload.postTest.total ?? 8,
  )

  const copyText = async (text: string, label: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        setCopyStatus(`Copied ${label} to clipboard`)
        return
      }
    } catch {
      // Clipboard blocked; fall through to notice
    }
    setCopyStatus(`Clipboard unavailable — use Download JSON instead`)
  }

  return (
    <PageShell
      width="wide"
      journeyStep="results"
      meta={<Badge tone="success">Shift Complete</Badge>}
      actions={
        <>
          {onOpenHowToPlay && (
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={<Icon name="help" size="sm" />}
              onClick={onOpenHowToPlay}
            >
              How to Play
            </Button>
          )}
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
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="home" size="sm" />}
            onClick={onBackToMenu}
          >
            Main Menu
          </Button>
        </>
      }
      onGoHome={onBackToMenu}
    >
      <Panel eyebrow="Final summary" title="Service Complete, Chef!" tone="green" padding="lg">
        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1 className={styles.title}>Your TMMi Level 2 Results</h1>
            <p className={styles.lead}>
              Review your unit-by-unit accuracy across K1–K3, see how your score changed from the
              pre-test to the post-test, and export an anonymous pilot summary if you are
              participating in the course evaluation.
            </p>

            <div className={styles.kpiGrid}>
              <div className={styles.kpi}>
                <span className={styles.kpiLabel}>Game score</span>
                <span className={styles.kpiValue}>
                  {payload.game.score}/{payload.game.maxScore || 32}
                </span>
                <span className={styles.kpiSub}>{gamePct}% accuracy</span>
              </div>

              <div className={styles.kpi}>
                <span className={styles.kpiLabel}>Learning gain</span>
                <span className={styles.kpiValue}>{gainDisplay.value}</span>
                <span className={styles.kpiSub}>{gainDisplay.subtext}</span>
              </div>

              <div className={styles.kpi}>
                <span className={styles.kpiLabel}>Chef’s Choice</span>
                <span className={styles.kpiValue}>{payload.game.hintsUsed}</span>
                <span className={styles.kpiSub}>hints used</span>
              </div>

              <div className={styles.kpi}>
                <span className={styles.kpiLabel}>Session time</span>
                <span className={styles.kpiValue}>{formatDuration(payload.totalDurationMs)}</span>
                <span className={styles.kpiSub}>ID: {payload.anonymousSessionId}</span>
              </div>
            </div>
          </div>

          <img
            src={gamePct >= 70 ? characters.chef_excited : characters.chef_happy}
            alt="Chef celebrating completed shift"
            className={styles.chef}
          />
        </div>
      </Panel>

      <TamarVerdictCard completedOrders={payload.game.orders} />

      <Panel eyebrow="Game performance" title="Performance by TMMi Unit" tone="red">
        <div className={styles.unitGrid}>
          {payload.game.byUnit.map((unitSummary) => (
            <article key={unitSummary.unit} className={styles.unitCard}>
              <div className={styles.unitHead}>
                <Badge tone={unitSummary.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>
                  {unitSummary.unit}
                </Badge>
                <span className={styles.unitScore}>
                  {unitSummary.earned}/{unitSummary.max} ({unitSummary.percentage}%)
                </span>
              </div>
              <p className={styles.unitTitle}>{UNIT_TITLES[unitSummary.unit]}</p>
              <ProgressBar
                value={unitSummary.earned}
                max={Math.max(1, unitSummary.max)}
                label={`${unitSummary.unit} score`}
                tone={unitSummary.percentage >= 70 ? 'green' : 'mustard'}
              />
              <ul className={styles.unitStats}>
                <li>
                  Evidence cards: {unitSummary.evidenceCorrect}/{unitSummary.evidenceTotal}
                </li>
                <li>
                  Goal ratings: {unitSummary.ratingsCorrect}/{unitSummary.ordersCompleted}
                </li>
                <li>
                  Customer defenses: {unitSummary.defensesCorrect}/{unitSummary.ordersCompleted}
                </li>
              </ul>
            </article>
          ))}
        </div>
      </Panel>

      {payload.game.orders.length > 0 && (
        <Panel eyebrow="Order breakdown" title="Completed Orders" tone="neutral">
          <ol className={styles.orderList}>
            {payload.game.orders.map((order) => (
              <li key={order.orderId} className={styles.orderRow}>
                <Badge tone={order.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>
                  {order.unit} · #{order.orderNumber}
                </Badge>
                <div className={styles.orderMeta}>
                  <span className={styles.orderName}>{order.processArea}</span>
                  <span className={styles.orderSub}>
                    Evidence {order.evidenceCorrect}/{order.evidenceTotal} · Rating{' '}
                    {order.ratingCorrect ? 'Correct' : 'Missed'} · Defense{' '}
                    {order.defenseCorrect ? 'Correct' : 'Missed'}
                  </span>
                </div>
                <span className={styles.orderScore}>
                  {order.earned}/{order.max}
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      <Panel
        eyebrow="Learning check"
        title="Pre-test vs. Post-test"
        tone="plum"
        aside={<Badge tone={gainDisplay.tone}>{gainDisplay.badgeText}</Badge>}
      >
        <div className={styles.compareGrid}>
          <div className={styles.kpi}>
            <span className={styles.kpiLabel}>Pre-test</span>
            <span className={styles.kpiValue}>
              {payload.preTest.score ?? '—'}/{payload.preTest.total ?? 8}
            </span>
          </div>
          <div className={styles.kpi}>
            <span className={styles.kpiLabel}>Post-test</span>
            <span className={styles.kpiValue}>
              {payload.postTest.score ?? '—'}/{payload.postTest.total ?? 8}
            </span>
          </div>
          <div className={styles.kpi}>
            <span className={styles.kpiLabel}>Change</span>
            <span className={styles.kpiValue}>{gainDisplay.value}</span>
            {gainAbs !== null && gainAbs <= 0 && (
              <span className={styles.kpiSub}>{gainDisplay.subtext}</span>
            )}
          </div>
        </div>

        <table className={styles.loTable}>
          <thead>
            <tr>
              <th>Learning objective</th>
              <th>Pre-test</th>
              <th>Post-test</th>
            </tr>
          </thead>
          <tbody>
            {OBJECTIVES.map((lo) => {
              const pre = payload.preTest.byObjective?.[lo]
              const post = payload.postTest.byObjective?.[lo]
              return (
                <tr key={lo}>
                  <td>
                    <strong>{lo}</strong> — {LO_LABELS[lo]}
                  </td>
                  <td>{pre ? `${pre.correct}/${pre.total}` : '—'}</td>
                  <td>{post ? `${post.correct}/${post.total}` : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <div>
          <Button
            variant="secondary"
            size="sm"
            aria-expanded={reviewOpen}
            onClick={() => setReviewOpen((open) => !open)}
          >
            {reviewOpen ? 'Hide Post-test Answer Review' : 'Review Post-test Answers'}
          </Button>
        </div>

        {reviewOpen && (
          <ol className={styles.reviewList}>
            {postTestQuestions.map((question, idx) => {
              const playerId = payload.postTest.answers[question.id]
              const isCorrect = playerId === question.correctOptionId
              const playerLabel =
                question.options.find((o) => o.id === playerId)?.label ?? 'No answer'
              const expertLabel =
                question.options.find((o) => o.id === question.correctOptionId)?.label ?? ''
              return (
                <li key={question.id} className={styles.reviewItem}>
                  <div className={styles.reviewHead}>
                    <Badge tone={question.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>
                      Q{idx + 1} · {question.unit} · {question.learningObjective}
                    </Badge>
                    <Badge tone={isCorrect ? 'success' : 'danger'}>
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </Badge>
                  </div>
                  <p className={styles.reviewPrompt}>{question.prompt}</p>
                  <p className={styles.reviewDetail}>
                    <strong>Your answer:</strong> {playerLabel}
                  </p>
                  {!isCorrect && (
                    <p className={styles.reviewDetail}>
                      <strong>Expert answer:</strong> {expertLabel}
                    </p>
                  )}
                  <p className={styles.reviewDetail}>{question.explanation}</p>
                  {question.sourcePage && (
                    <p className={styles.pilotMeta}>Reference: {question.sourcePage}</p>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </Panel>

      <CertificateCard session={session} payload={payload} />

      <Panel eyebrow="Pilot evaluation" title="Anonymous Pilot Output" tone="mustard">
        <div className={styles.pilotRow}>
          <div className={styles.pilotText}>
            <p className={styles.pilotNote}>
              Export your session results for the SENG 440 pilot study. Exports contain only an
              anonymous session ID, durations, scores, and decision records—no name, email, or
              personal data.
            </p>
            <p className={styles.pilotMeta}>Anonymous Session ID: {payload.anonymousSessionId}</p>
            {copyStatus && (
              <p className={styles.copyStatus} role="status">
                {copyStatus}
              </p>
            )}
          </div>

          <div className={styles.pilotActions}>
            <Button
              leadingIcon={<Icon name="results" size="sm" />}
              onClick={() => triggerPilotJsonDownload(payload)}
            >
              Download JSON
            </Button>
            <Button
              variant="secondary"
              onClick={() => void copyText(formatPilotExportCsv(payload), 'CSV row')}
            >
              Copy CSV Row
            </Button>
            <Button
              variant="secondary"
              onClick={() => void copyText(formatPilotExportJson(payload), 'JSON')}
            >
              Copy JSON
            </Button>
          </div>
        </div>
      </Panel>

      <footer className={styles.footer}>
        <Button
          variant="secondary"
          leadingIcon={<Icon name="home" size="sm" />}
          onClick={onBackToMenu}
        >
          Back to Main Menu
        </Button>
        <Button
          leadingIcon={<Icon name="retry" size="sm" />}
          onClick={() => setConfirmRestartOpen(true)}
        >
          Play Again
        </Button>
      </footer>

      <Modal
        open={confirmRestartOpen}
        onClose={() => setConfirmRestartOpen(false)}
        eyebrow="Confirm restart"
        title="Start a new run?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmRestartOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setConfirmRestartOpen(false)
                onRestart()
              }}
            >
              Reset & Play Again
            </Button>
          </>
        }
      >
        <p>
          Starting a new run will clear this saved session from your browser. Download your pilot
          JSON first if you want to keep a copy.
        </p>
      </Modal>
    </PageShell>
  )
}
