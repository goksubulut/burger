import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useState, type ReactNode } from 'react'
import { EvidenceCard } from '../../cards'
import { classificationLabel } from '../../cards/labels'
import type { EvidenceCardData } from '../../../types/game'
import { parseTarget, type DropTarget } from './ids'
import styles from './classify.module.css'

const targetName = (t: DropTarget | null) => (t === 'tray' ? 'the evidence tray' : t ? classificationLabel[t] : 'nowhere')

export interface ClassificationDndProps {
  evidence: EvidenceCardData[]
  /** Called when a card is dropped on a zone or back on the tray. */
  onDrop: (evidenceId: string, target: DropTarget) => void
  disabled?: boolean
  children: ReactNode
}

/**
 * Drag & drop for evidence cards (mouse and touch). Keyboard users use select → zone.
 * Dropping outside a target does nothing: the card animates back to where it was.
 */
export function ClassificationDnd({ evidence, onDrop, disabled, children }: ClassificationDndProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
  )
  const title = (id: string | number) => evidence.find((e) => e.id === id)?.title ?? String(id)

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up evidence ${title(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `Evidence ${title(active.id)} is over ${targetName(parseTarget(over.id))}.` : `Evidence ${title(active.id)} is not over a station.`,
    onDragEnd: ({ active, over }) =>
      over ? `Evidence ${title(active.id)} was placed in ${targetName(parseTarget(over.id))}.` : `Evidence ${title(active.id)} returned to its place.`,
    onDragCancel: ({ active }) => `Moving evidence ${title(active.id)} was cancelled.`,
  }

  const active = evidence.find((e) => e.id === activeId)

  return (
    <DndContext
      sensors={disabled ? [] : sensors}
      accessibility={{ announcements }}
      onDragStart={(e: DragStartEvent) => setActiveId(String(e.active.id))}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={(e: DragEndEvent) => {
        setActiveId(null)
        const target = parseTarget(e.over?.id)
        if (target) onDrop(String(e.active.id), target)
      }}
    >
      {children}
      <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {active ? <EvidenceCard card={active} state="dragging" className={styles.overlay} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
