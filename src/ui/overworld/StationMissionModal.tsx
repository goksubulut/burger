import { useCallback, useEffect, useId, useState } from 'react'
import type {
  Classification,
  Defense,
  EvidenceCardData,
  GamePhase,
  GameState,
  GoalRating,
} from '../../types/game'
import { EvidenceCard } from '../cards'
import { characters } from '../assets'
import { Badge, Button, Icon, Modal } from '../components'
import { CookingStation } from '../game/CookingStation'
import { CustomerPanel } from '../game/CustomerPanel'
import { EvidenceTray } from '../game/EvidenceTray'
import { RecipeModal } from '../game/RecipeModal'
import { ClassificationDnd } from '../game/classify/ClassificationDnd'
import { DraggableEvidence } from '../game/classify/DraggableEvidence'
import { MissingInfoDialog } from '../game/classify/MissingInfoDialog'
import type { DropTarget } from '../game/classify/ids'
import { DialoguePanel } from '../game/dialogue/DialoguePanel'
import { FeedbackView } from '../game/feedback/FeedbackView'
import { RatingPanel } from '../game/rating/RatingPanel'
import { StationThemeProvider } from '../game/StationThemeProvider'
import { getStationTheme } from '../game/stationTheme'
import { useGameEngine, useGameState } from '../hooks/useGameEngine'
import type { OrderResultSummary } from '../../storage/types'
import { kitchenArt, stationCustomer } from './art'
import type { OverworldStation } from './kitchenMap'
import { StationVerdict } from './StationVerdict'
import styles from './StationMissionModal.module.css'

export interface StationMissionModalProps {
  open: boolean
  station: OverworldStation
  onClose: () => void
  quickGuide?: { onDismiss: () => void }
  coachTip?: { text: string; onDismiss?: () => void }
  /** Finished orders, for the perfect-order (flambé) streak. */
  completedOrders?: readonly OrderResultSummary[]
}

const MODAL_STEPS: readonly { phase: GamePhase; label: string }[] = [
  { phase: 'classify', label: '1. Classify' },
  { phase: 'rate', label: '2. Rate' },
  { phase: 'defend', label: '3. Defend' },
  { phase: 'feedback', label: '4. Feedback' },
]

const HINT_STAGE_LABELS: Partial<Record<GamePhase, string>> = {
  classify: 'Stage 1 · Classify Evidence',
  rate: 'Stage 2 · TAMAR Goal Rating',
  defend: 'Stage 3 · Defend Decision',
}

const shortcutZones: Record<string, Classification> = { '1': 'burger', '2': 'grill', '3': 'trash' }

function placedByZone(state: GameState): Record<Classification, EvidenceCardData[]> {
  const placed: Record<Classification, EvidenceCardData[]> = { burger: [], grill: [], trash: [] }
  for (const card of state.order.evidence) {
    const c = state.decision.classifications[card.id]
    if (c) placed[c].push(card)
  }
  return placed
}

function countByZone(state: GameState): Record<Classification, number> {
  const counts: Record<Classification, number> = { burger: 0, grill: 0, trash: 0 }
  for (const c of Object.values(state.decision.classifications)) if (c) counts[c] += 1
  return counts
}

function perfectStreak(
  feedback: NonNullable<GameState['feedback']>,
  orderNumber: number,
  completed: readonly OrderResultSummary[],
): number {
  if (!feedback.rating.isCorrect || !feedback.objection.isCorrect) return 0
  const byNumber = new Map(completed.map((o) => [o.orderNumber, o]))
  let streak = 1
  for (let n = orderNumber - 1; n >= 1; n -= 1) {
    const prev = byNumber.get(n)
    if (!prev || !prev.ratingCorrect || !prev.defenseCorrect) break
    streak += 1
  }
  return streak
}

