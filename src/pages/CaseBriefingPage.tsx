import { characters } from '../ui/assets'
import { Badge, Button, Icon, Panel } from '../ui/components'
import { companyDossier } from './content/companyDossier'
import { PageShell } from './PageShell'
import styles from './CaseBriefingPage.module.css'

export interface CaseBriefingPageProps {
  onEnterKitchen: () => void
  onOpenDossier: () => void
  onGoHome: () => void
}

/** Guided shift & case briefing shown right after Pre-test and before entering Station 1. */
export function CaseBriefingPage({
  onEnterKitchen,
  onOpenDossier,
  onGoHome,
}: CaseBriefingPageProps) {
  return (
    <PageShell
      width="default"
      journeyStep="briefing"
      meta={<Badge tone="accent">Shift &amp; Case Briefing</Badge>}
      actions={
        <>
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<Icon name="recipe" size="sm" />}
            onClick={onOpenDossier}
          >
            Full Company Dossier
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="home" size="sm" />}
            onClick={onGoHome}
          >
            Main Menu
          </Button>
        </>
      }
      onGoHome={onGoHome}
    >
      <Panel eyebrow="Incident briefing" title={companyDossier.companyName} tone="plum" padding="lg">
        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <div className={styles.badges}>
              <Badge tone="info">{companyDossier.productName}</Badge>
              <Badge tone="neutral">{companyDossier.teamSize}</Badge>
            </div>
            <h1 className={styles.title}>{companyDossier.incidentTitle}</h1>
            <p className={styles.summary}>{companyDossier.incidentSummary}</p>
          </div>

          <aside className={styles.chefBox} aria-label="Head Chef welcome">
            <img
              src={characters.chef_happy}
              alt="Head Chef welcoming you to the shift"
              className={styles.chefImg}
            />
            <p className={styles.chefNote}>
              “Pre-test done, Chef! Here is what broke on Friday—now let’s inspect the 6 stations.”
            </p>
          </aside>
        </div>
      </Panel>

      <Panel eyebrow="Mon–Fri timeline" title="How the Friday Feast Incident Unfolded" tone="mustard">
        <ol className={styles.timeline}>
          {companyDossier.timeline.map((event) => (
            <li key={event.date} className={styles.event}>
              <span className={styles.eventDate}>{event.date}</span>
              <p className={styles.eventTitle}>{event.title}</p>
              <p className={styles.eventDetail}>{event.detail}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel eyebrow="Your shift mission" title="Your Role as TMMi v2.0 Level 2 Assessor" tone="green">
        <div className={styles.roleGrid}>
          <div className={styles.roleItem}>
            <Badge tone="k1">6 Sequential Stations</Badge>
            <p>
              Walk the 2D kitchen (WASD / Arrows or click) from Station 1 (2.1) through Station 6
              (2.5) to inspect all 20 company records and plate each burger layer.
            </p>
          </div>
          <div className={styles.roleItem}>
            <Badge tone="k2">TAMAR N / P / L / F</Badge>
            <p>
              Classify each record (Burger / Grill / Discard), assign a TAMAR goal rating based on
              evidence-backed practice consistency, and defend against stakeholder misconceptions.
            </p>
          </div>
          <div className={styles.roleItem}>
            <Badge tone="k3">Service Pass &amp; Audit</Badge>
            <p>
              Serve the completed Friday Feast burger at the Service Pass to unlock the final 8-item
              Audit Receipt (Post-test), Level 2 maturity verdict, and your Chef Certificate.
            </p>
          </div>
        </div>
      </Panel>

      <footer className={styles.footer}>
        <Button
          variant="secondary"
          leadingIcon={<Icon name="recipe" size="sm" />}
          onClick={onOpenDossier}
        >
          Open Full Company Dossier
        </Button>
        <Button
          size="lg"
          trailingIcon={<Icon name="play" size="sm" />}
          onClick={onEnterKitchen}
        >
          Enter the Kitchen (Start Station 1)
        </Button>
      </footer>
    </PageShell>
  )
}
