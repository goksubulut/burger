import { Button, Modal } from '../components'
import { RecipeCard } from '../cards'
import type { OrderView } from '../../types/game'

export interface RecipeModalProps {
  order: OrderView
  open: boolean
  onClose: () => void
}

/** Recipe can be reopened at any time during an order. */
export function RecipeModal({ order, open, onClose }: RecipeModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Recipe card"
      title={order.processArea}
      size="md"
      footer={<Button onClick={onClose}>Back to the kitchen</Button>}
    >
      <RecipeCard processArea={order.unit} recipe={order.recipe} defaultExpanded />
    </Modal>
  )
}
