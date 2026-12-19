import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { backgrounds } from '../assets'
import { Button, Icon, Modal } from '../components'
import { EvidenceCard } from '../cards'
import { useGameEngine, useGameState } from '../hooks/useGameEngine'
import type {
  Classification,
  EvidenceCardData,
  GamePhase,
  GameState,
  GoalRating,
  Defense,
} from '../../types/game'
import { ClassificationDnd } from './classify/ClassificationDnd'
import type { DropTarget } from './classify/ids'
import { DraggableEvidence } from './classify/DraggableEvidence'
import { MissingInfoDialog } from './classify/MissingInfoDialog'
import { CookingStation } from './CookingStation'
import { CustomerPanel } from './CustomerPanel'
import { EvidenceTray } from './EvidenceTray'
import { GameHud } from './GameHud'
import { OrderTicket } from './OrderTicket'
import { PhaseStage } from './PhaseStage'
import { RecipeModal } from './RecipeModal'
import { RatingPanel } from './rating/RatingPanel'
import { DialoguePanel } from './dialogue/DialoguePanel'
import { FeedbackView } from './feedback/FeedbackView'
import { HintPopup } from './hint/HintPopup'
import { ServicePanel, type ChecklistItem } from './ServicePanel'
import motionStyles from './motion/motion.module.css'
import styles from './GameScreen.module.css'

const phaseOrder: GamePhase[] = ['classify', 'rate', 'defend', 'feedback', 'completed']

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

const shortcutZones: Record<string, Classification> = { '1': 'burger', '2': 'grill', '3': 'trash' }

function buildChecklist(state: GameState, recipeSeen: boolean): ChecklistItem[] {
  const at = phaseOrder.indexOf(state.phase)
  const items = [
    { label: 'Review order and recipe', done: recipeSeen || at > 0 },
    { label: 'Classify all evidence', done: state.canConfirmClassification || at > 0 },
    { label: 'Rate the goal', done: at > 1 },
    { label: 'Answer the customer', done: at > 2 },
    { label: 'Read expert feedback', done: at > 3 },
  ]
  const current = items.findIndex((i) => !i.done)
  return items.map((item, i) => ({ ...item, current: i === current }))
}

export interface GameScreenProps {
  onOpenSettings?: () => void
  /** Optional coaching line shown under the current checklist step. */
  coachTip?: { text: string; onDismiss?: () => void }
  /** Optional top journey strip rendered above the HUD. */
  topStrip?: ReactNode
  /** Optional dismissible Order 1 Quick Guide banner showing the 3-step station loop. */
  quickGuide?: { onDismiss: () => void }
}

