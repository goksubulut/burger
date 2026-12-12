import { Badge, Icon } from '../components'
import type { EvidenceFeedback } from '../../types/game'
import { CardFrame } from './CardFrame'
import { classificationLabel } from './labels'
import styles from './FeedbackCard.module.css'

export interface FeedbackCardProps {
  feedback: EvidenceFeedback
  className?: string
}

/** Player vs expert decision for one evidence card, with explanation and TMMi reference. */
export function FeedbackCard({ feedback, className }: FeedbackCardProps) {
  const { evidence, player, expert, isCorrect, playerMissingInfo, expertMissingInfo, explanation, reference } = feedback
  const sameZone = player === expert
  const verdict = isCorrect
    ? { tone: 'success' as const, icon: 'correct' as const, text: 'Correct' }
    : sameZone
      ? { tone: 'warning' as const, icon: 'warning' as const, text: 'Missing info differs' }
      : { tone: 'danger' as const, icon: 'incorrect' as const, text: 'Incorrect' }

  return (
    <CardFrame kind="feedback" meta={evidence.id} clip={false} className={className}>
      <div className={styles.titleRow}>
        <h3 className={styles.title}>{evidence.title}</h3>
        <Badge tone={verdict.tone} icon={<Icon name={verdict.icon} size={14} />}>
          {verdict.text}
        </Badge>
      </div>

      <dl className={styles.compare}>
        <div>
          <dt>Your decision</dt>
          <dd>{classificationLabel[player]}</dd>
          {playerMissingInfo && <dd className={styles.missing}>Missing: {playerMissingInfo.label}</dd>}
        </div>
        <div className={styles.expert}>
          <dt>Expert decision</dt>
          <dd>{classificationLabel[expert]}</dd>
          {expertMissingInfo && <dd className={styles.missing}>Missing: {expertMissingInfo.label}</dd>}
        </div>
      </dl>

      <section>
        <h4 className={styles.caps}>Explanation</h4>
        <p className={styles.explanation}>{explanation}</p>
      </section>

      <p className={styles.reference}>
        <Icon name="recipe" size={16} />
        <span>
          {reference.reference}
          <span className={styles.page}> · Page {reference.sourcePage}</span>
        </span>
      </p>
    </CardFrame>
  )
}
