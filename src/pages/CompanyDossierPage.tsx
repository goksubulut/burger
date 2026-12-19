import { characters } from '../ui/assets'
import { Badge, Button, Icon, Panel } from '../ui/components'
import { companyDossier, type CompanyDossierContent } from './content/companyDossier'
import { PageShell } from './PageShell'
import styles from './CompanyDossierPage.module.css'

export interface CompanyDossierPageProps {
  dossier?: CompanyDossierContent
  onBack: () => void
  onGoHome?: () => void
  onOpenHowToPlay?: () => void
  onProceed?: () => void
  proceedLabel?: string
}

export function CompanyDossierPage({
  dossier = companyDossier,
  onBack,
  onGoHome,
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
          <Button
            variant="secondary"
            size="sm"
            disabled
            aria-current="page"
            leadingIcon={<Icon name="recipe" size="sm" />}
          >
            Company Dossier
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="home" size="sm" />}
            onClick={onGoHome ?? onBack}
          >
            Main Menu
          </Button>
        </>
      }
      onGoHome={onGoHome ?? onBack}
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

      <Panel
        eyebrow="Crash course"
        title="Before Your Shift: TMMi v2.0 & TAMAR in 30 Seconds"
        tone="red"
        padding="md"
      >
        <div className={styles.primerGrid}>
          <article className={styles.primerCard}>
            <div className={styles.primerHead}>
              <Icon name="recipe" size="sm" />
              <Badge tone="k1">1 · What</Badge>
            </div>
            <h2 className={styles.primerTitle}>What is TMMi v2.0?</h2>
            <p className={styles.primerText}>
              A 5-level maturity framework showing <em>what</em> a reliable test process needs.{' '}
              <strong>Level 2 (Managed)</strong> covers <strong>6 Process Areas (2.1–2.6)</strong>{' '}
              broken into <strong>Goals (G)</strong> and <strong>Practices (P)</strong>.
            </p>
          </article>

          <article className={styles.primerCard}>
            <div className={styles.primerHead}>
              <Icon name="target" size="sm" />
              <Badge tone="k2">2 · How</Badge>
            </div>
            <h2 className={styles.primerTitle}>What is TAMAR?</h2>
            <p className={styles.primerText}>
              The assessment method: <strong>Claims ≠ Evidence</strong>. Goals are rated{' '}
              <strong>N / P / L / F</strong> by evidence-backed practice consistency (not test pass
              rates). <strong>All 6 areas must reach L or F</strong> for Level 2 — even one{' '}
              <strong>P</strong> or <strong>N</strong> keeps Level 1.
            </p>
          </article>

          <article className={styles.primerCard}>
            <div className={styles.primerHead}>
              <Icon name="checklist" size="sm" />
              <Badge tone="k3">3 · Sort</Badge>
            </div>
            <h2 className={styles.primerTitle}>How to Judge Evidence</h2>
            <ul className={styles.binGuide}>
              <li>
                <span className={`${styles.binTag} ${styles.binBurger}`}>Burger</span>
                <span>Directly proves the practice is performed.</span>
              </li>
              <li>
                <span className={`${styles.binTag} ${styles.binGrill}`}>Back to Grill</span>
                <span>Relevant to the goal, but incomplete, unapproved, or missing proof.</span>
              </li>
              <li>
                <span className={`${styles.binTag} ${styles.binDiscard}`}>Discard</span>
                <span>Unrelated to this process area or goal.</span>
              </li>
            </ul>
          </article>
        </div>
      </Panel>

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
          {onProceed && (
            <Button size="lg" leadingIcon={<Icon name="play" size="sm" />} onClick={onProceed}>
              {proceedLabel}
            </Button>
          )}
        </div>
      </footer>
    </PageShell>
  )
}