/** Main game screen. Reads everything from the engine; holds only view state. */
export function GameScreen({ onOpenSettings, coachTip, topStrip, quickGuide }: GameScreenProps = {}) {
  const engine = useGameEngine()
  const state = useGameState()
  const [recipeOpen, setRecipeOpen] = useState(false)
  const [recipeSeenFor, setRecipeSeenFor] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [missingFor, setMissingFor] = useState<string | null>(null)
  const [inspectedCard, setInspectedCard] = useState<EvidenceCardData | null>(null)
  const [hintOpenFor, setHintOpenFor] = useState<string | null>(null)
  const [defenseDraft, setDefenseDraft] = useState<{ orderId: string; value: Partial<Defense> } | null>(null)
  const [ratingDraft, setRatingDraft] = useState<{ orderId: string; value: GoalRating } | null>(null)

  const { order, phase } = state
  const total = order.evidence.length
  const classified = Object.keys(state.decision.classifications).length
  const recipeSeen = recipeSeenFor === order.orderId
  const defense = defenseDraft?.orderId === order.orderId ? defenseDraft.value : {}
  const defenseReady = !!defense.evidenceId && !!defense.justificationId
  const rating = ratingDraft?.orderId === order.orderId ? ratingDraft.value : undefined

  const sorting = phase === 'classify'
  const placements = state.decision.classifications
  const selectedCard = sorting
    ? order.evidence.find((e) => e.id === selectedId && !placements[e.id])
    : undefined

  const place = (evidenceId: string, target: DropTarget) => {
    if (target === 'tray') {
      engine.unclassify(evidenceId)
    } else {
      engine.classify(evidenceId, target)
      if (target === 'grill' && !engine.getState().decision.missingInfo[evidenceId]) setMissingFor(evidenceId)
    }
    setSelectedId(null)
  }

  // Keyboard shortcuts while a card is selected: 1/2/3 place it, Escape clears.
  useEffect(() => {
    if (!selectedCard || missingFor) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') setSelectedId(null)
      const zone = shortcutZones[e.key]
      if (zone) {
        e.preventDefault()
        place(selectedCard.id, zone)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const closeHint = useCallback(() => setHintOpenFor(null), [])

  const openRecipe = () => {
    setRecipeOpen(true)
    setRecipeSeenFor(order.orderId)
  }

  return (
    <div className={styles.screen} style={{ ['--bg-image' as string]: `url(${backgrounds.restaurant})` }}>
      <ClassificationDnd evidence={order.evidence} onDrop={place} disabled={!sorting}>
        <main className={styles.layout}>
          <div className={styles.hud}>
            <GameHud
              order={order}
              score={state.score}
              phase={phase}
              topStrip={topStrip}
              onOpenSettings={onOpenSettings}
            />
            {quickGuide && (
              <div className={styles.quickGuide} role="region" aria-label="Station quick guide">
                <span className={styles.quickGuideBadge}>Quick Guide</span>
                <p className={styles.quickGuideText}>
                  1. Classify each evidence card below (Burger / Grill / Discard) → 2. Rate the
                  goal (N/P/L/F) → 3. Defend your rating against the stakeholder
                </p>
                <button
                  type="button"
                  className={styles.quickGuideDismiss}
                  aria-label="Dismiss quick guide"
                  onClick={quickGuide.onDismiss}
                >
                  ×
                </button>
              </div>
            )}
          </div>

          <div className={styles.ticket}>
            <OrderTicket order={order} onOpenRecipe={openRecipe} />
          </div>

          <section className={styles.stage} aria-label="Cooking station">
            <PhaseStage phase={phase}>
              {phase === 'classify' ? (
                <CookingStation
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
              ) : phase === 'rate' ? (
                <RatingPanel
                  options={state.ratingOptions}
                  value={rating}
                  onChange={(value) => setRatingDraft({ orderId: order.orderId, value })}
                  counts={countByZone(state)}
                />
              ) : phase === 'defend' && state.objection ? (
                <DialoguePanel
                  objection={state.objection}
                  value={defense}
                  onChange={(value) => setDefenseDraft({ orderId: order.orderId, value })}
                />
              ) : phase === 'feedback' && state.feedback ? (
                <FeedbackView
                  key={order.orderId}
                  feedback={state.feedback}
                  objection={state.objection}
                  order={order}
                />
              ) : (
                <UpcomingStep phase={phase} />
              )}
            </PhaseStage>
          </section>

          <div className={styles.side}>
            <CustomerPanel
              customer={state.customer}
              fallbackLine="Ready to review the evidence, Chef?"
              listening={phase === 'defend'}
            />

            <HintPopup
              hint={state.hints.current}
              open={hintOpenFor === order.orderId && phase !== 'feedback' && phase !== 'completed'}
              onClose={closeHint}
            />

            <ServicePanel
              hints={state.hints}
              hintsAvailable={phase !== 'feedback' && phase !== 'completed'}
              onRequestHint={() => {
                engine.requestHint()
                setHintOpenFor(order.orderId)
              }}
              onShowHint={() => setHintOpenFor(order.orderId)}
              checklist={buildChecklist(state, recipeSeen)}
              tip={coachTip}
              action={
                phase === 'classify' ? (
                  <>
                    <Ready on={state.canConfirmClassification}>
                      <Button
                        size="lg"
                        fullWidth
                        disabled={!state.canConfirmClassification}
                        onClick={() => engine.confirmClassification()}
                      >
                        Confirm Classification
                      </Button>
                    </Ready>
                    {!state.canConfirmClassification && (
                      <p className={styles.actionHint}>
                        {classified < total
                          ? `Classify all ${total} cards to continue`
                          : 'Choose what is missing for each card on the grill'}
                      </p>
                    )}
                  </>
                ) : phase === 'rate' ? (
                  <>
                    <Ready on={!!rating}>
                      <Button
                        size="lg"
                        fullWidth
                        disabled={!rating}
                        onClick={() => rating && engine.submitRating(rating)}
                      >
                        Confirm Rating
                      </Button>
                    </Ready>
                    {!rating && <p className={styles.actionHint}>Choose a rating to continue</p>}
                  </>
                ) : phase === 'defend' ? (
                  <>
                    <Ready on={defenseReady}>
                      <Button
                        size="lg"
                        fullWidth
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
                    </Ready>
                    {!defenseReady && <p className={styles.actionHint}>Pick a record and a reasoning</p>}
                  </>
                ) : phase === 'feedback' ? (
                  <Ready on>
                    <Button size="lg" fullWidth onClick={() => engine.nextOrder()}>
                      Next Order
                    </Button>
                  </Ready>
                ) : undefined
              }
            />
          </div>

          <div className={styles.tray} data-sorted={!sorting || undefined}>
            <EvidenceTray
              cards={sorting ? order.evidence.filter((e) => !placements[e.id]) : order.evidence}
              total={total}
              classifiedCount={classified}
              droppable={sorting}
              dealKey={order.orderId}
              renderCard={(card) =>
                sorting ? (
                  <DraggableEvidence
                    card={card}
                    selected={selectedId === card.id}
                    onSelect={(c) => setSelectedId((cur) => (cur === c.id ? null : c.id))}
                    onInspect={setInspectedCard}
                  />
                ) : (
                  <EvidenceCard
                    card={card}
                    variant="mini"
                    state="classified"
                    placedIn={placements[card.id]}
                    onInspect={setInspectedCard}
                  />
                )
              }
            />
          </div>
        </main>
      </ClassificationDnd>

      <RecipeModal order={order} open={recipeOpen} onClose={() => setRecipeOpen(false)} />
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
        eyebrow={inspectedCard ? `Evidence ${inspectedCard.id} · ${inspectedCard.documentType}` : undefined}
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
  )
}

const upcoming: Partial<Record<GamePhase, string>> = {
  completed: 'Results are handled by the results screen.',
}

/** Calm placeholder for steps that later phases implement. */
function UpcomingStep({ phase }: { phase: GamePhase }) {
  return (
    <div className={styles.upcoming}>
      <Icon name="timer" size={56} />
      <p>{upcoming[phase]}</p>
    </div>
  )
}

/** Wraps a primary action; it glows once when it becomes available. */
function Ready({ on, children }: { on: boolean; children: ReactNode }) {
  return <div className={on ? motionStyles.ready : undefined}>{children}</div>
}
