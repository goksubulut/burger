import type { OrderResultSummary } from '../storage'
import type { GoalRating } from '../types/game'
import { ratingLabel } from '../ui/cards/labels'
import { Badge, Icon, Panel } from '../ui/components'
import { computeTamarLevel2Verdict, type TamarAreaInput } from './tamarVerdict'
import styles from './TamarVerdictCard.module.css'

export interface TamarVerdictCardProps {
  completedOrders: readonly OrderResultSummary[]
  /** Optional explicit area ratings (primarily for testing Level 2 vs Level 1 roll-ups). */
  areasOverride?: readonly TamarAreaInput[]
}

const RATING_TONE: Record<GoalRating, 'danger' | 'warning' | 'info' | 'success'> = {
  'not-achieved': 'danger',
  'partially-achieved': 'warning',
  'largely-achieved': 'info',
  'fully-achieved': 'success',
}

/** Dedicated TAMAR Level 2 maturity verdict summarizing process areas 2.1–2.6 and roll-up rule. */
export function TamarVerdictCard({ completedOrders, areasOverride }: TamarVerdictCardProps) {
  const verdict = computeTamarLevel2Verdict(completedOrders, areasOverride)
  const isLevel2 = verdict.achievedLevel === 2

  return (
    <Panel
      eyebrow="TAMAR Maturity Roll-up"
      title="Level 2 Assessment Verdict"
      tone={isLevel2 ? 'green' : 'mustard'}
      aside={
        <Badge tone={isLevel2 ? 'success' : 'warning'}>{verdict.levelLabel}</Badge>
      }
    >
      <div className={styles.banner} data-level={verdict.achievedLevel}>
        <div className={styles.bannerMain}>
          <span className={styles.bannerIcon} aria-hidden="true">
            <Icon name={isLevel2 ? 'approved' : 'warning'} size="md" />
          </span>
          <div>
            <p className={styles.bannerTitle}>
              Organization Verdict: <strong>{verdict.levelLabel}</strong>
            </p>
            <p className={styles.bannerSub}>
              {verdict.passedCount} of {verdict.totalAreas} Level 2 process areas reached L or F.{' '}
              {isLevel2
                ? 'All Level 2 process areas satisfy TAMAR maturity criteria.'
                : `Top improvement priorities: ${verdict.topPriorities.map((a) => a.processArea).join(' · ')}.`}
            </p>
          </div>
        </div>
      </div>

      <ul className={styles.areaGrid} aria-label="TMMi Level 2 process area ratings">
        {verdict.areas.map((area) => (
          <li
            key={area.code}
            className={styles.areaCard}
            data-meets={area.meetsLevel2 ? 'true' : 'false'}
          >
            <div className={styles.areaHead}>
              <Badge tone={area.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>{area.unit}</Badge>
              <Badge tone={RATING_TONE[area.rating]}>
                {area.codeLetter} · {ratingLabel[area.rating]}
              </Badge>
            </div>
            <p className={styles.areaName}>{area.processArea}</p>
            <p className={styles.areaStatus}>
              <Icon name={area.meetsLevel2 ? 'correct' : 'incorrect'} size={14} />
              <span>
                {area.meetsLevel2
                  ? 'Meets Level 2 threshold (L/F)'
                  : area.rating === 'not-achieved'
                    ? 'Critical gap (N) — blocks Level 2'
                    : 'Partial gap (P) — blocks Level 2'}
              </span>
            </p>
          </li>
        ))}
      </ul>

      <p className={styles.ruleNote}>
        <strong>TAMAR Roll-up Rule:</strong> Reaching TMMi Level 2 requires{' '}
        <strong>L (Largely Achieved)</strong> or <strong>F (Fully Achieved)</strong> in every
        applicable process area (2.1–2.6). Any <strong>N</strong> or <strong>P</strong> keeps the
        organization at <strong>Level 1 (Initial)</strong> and identifies the top improvement
        priorities.
      </p>
    </Panel>
  )
}
