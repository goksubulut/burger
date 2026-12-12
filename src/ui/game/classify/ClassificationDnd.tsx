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
  type DropAnimationFunction,
} from '@dnd-kit/core'
import { motion } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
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
  const [overTarget, setOverTarget] = useState(false)
  const overRef = useRef(false)
  const setOver = (v: boolean) => {
    overRef.current = v
    setOverTarget(v)
  }

  // Dropped on a target: the card folds into the station (the zone animates the landing).
  // Dropped anywhere else: it glides back to where it came from.
  const dropAnimation: DropAnimationFunction = async ({ dragOverlay, transform }) => {
    const from = `translate3d(${transform.x}px, ${transform.y}px, 0)`
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const keyframes = overRef.current
      ? [
          { transform: from, opacity: 1 },
          { transform: `translate3d(${transform.x}px, ${transform.y + 24}px, 0) scale(0.6)`, opacity: 0 },
        ]
      : [{ transform: from }, { transform: 'translate3d(0, 0, 0)' }]
    await dragOverlay.node.animate(keyframes, {
      duration: reduce ? 0 : overRef.current ? 160 : 320,
      easing: overRef.current ? 'cubic-bezier(0.55, 0, 1, 0.45)' : 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    }).finished
  }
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
      sensors={sensors}
      accessibility={{ announcements }}
      onDragStart={(e: DragStartEvent) => {
        if (disabled) return
        setActiveId(String(e.active.id))
      }}
      onDragOver={(e) => {
        if (disabled) return
        setOver(Boolean(parseTarget(e.over?.id)))
      }}
      onDragCancel={() => {
        setActiveId(null)
        setOver(false)
      }}
      onDragEnd={(e: DragEndEvent) => {
        setActiveId(null)
        if (disabled) return
        const target = parseTarget(e.over?.id)
        if (target) onDrop(String(e.active.id), target)
        // keep overRef until the drop animation has read it
        setTimeout(() => setOver(false), 0)
      }}
    >
      {children}
      <DragOverlay dropAnimation={dropAnimation}>
        {active ? (
          <motion.div
            className={styles.overlay}
            initial={{ scale: 1, rotate: 0 }}
            animate={overTarget ? { scale: 0.5, rotate: -4, opacity: 0.92 } : { scale: 1.03, rotate: -2, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            <EvidenceCard card={active} state="dragging" />
          </motion.div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
