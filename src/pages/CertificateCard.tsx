import { useId, useState } from 'react'
import type { PilotExportPayload, SessionData } from '../storage'
import { Badge, Button, Icon, Panel } from '../ui/components'
import {
  downloadCertificatePng,
  formatCompletionDate,
  normalizeLearnerName,
  resolveChefTitle,
  type CertificateData,
} from './certificate'
import styles from './CertificateCard.module.css'

export interface CertificateCardProps {
  session: SessionData
  payload: PilotExportPayload
}

/** Downloadable "Certified TMMi Burger Chef" certificate rendered client-side via HTML5 Canvas. */
export function CertificateCard({ session, payload }: CertificateCardProps) {
  const inputId = useId()
  const [nameInput, setNameInput] = useState('')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const preScore = payload.preTest.score ?? null
  const preTotal = payload.preTest.total ?? 8
  const postScore = payload.postTest.score ?? null
  const postTotal = payload.postTest.total ?? 8
  const chefTitle = resolveChefTitle(postScore ?? 0, postTotal)
  const displayName = normalizeLearnerName(nameInput)
  const completionDate = formatCompletionDate(session.completedAt ?? payload.postTest.completedAt)

  const gainAbs = payload.learningGain.absolute
  const gainPct = payload.learningGain.percentagePoints
  const showPositiveGain = gainAbs !== null && gainAbs > 0

  const handleDownload = () => {
    const certData: CertificateData = {
      learnerName: displayName,
      chefTitle,
      preScore,
      preTotal,
      postScore,
      postTotal,
      learningGain: gainAbs,
      learningGainPct: gainPct,
      gameScore: payload.game.score,
      gameMax: payload.game.maxScore || 32,
      completionDate,
      sessionId: payload.anonymousSessionId,
    }
    const ok = downloadCertificatePng(certData)
    setStatusMessage(
      ok
        ? `Certificate PNG downloaded for ${displayName}.`
        : 'Certificate download unavailable in this browser environment.',
    )
  }

  return (
    <Panel
      eyebrow="Achievement unlocked"
      title="Certified TMMi Burger Chef"
      tone="plum"
      aside={<Badge tone="success">{chefTitle}</Badge>}
    >
      <div className={styles.controls}>
        <label htmlFor={inputId} className={styles.inputLabel}>
          <span>Your name on certificate (optional)</span>
          <input
            id={inputId}
            type="text"
            className={styles.input}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="TMMi Assessor"
            maxLength={48}
          />
        </label>
        <Button
          leadingIcon={<Icon name="trophy" size="sm" />}
          onClick={handleDownload}
        >
          Download Certificate (PNG)
        </Button>
      </div>

      {statusMessage && (
        <p className={styles.status} role="status">
          {statusMessage}
        </p>
      )}

      <article className={styles.certificate} aria-label="Certificate preview">
        <div className={styles.innerFrame}>
          <div className={styles.certTop}>
            <span className={styles.certRibbon}>Test Kitchen · Certified TMMi Burger Chef</span>
          </div>

          <p className={styles.certPre}>This certifies that</p>
          <p className={styles.certName}>{displayName}</p>
          <p className={styles.certTitleBadge}>
            <Badge tone="success">{chefTitle}</Badge>
          </p>
          <p className={styles.certDesc}>
            has completed all 6 TMMi v2.0 Level 2 Kitchen Stations (2.1–2.6) and demonstrated
            evidence-based TAMAR goal rating and stakeholder defense.
          </p>

          <div className={styles.certFooter}>
            <dl className={styles.certStats}>
              <div>
                <dt>Pre-test</dt>
                <dd>{`${preScore ?? '—'} of ${preTotal}`}</dd>
              </div>
              <div>
                <dt>Post-test</dt>
                <dd>{`${postScore ?? '—'} of ${postTotal}`}</dd>
              </div>
              {showPositiveGain ? (
                <div>
                  <dt>Learning gain</dt>
                  <dd>{`+${gainAbs} (+${gainPct ?? 0}% pts)`}</dd>
                </div>
              ) : (
                <div>
                  <dt>Stations</dt>
                  <dd>6 / 6</dd>
                </div>
              )}
              <div>
                <dt>Completed</dt>
                <dd>{completionDate}</dd>
              </div>
            </dl>

            <div className={styles.seal} aria-label="TMMi v2.0 Level 2 Assessment seal">
              <span className={styles.sealTop}>TMMi v2.0</span>
              <span className={styles.sealMid}>Level 2</span>
              <span className={styles.sealBottom}>Assessment</span>
            </div>
          </div>
        </div>
      </article>
    </Panel>
  )
}
