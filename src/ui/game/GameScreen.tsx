import { useState } from 'react'
import { backgrounds } from '../assets'
import { Button, Icon } from '../components'
import { useGameEngine, useGameState } from '../hooks/useGameEngine'
import type { Classification, GamePhase, GameState } from '../../types/game'
import { CookingStation } from './CookingStation'
import { CustomerPanel } from './CustomerPanel'
import { EvidenceTray } from './EvidenceTray'
import { GameHud } from './GameHud'
import { OrderTicket } from './OrderTicket'
import { PhaseStage } from './PhaseStage'
import { RecipeModal } from './RecipeModal'
import { ServicePanel, type ChecklistItem } from './ServicePanel'
import styles from './GameScreen.module.css'

const phaseOrder: GamePhase[] = ['classify', 'rate', 'defend', 'feedback', 'completed']

function countByZone(state: GameState): Record<Classification, number> {
  const counts = { burger: 0, grill: 0, trash: 0 }
  for (const c of Object.values(state.decision.classifications)) if (c) counts[c] += 1
  return counts
}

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

/** Main game screen. Reads everything from the engine; holds only view state. */
export function GameScreen() {
  const engine = useGameEngine()
  const state = useGameState()
  const [recipeOpen, setRecipeOpen] = useState(false)
  const [recipeSeenFor, setRecipeSeenFor] = useState<string | null>(null)

  const { order, phase } = state
  const total = order.evidence.length
  const classified = Object.keys(state.decision.classifications).length
  const recipeSeen = recipeSeenFor === order.orderId

  const openRecipe = () => {
    setRecipeOpen(true)
    setRecipeSeenFor(order.orderId)
  }

  return (
    <div className={styles.screen} style={{ ['--bg-image' as string]: `url(${backgrounds.restaurant})` }}>
      <div className={styles.layout}>
        <div className={styles.hud}>
          <GameHud order={order} score={state.score} />
        </div>

        <div className={styles.ticket}>
          <OrderTicket order={order} onOpenRecipe={openRecipe} />
        </div>

        <main className={styles.stage}>
          <PhaseStage phase={phase}>
            {phase === 'classify' ? (
              <CookingStation counts={countByZone(state)} />
            ) : (
              <UpcomingStep phase={phase} />
            )}
          </PhaseStage>
        </main>

        <div className={styles.side}>
          <CustomerPanel customer={state.customer} fallbackLine="Ready to review the evidence, Chef?" />

          <ServicePanel
            hints={state.hints}
            hintsAvailable={state.hints.remaining > 0 && phase !== 'feedback' && phase !== 'completed'}
            onRequestHint={() => engine.requestHint()}
            checklist={buildChecklist(state, recipeSeen)}
            action={
              phase === 'classify' ? (
                <>
                  <Button
                    size="lg"
                    fullWidth
                    disabled={!state.canConfirmClassification}
                    onClick={() => engine.confirmClassification()}
                  >
                    Confirm Classification
                  </Button>
                  {!state.canConfirmClassification && (
                    <p className={styles.actionHint}>
                      Classify all {total} cards to continue
                    </p>
                  )}
                </>
              ) : phase === 'feedback' ? (
                <Button size="lg" fullWidth onClick={() => engine.nextOrder()}>
                  Next Order
                </Button>
              ) : undefined
            }
          />
        </div>

        <div className={styles.tray}>
          <EvidenceTray
            evidence={order.evidence}
            classifiedCount={classified}
            placements={state.decision.classifications}
          />
        </div>
      </div>

      <RecipeModal order={order} open={recipeOpen} onClose={() => setRecipeOpen(false)} />
    </div>
  )
}

const upcoming: Partial<Record<GamePhase, string>> = {
  rate: 'The rating panel is plated in Phase 6.',
  defend: 'The customer dialogue is plated in Phase 7.',
  feedback: 'The expert feedback view is plated in Phase 8.',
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
