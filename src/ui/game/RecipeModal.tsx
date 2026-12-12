import { Button, Modal } from '../components'
import type { OrderView } from '../../types/game'
import styles from './RecipeModal.module.css'

export interface RecipeModalProps {
  order: OrderView
  open: boolean
  onClose: () => void
}

/** Recipe can be reopened at any time during an order. Full RecipeCard comes in Phase 3. */
export function RecipeModal({ order, open, onClose }: RecipeModalProps) {
  const { recipe } = order
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Recipe card"
      title={order.processArea}
      size="lg"
      footer={<Button onClick={onClose}>Back to the kitchen</Button>}
    >
      <div className={styles.recipe}>
        <section>
          <h3>Process area</h3>
          <p>{recipe.processAreaDescription}</p>
        </section>
        <section>
          <h3>Goal</h3>
          <p>{recipe.goalDescription}</p>
        </section>
        <section>
          <h3>Key concepts</h3>
          <ul>
            {recipe.keyConcepts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  )
}
