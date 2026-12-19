import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type ReactNode } from 'react'
import { Badge, Icon } from '../../components'
import { classificationLabel, ratingLabel } from '../../cards/labels'
import { useStationTheme, type StationTheme } from '../stationTheme'
import type {
  EvidenceFeedback,
  GoalRating,
  ObjectionView,
  OrderFeedback,
  OrderView,
  TmmiReference,
} from '../../../types/game'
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

const BURGER_OUTCOME: Record<
  GoalRating,
  {
    code: 'N' | 'P' | 'L' | 'F'
    tone: 'danger' | 'warning' | 'info' | 'success'
    dishTitle: string
    dishNote: string
  }
> = {
  'fully-achieved': {
    code: 'F',
    tone: 'success',
    dishTitle: 'Golden Chef’s Burger',
    dishNote: 'Complete, consistent evidence supports full goal achievement.',
  },
  'largely-achieved': {
    code: 'L',
    tone: 'info',
    dishTitle: 'Solid Plated Burger',
    dishNote: 'Systematic approach with only minor garnish gaps noted.',
  },
  'partially-achieved': {
    code: 'P',
    tone: 'warning',
    dishTitle: 'Half-Assembled Burger',
    dishNote: 'Some practices are cooking, but key ingredients remain missing.',
  },
  'not-achieved': {
    code: 'N',
    tone: 'danger',
    dishTitle: 'Empty / Smokey Tray',
    dishNote: 'Insufficient evidence that this TMMi goal is practiced yet.',
  },
}

export interface FeedbackViewProps {
  feedback: OrderFeedback
  /** Used to name the records and reasons of the customer answer. */
  objection?: ObjectionView
  /** Optional current order metadata so the outcome banner names the Process Area. */
  order?: OrderView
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

/** Expert feedback for one order: score, visual burger outcome, then each decision next to the expert's. */
export function FeedbackView({ feedback, objection, order }: FeedbackViewProps) {
  const themed = useStationTheme()
  const rows = buildRows(feedback, objection, themed?.theme)
  // Every decision that differs from the expert's opens with its reason, so no consequence is missed.
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(rows.filter((r) => r.verdict !== 'correct').map((r) => r.key)),
  )
  const right = feedback.evidence.filter((e) => e.isCorrect).length
  const outcome = BURGER_OUTCOME[feedback.rating.expert]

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

      <section
        className={styles.outcomeCard}
        data-rating={feedback.rating.expert}
        aria-label="Dish outcome"
      >
        <DishIllustration rating={feedback.rating.expert} />
        <div className={styles.outcomeBody}>
          <div className={styles.outcomeHead}>
            <Badge tone={outcome.tone}>
              {outcome.code} · {ratingLabel[feedback.rating.expert]}
            </Badge>
            <strong className={styles.outcomeTitle}>{outcome.dishTitle}</strong>
            {order && <span className={styles.outcomeArea}>{order.processArea}</span>}
          </div>
          <p className={styles.outcomeNote}>{outcome.dishNote}</p>
          <p className={styles.outcomeCitation}>
            <Icon name="recipe" size={14} />
            <span>
              {feedback.rating.reference.reference} · Page {feedback.rating.reference.sourcePage}
            </span>
          </p>
        </div>
      </section>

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

function DishIllustration({ rating }: { rating: GoalRating }) {
  return (
    <div className={styles.dishWrap} aria-hidden="true">
      <svg viewBox="0 0 64 52" className={styles.dishSvg}>
        {/* Plate */}
        <ellipse cx="32" cy="45" rx="26" ry="4.5" fill="#e5d5bc" />
        <ellipse cx="32" cy="44" rx="21" ry="2.8" fill="#fffcf6" />

        {rating === 'not-achieved' && (
          <>
            {/* Empty / smoky tray */}
            <path d="M22 31 Q20 25 24 20" stroke="#9b8373" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M33 29 Q35 23 31 18" stroke="#9b8373" strokeWidth="2" fill="none" strokeLinecap="round" />
            <rect x="20" y="38" width="24" height="5" rx="2.5" fill="#4f372d" />
          </>
        )}

        {rating === 'partially-achieved' && (
          <>
            {/* Half-assembled burger (missing top bun/garnish) */}
            <path d="M16 37 Q16 42 32 42 Q48 42 48 37 Z" fill="#e1a854" />
            <rect x="15" y="31" width="34" height="6" rx="3" fill="#7c4228" />
            <path d="M19 31 L27 31 L23 35 Z" fill="#efb32f" />
          </>
        )}

        {rating === 'largely-achieved' && (
          <>
            {/* Solid plated burger with minor garnish cue */}
            <path d="M16 37 Q16 42 32 42 Q48 42 48 37 Z" fill="#e1a854" />
            <rect x="15" y="31" width="34" height="6" rx="3" fill="#7c4228" />
            <path d="M16 29 Q22 26 28 29 Q34 31 40 28 Q45 27 48 29" stroke="#3f9469" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M16 26 Q16 14 32 14 Q48 14 48 26 Z" fill="#eba949" />
            <circle cx="26" cy="20" r="1.2" fill="#fffaf1" />
            <circle cx="35" cy="18" r="1.2" fill="#fffaf1" />
          </>
        )}

        {rating === 'fully-achieved' && (
          <>
            {/* Golden Chef's Burger + star sparkle */}
            <path d="M15 37 Q15 43 32 43 Q49 43 49 37 Z" fill="#df9f3d" />
            <rect x="14" y="31" width="36" height="6" rx="3" fill="#723a20" />
            <polygon points="18,31 28,31 23,36" fill="#efb32f" />
            <polygon points="36,31 46,31 41,36" fill="#efb32f" />
            <rect x="16" y="27.5" width="32" height="3" rx="1.5" fill="#c8453e" />
            <path d="M15 26 Q21 23 27 26 Q33 28 39 25 Q45 23 49 26" stroke="#3f9469" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M15 24 Q15 11 32 11 Q49 11 49 24 Z" fill="#efb32f" />
            <circle cx="24" cy="17" r="1.3" fill="#fffaf1" />
            <circle cx="32" cy="15" r="1.3" fill="#fffaf1" />
            <circle cx="40" cy="18" r="1.3" fill="#fffaf1" />
            <path d="M54 9 L55.5 13 L59.5 14.5 L55.5 16 L54 20 L52.5 16 L48.5 14.5 L52.5 13 Z" fill="#efb32f" />
          </>
        )}
      </svg>
    </div>
  )
}

function buildRows(feedback: OrderFeedback, objection?: ObjectionView, theme?: StationTheme): Row[] {
  const recordName = (id: string) => {
    const card = objection?.evidenceOptions.find((e) => e.id === id)
    return card ? `${card.id} ${card.title}` : id
  }
  const reasonName = (id: string) => objection?.justifications.find((j) => j.id === id)?.label ?? id
  const zoneName = (c: keyof typeof classificationLabel) => theme?.zones[c].action ?? classificationLabel[c]
  const evidenceRows = feedback.evidence.map<Row>((f) => ({
    key: f.evidence.id,
    verdict: evidenceVerdict(f),
    eyebrow: f.evidence.id,
    title: f.evidence.title,
    player: (
      <>
        {zoneName(f.player)}
        {f.playerMissingInfo && <small>Missing: {f.playerMissingInfo.label}</small>}
      </>
    ),
    expert: (
      <>
        {zoneName(f.expert)}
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
