import { characters } from '../ui/assets'
import { Badge, Button, Icon, Panel } from '../ui/components'
import { companyDossier, type CompanyDossierContent } from './content/companyDossier'
import { PageShell } from './PageShell'
import styles from './CompanyDossierPage.module.css'

export interface CompanyDossierPageProps {
  dossier?: CompanyDossierContent
  onBack: () => void
  onOpenHowToPlay?: () => void
  onProceed?: () => void
  proceedLabel?: string
}

export function CompanyDossierPage({
  dossier = companyDossier,
  onBack,
  onOpenHowToPlay,
  onProceed,
  proceedLabel = 'Continue to Session',
}: CompanyDossierPageProps) {
  return (
    <PageShell
      width="default"
      journeyStep="briefing"
      meta={<Badge tone="accent">Company Dossier</Badge>}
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
      {dossier.isPlaceholderDraft && (
        <div className={styles.draftNote} role="note">
          <Icon name="info" size="sm" />
          <span>
            Draft case brief for UI &amp; flow testing. Replace in{' '}
            <code>src/pages/content/companyDossier.ts</code> once the team finalizes the TMMi v2.0
            scenario.
          </span>
        </div>
      )}

      <Panel eyebrow="Case brief" title={dossier.companyName} tone="plum" padding="lg">
        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1 className={styles.title}>{dossier.incidentTitle}</h1>
            <div className={styles.facts}>
              <Badge tone="neutral">{dossier.industry}</Badge>
              <Badge tone="info">{dossier.productName}</Badge>
              <Badge tone="neutral">{dossier.teamSize}</Badge>
            </div>
            <p className={styles.summary}>{dossier.incidentSummary}</p>
          </div>

          <aside className={styles.customerCard} aria-label="Company representative">
            <img
              src={characters.customer_neutral}
              alt="Company representative"
              className={styles.customerImg}
            />
            <p className={styles.customerRole}>{dossier.customerRepRole}</p>
          </aside>
        </div>
      </Panel>

      <Panel eyebrow="Incident context" title="Release Timeline" tone="mustard">
        <ol className={styles.timeline}>
          {dossier.timeline.map((event) => (
            <li key={event.date} className={styles.event}>
              <span className={styles.eventDate}>{event.date}</span>
              <p className={styles.eventTitle}>{event.title}</p>
              <p className={styles.eventDetail}>{event.detail}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel eyebrow="Quick reference" title="TMMi Level 2 Process Areas" tone="green">
        <ol className={styles.areas}>
          {dossier.processAreas.map((area) => (
            <li key={area.code} className={styles.area}>
              <div className={styles.areaHead}>
                <Badge tone={area.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>
                  {area.unit} · Order 0{area.orderNumber}
                </Badge>
                <Badge tone="neutral">{area.evidenceCount} cards</Badge>
              </div>
              <p className={styles.areaTitle}>
                {area.code} {area.name}
              </p>
              <p className={styles.areaPurpose}>{area.purposeSummary}</p>
              <p className={styles.areaFocus}>Audit focus: {area.focusNote}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <footer className={styles.footer}>
        <Button
          variant="secondary"
          leadingIcon={<Icon name="back" size="sm" />}
          onClick={onBack}
        >
          Back to Menu
        </Button>
        <div className={styles.footerRight}>
          {onOpenHowToPlay && (
            <Button
              variant="secondary"
              leadingIcon={<Icon name="help" size="sm" />}
              onClick={onOpenHowToPlay}
            >
              How to Play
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
