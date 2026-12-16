import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type ReactNode } from 'react'
import { Icon } from '../../components'
import { classificationLabel, ratingLabel } from '../../cards/labels'
import type { EvidenceFeedback, ObjectionView, OrderFeedback, TmmiReference } from '../../../types/game'
import { ScoreRing } from './ScoreRing'
import styles from './feedback.module.css'

type Verdict = 'correct' | 'partly' | 'incorrect'

const verdictText: Record<Verdict, string> = {
  correct: 'Correct',
  partly: 'Missing info differs',
  incorrect: 'Incorrect',
}

const verdictIcon = { correct: 'correct', partly: 'warning', incorrect: 'incorrect' } as const

function evidenceVerdict(f: EvidenceFeedback): Verdict {
  if (f.isCorrect) return 'correct'
  return f.player === f.expert ? 'partly' : 'incorrect'
}

export interface FeedbackViewProps {
  feedback: OrderFeedback
  /** Used to name the records and reasons of the customer answer. */
  objection?: ObjectionView
}

interface Row {
  key: string
  verdict: Verdict
  eyebrow: string
  title: string
  player: ReactNode
  expert: ReactNode
  explanation: string
  reference?: TmmiReference
}

/** Expert feedback for one order: score, then each decision next to the expert's, with the reason. */
export function FeedbackView({ feedback, objection }: FeedbackViewProps) {
  const rows = buildRows(feedback, objection)
  // Every decision that differs from the expert's opens with its reason, so no consequence is missed.
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(rows.filter((r) => r.verdict !== 'correct').map((r) => r.key)),
  )
  const right = feedback.evidence.filter((e) => e.isCorrect).length

  return (
    <div className={styles.view}>
      <header className={styles.summary}>
        <ScoreRing earned={feedback.score.earned} max={feedback.score.max} delay={0.2 + rows.length * 0.08} />
        <ul className={styles.tally}>
          <li>
            <span className={styles.tallyValue}>
              {right}/{feedback.evidence.length}
            </span>
            evidence cards
          </li>
          <li>
            <Mark verdict={feedback.rating.isCorrect ? 'correct' : 'incorrect'} size={16} />
            goal rating
          </li>
          <li>
            <Mark verdict={feedback.objection.isCorrect ? 'correct' : 'incorrect'} size={16} />
            customer answer
          </li>
        </ul>
      </header>

      <ol className={styles.rows}>
        {rows.map((row, i) => (
          <FeedbackRow
            key={row.key}
            row={row}
            index={i}
            open={open.has(row.key)}
            onToggle={() =>
              setOpen((cur) => {
                const next = new Set(cur)
                if (!next.delete(row.key)) next.add(row.key)
                return next
              })
            }
          />
        ))}
      </ol>
    </div>
  )
}

function buildRows(feedback: OrderFeedback, objection?: ObjectionView): Row[] {
  const recordName = (id: string) => {
    const card = objection?.evidenceOptions.find((e) => e.id === id)
    return card ? `${card.id} ${card.title}` : id
  }
  const reasonName = (id: string) => objection?.justifications.find((j) => j.id === id)?.label ?? id
  const evidenceRows = feedback.evidence.map<Row>((f) => ({
    key: f.evidence.id,
    verdict: evidenceVerdict(f),
    eyebrow: f.evidence.id,
    title: f.evidence.title,
    player: (
      <>
        {classificationLabel[f.player]}
        {f.playerMissingInfo && <small>Missing: {f.playerMissingInfo.label}</small>}
      </>
    ),
    expert: (
      <>
        {classificationLabel[f.expert]}
        {f.expertMissingInfo && <small>Missing: {f.expertMissingInfo.label}</small>}
      </>
    ),
    explanation: f.explanation,
    reference: f.reference,
  }))
  const { rating, objection: answer } = feedback
  return [
    ...evidenceRows,
    {
      key: 'rating',
      verdict: rating.isCorrect ? 'correct' : 'incorrect',
      eyebrow: 'Goal',
      title: 'Goal rating',
      player: ratingLabel[rating.player],
      expert: ratingLabel[rating.expert],
      explanation: rating.explanation,
      reference: rating.reference,
    },
    {
      key: 'objection',
      verdict: answer.isCorrect ? 'correct' : 'incorrect',
      eyebrow: 'Customer',
      title: 'Your answer to the customer',
      player: (
        <>
          {recordName(answer.playerDefense.evidenceId)}
          <small>{reasonName(answer.playerDefense.justificationId)}</small>
        </>
      ),
      expert: (
        <>
          {recordName(answer.expertDefense.evidenceId)}
          <small>{reasonName(answer.expertDefense.justificationId)}</small>
        </>
      ),
      explanation: answer.explanation,
    },
  ]
}

function Mark({ verdict, size = 22 }: { verdict: Verdict; size?: number }) {
  return <Icon name={verdictIcon[verdict]} size={size} label={verdictText[verdict]} />
}

const ease = [0.22, 1, 0.36, 1] as const

function FeedbackRow({ row, index, open, onToggle }: { row: Row; index: number; open: boolean; onToggle: () => void }) {
  const id = useId()
  return (
    <motion.li
      className={styles.row}
      data-verdict={row.verdict}
      data-open={open || undefined}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 + index * 0.08, ease }}
    >
      <button type="button" className={styles.head} aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <motion.span
          className={styles.stamp}
          initial={{ scale: 1.8, rotate: -18, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{
            default: { type: 'spring', stiffness: 520, damping: 18, delay: 0.3 + index * 0.08 },
            opacity: { duration: 0.15, delay: 0.3 + index * 0.08 },
          }}
        >
          <Mark verdict={row.verdict} />
        </motion.span>
        <span className={styles.headText}>
          <span className={styles.eyebrow}>{row.eyebrow}</span>
          <span className={styles.title}>{row.title}</span>
        </span>
        <span className={styles.verdict}>{verdictText[row.verdict]}</span>
        <motion.span
          className={styles.chevron}
          aria-hidden="true"
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        >
          ›
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className={styles.bodyWrap}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.35, ease }, opacity: { duration: 0.2 } }}
          >
            <div className={styles.body}>
              <dl className={styles.compare}>
                <div>
                  <dt>You</dt>
                  <dd>{row.player}</dd>
                </div>
                <div className={styles.expert}>
                  <dt>Expert</dt>
                  <dd>{row.expert}</dd>
                </div>
              </dl>
              <p className={styles.explanation}>{row.explanation}</p>
              {row.reference && (
                <p className={styles.reference}>
                  <Icon name="recipe" size={16} />
                  <span>
                    {row.reference.reference}
                    <span className={styles.page}> · Page {row.reference.sourcePage}</span>
                  </span>
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}
