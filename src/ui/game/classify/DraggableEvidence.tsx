import { useDraggable } from '@dnd-kit/core'
import { EvidenceCard, InspectButton } from '../../cards'
import type { EvidenceCardData } from '../../../types/game'
import styles from './classify.module.css'

export interface DraggableEvidenceProps {
  card: EvidenceCardData
  selected: boolean
  onSelect: (card: EvidenceCardData) => void
  onInspect?: (card: EvidenceCardData) => void
}

/** Evidence card in the tray: drag it, or click / Enter to select it. */
export function DraggableEvidence({ card, selected, onSelect, onInspect }: DraggableEvidenceProps) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: card.id })
  // Keyboard users classify with select → zone (or keys 1–3), so dnd-kit's keydown is not used.
  const { onKeyDown: _ignored, ...pointerListeners } = listeners ?? {}
  void _ignored
  return (
    <div ref={setNodeRef} className={styles.draggable} data-dragging={isDragging || undefined}>
      <EvidenceCard
        card={card}
        state={selected ? 'selected' : 'idle'}
        onSelect={onSelect}
        onInspect={onInspect}
        {...pointerListeners}
        aria-roledescription={attributes['aria-roledescription']}
        aria-describedby="tk-classify-help"
      />
      {onInspect && <InspectButton card={card} onInspect={onInspect} />}
    </div>
  )
}