/** Spacious full-focus modal hosting the 4-step TMMi order mission for the active station. */
export function StationMissionModal({
  open,
  station,
  onClose,
  quickGuide,
  coachTip,
  completedOrders = [],
}: StationMissionModalProps) {
  const engine = useGameEngine()
  const state = useGameState()
  const titleId = useId()

  const [recipeOpen, setRecipeOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [missingFor, setMissingFor] = useState<string | null>(null)
  const [inspectedCard, setInspectedCard] = useState<EvidenceCardData | null>(null)
  const [hintUnlockedOrderId, setHintUnlockedOrderId] = useState<string | null>(null)
  const [hintModalOpen, setHintModalOpen] = useState(false)
  const [defenseDraft, setDefenseDraft] = useState<{
    orderId: string
    value: Partial<Defense>
  } | null>(null)
  const [ratingDraft, setRatingDraft] = useState<{ orderId: string; value: GoalRating } | null>(null)

  const { order, phase } = state
  const total = order.evidence.length
  const placements = state.decision.classifications
  const classified = Object.keys(placements).length
  const sorting = phase === 'classify'
  const selectedCard = sorting
    ? order.evidence.find((e) => e.id === selectedId && !placements[e.id])
    : undefined

  const defense = defenseDraft?.orderId === order.orderId ? defenseDraft.value : {}
  const defenseReady = Boolean(defense.evidenceId && defense.justificationId)
  const rating = ratingDraft?.orderId === order.orderId ? ratingDraft.value : undefined

  const place = useCallback(
    (evidenceId: string, target: DropTarget) => {
      if (target === 'tray') {
        engine.unclassify(evidenceId)
      } else {
        engine.classify(evidenceId, target)
        if (target === 'grill' && !engine.getState().decision.missingInfo[evidenceId]) {
          setMissingFor(evidenceId)
        }
      }
      setSelectedId(null)
    },
    [engine],
  )

  useEffect(() => {
    if (!open || !selectedCard || missingFor || recipeOpen || inspectedCard) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') {
        setSelectedId(null)
        return
      }
      const zone = shortcutZones[e.key]
      if (zone) {
        e.preventDefault()
        place(selectedCard.id, zone)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, selectedCard, missingFor, recipeOpen, inspectedCard, place])

  useEffect(() => {
    if (!open || selectedCard || missingFor || recipeOpen || inspectedCard || hintModalOpen) return
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [open, selectedCard, missingFor, recipeOpen, inspectedCard, hintModalOpen, onClose])

  if (!open || phase === 'completed') return null

  const activeStepIndex = MODAL_STEPS.findIndex((s) => s.phase === phase)
  const hintsAvailable = phase !== 'feedback'
  const unlockedForOrder = hintUnlockedOrderId === order.orderId || Boolean(state.hints.current)
  const isHintShownForStep = hintsAvailable && Boolean(state.hints.current)
  const canAskStepHint =
    hintsAvailable && !isHintShownForStep && (state.hints.remaining > 0 || unlockedForOrder)
  const isFinalStation = order.number >= order.total
  const goalCriteria = order.recipe.keyConcepts
    .filter((item) => !item.startsWith('Other goals:') && !item.startsWith('Practices:'))
    .slice(0, 3)
  const briefItems = goalCriteria.length > 0 ? goalCriteria : [order.recipe.goalDescription]

  return (
    <StationThemeProvider theme={getStationTheme(station.number)} evidence={order.evidence}>
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={styles.modal}
      >
        <header className={styles.header}>
          <article
            className={styles.missionMeta}
            aria-label={`Order ${order.number} of ${order.total}`}
          >
            <div className={styles.badgeRow}>
              <Badge tone={order.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>
                Station {station.number} · {order.unit}
              </Badge>
              <Badge tone="accent">{station.stationName}</Badge>
              <span className={styles.processArea}>{order.processArea}</span>
            </div>
            <h2 id={titleId} className={styles.title}>
              {order.goal}
            </h2>
            <p className={styles.desc}>{order.description}</p>
          </article>

          <div className={styles.headerActions}>
            <ol className={styles.stepPills} aria-label="Order steps">
              {MODAL_STEPS.map((step, i) => {
                const status =
                  i < activeStepIndex ? 'done' : i === activeStepIndex ? 'active' : 'upcoming'
                return (
                  <li key={step.phase} className={styles.stepPill} data-status={status}>
                    {step.label}
                  </li>
                )
              })}
            </ol>

            <div className={styles.toolButtons}>
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<Icon name="recipe" size="sm" />}
                onClick={() => setRecipeOpen(true)}
              >
                Recipe Card
              </Button>
              {isHintShownForStep ? (
                <Button
                  variant="hint"
                  size="sm"
                  leadingIcon={<Icon name="chef_hat" size="sm" />}
                  onClick={() => setHintModalOpen(true)}
                >
                  View Hint
                </Button>
              ) : (
                <Button
                  variant="hint"
                  size="sm"
                  disabled={!canAskStepHint}
                  leadingIcon={<Icon name="chef_hat" size="sm" />}
                  onClick={() => {
                    setHintUnlockedOrderId(order.orderId)
                    engine.requestHint()
                    setHintModalOpen(true)
                  }}
                >
                  {unlockedForOrder
                    ? 'Stage Hint (Included)'
                    : `Ask Hint (${state.hints.remaining}/${state.hints.total})`}
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={<Icon name="back" size="sm" />}
                onClick={onClose}
              >
                Kitchen
              </Button>
            </div>
          </div>
        </header>

        <div className={styles.body}>
          {!coachTip && quickGuide && (
            <div className={styles.quickGuide} role="region" aria-label="Station quick guide">
              <span className={styles.quickGuideBadge}>Quick Guide</span>
              <p className={styles.quickGuideText}>
                1. Classify each evidence card below (Burger / Grill / Discard) → 2. Rate the goal
                (N/P/L/F) → 3. Defend your rating against the stakeholder
              </p>
              <button
                type="button"
                className={styles.dismissBtn}
                aria-label="Dismiss quick guide"
                onClick={quickGuide.onDismiss}
              >
                ×
              </button>
            </div>
          )}

          {coachTip && (
            <p className={styles.coachTip} role="note" aria-label="Chef’s tip">
              <span>
                <strong>Tip:</strong> {coachTip.text}
              </span>
              {coachTip.onDismiss && (
                <button
                  type="button"
                  className={styles.dismissBtn}
                  aria-label="Dismiss tip"
                  onClick={coachTip.onDismiss}
                >
                  ×
                </button>
              )}
            </p>
          )}

          {phase === 'classify' && (
            <ClassificationDnd evidence={order.evidence} onDrop={place} disabled={!sorting}>
              <div className={styles.classifyLayout}>
                <section className={styles.goalBrief} aria-label="What this goal requires">
                  <div className={styles.goalBriefHead}>
                    <Icon name="recipe" size="sm" />
                    <span className={styles.goalBriefTitle}>What This Goal Requires</span>
                    <span className={styles.goalBriefNote}>
                      Check these TMMi v2.0 criteria before sorting (open Recipe Card for full
                      details)
                    </span>
                  </div>
                  <ul className={styles.goalBriefList}>
                    {briefItems.map((item) => (
                      <li key={item} className={styles.goalBriefItem}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>

                <CookingStation
                  compact
                  orderKey={order.orderId}
                  placed={placedByZone(state)}
                  missingInfo={state.decision.missingInfo}
                  missingInfoOptions={order.missingInfoOptions}
                  selectedCard={selectedCard}
                  onPlaceSelected={(zone) => selectedCard && place(selectedCard.id, zone)}
                  onReturn={(id) => place(id, 'tray')}
                  onEditMissingInfo={setMissingFor}
                  onInspect={setInspectedCard}
                />

                <EvidenceTray
                  cards={order.evidence.filter((e) => !placements[e.id])}
                  total={total}
                  classifiedCount={classified}
                  droppable={sorting}
                  dealKey={order.orderId}
                  renderCard={(card) => (
                    <DraggableEvidence
                      card={card}
                      selected={selectedId === card.id}
                      onSelect={(c) => setSelectedId((cur) => (cur === c.id ? null : c.id))}
                      onInspect={setInspectedCard}
                    />
                  )}
                />
              </div>
            </ClassificationDnd>
          )}

          {phase === 'rate' && (
            <div className={styles.stageBox}>
              <div className={styles.stageIntro}>
                <h3 className={styles.stageHeading}>How well is the goal achieved?</h3>
                <p className={styles.stageSub}>
                  Weigh your supporting vs. insufficient evidence, then select the TAMAR rating band.
                </p>
              </div>
              <RatingPanel
                options={state.ratingOptions}
                value={rating}
                onChange={(value) => setRatingDraft({ orderId: order.orderId, value })}
                counts={countByZone(state)}
              />
            </div>
          )}

          {phase === 'defend' && state.objection && (
            <div className={styles.defendLayout}>
              <div className={styles.defendCustomer}>
                <CustomerPanel
                  compact
                  portraitSrc={kitchenArt.customer(stationCustomer(station.number), 'skeptical')}
                  customer={state.customer}
                  fallbackLine="Ready to review the evidence, Chef?"
                  listening
                />
              </div>
              <div className={styles.stageBox}>
                <DialoguePanel
                  objection={state.objection}
                  value={defense}
                  onChange={(value) => setDefenseDraft({ orderId: order.orderId, value })}
                />
              </div>
            </div>
          )}

          {phase === 'feedback' && state.feedback && (
            <div className={styles.stageBox}>
              <StationVerdict
                key={order.orderId}
                portrait={kitchenArt.customer(
                  stationCustomer(station.number),
                  state.feedback.objection.isCorrect ? 'convinced' : 'unimpressed',
                )}
                line={state.customer.line}
                convinced={state.feedback.objection.isCorrect}
                streak={perfectStreak(state.feedback, order.number, completedOrders)}
              />
              <FeedbackView
                key={order.orderId}
                feedback={state.feedback}
                objection={state.objection}
                order={order}
              />
            </div>
          )}
        </div>

        <footer className={styles.footer}>
          <p className={styles.footerHint}>
            {phase === 'classify' && !state.canConfirmClassification
              ? classified < total
                ? `Classify all ${total} cards to continue (${classified}/${total} placed)`
                : 'Choose what is missing for each card on the grill'
              : phase === 'classify'
                ? 'All evidence classified — confirm to rate this goal.'
                : phase === 'rate' && !rating
                  ? 'Choose a TAMAR goal rating to continue.'
                  : phase === 'rate'
                    ? 'Confirm your rating to hear from the stakeholder.'
                    : phase === 'defend' && !defenseReady
                      ? 'Pick 1 concrete record and 1 matching reasoning to answer.'
                      : phase === 'defend'
                        ? 'Ready to answer the stakeholder!'
                        : 'Expand any row above to review the TMMi v2.0 rationale.'}
          </p>

          <div className={styles.footerCta}>
            {phase === 'classify' && (
              <Button
                size="lg"
                disabled={!state.canConfirmClassification}
                onClick={() => engine.confirmClassification()}
              >
                Confirm Classification
              </Button>
            )}
            {phase === 'rate' && (
              <Button
                size="lg"
                disabled={!rating}
                onClick={() => rating && engine.submitRating(rating)}
              >
                Confirm Rating
              </Button>
            )}
            {phase === 'defend' && (
              <Button
                size="lg"
                disabled={!defenseReady}
                onClick={() =>
                  defense.evidenceId &&
                  defense.justificationId &&
                  engine.submitDefense({
                    evidenceId: defense.evidenceId,
                    justificationId: defense.justificationId,
                  })
                }
              >
                Answer the Customer
              </Button>
            )}
            {phase === 'feedback' && (
              <Button
                size="lg"
                trailingIcon={<Icon name="next" size="sm" />}
                onClick={() => {
                  engine.nextOrder()
                  onClose()
                }}
              >
                {isFinalStation
                  ? 'Return to Kitchen → Serve Burger'
                  : 'Return to Kitchen → Next Station'}
              </Button>
            )}
          </div>
        </footer>
      </div>

      <RecipeModal order={order} open={recipeOpen} onClose={() => setRecipeOpen(false)} />
      <Modal
        open={hintModalOpen && isHintShownForStep && Boolean(state.hints.current)}
        onClose={() => setHintModalOpen(false)}
        eyebrow={`Chef’s Choice · ${HINT_STAGE_LABELS[phase] ?? 'Hint'}`}
        title="Chef’s Guiding Clue"
        size="sm"
        footer={
          <Button size="sm" onClick={() => setHintModalOpen(false)}>
            Got it
          </Button>
        }
      >
        <div className={styles.hintModalBody}>
          <img
            src={characters.chef_thoughtful}
            alt=""
            className={styles.hintChefImg}
          />
          <p className={styles.hintModalText}>{state.hints.current}</p>
        </div>
      </Modal>
      <MissingInfoDialog
        card={order.evidence.find((e) => e.id === missingFor) ?? null}
        options={order.missingInfoOptions}
        value={missingFor ? state.decision.missingInfo[missingFor] : undefined}
        onChoose={(optionId) => missingFor && engine.selectMissingInfo(missingFor, optionId)}
        onClose={() => setMissingFor(null)}
      />
      <Modal
        open={inspectedCard !== null}
        onClose={() => setInspectedCard(null)}
        eyebrow={
          inspectedCard ? `Evidence ${inspectedCard.id} · ${inspectedCard.documentType}` : undefined
        }
        title={inspectedCard?.title ?? ''}
        size="md"
      >
        {inspectedCard && (
          <EvidenceCard
            card={inspectedCard}
            variant="full"
            placedIn={placements[inspectedCard.id]}
          />
        )}
      </Modal>
    </div>
    </StationThemeProvider>
  )
}
