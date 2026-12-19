import { AnimatePresence, motion, type Transition } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { ingredients as art, type IngredientName } from '../../assets'
import { BUN_BOTTOM, BUN_TOP, layerIngredient, layerSpecs, stackHeight } from './layers'
import styles from './Burger.module.css'

export interface BurgerLayer {
  /** Evidence id. */
  id: string
  ingredient: string
}

export interface BurgerProps {
  /** Bottom to top, in the order the player added them. */
  layers: BurgerLayer[]
  /** A card is hovering over the zone: lift the lid in anticipation. */
  open?: boolean
  /** Changing it serves the current burger and brings a fresh plate (new order). */
  resetKey?: string
  /** Upper bound for burger width in pixels (defaults to 190). */
  maxWidth?: number
}

const stackSpring: Transition = { type: 'spring', stiffness: 520, damping: 26, mass: 0.9 }
const lidSpring: Transition = { type: 'spring', stiffness: 380, damping: 14, mass: 0.8 }

/**
 * Visual burger built from the player's "Add to Burger" cards.
 * Purely decorative and identical for right and wrong choices: no hint before confirming.
 */
export function Burger({ layers, open = false, resetKey = 'burger', maxWidth = 190 }: BurgerProps) {
  const frame = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const el = frame.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setBox({ width, height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const foods = layers.map((l) => layerIngredient(l.ingredient, l.id))
  // Burger width: fill the zone, but shrink so the whole stack always fits (never overflows).
  const ideal = Math.min(box.width * 0.78, maxWidth)
  const fit = box.height > 0 ? box.height / stackHeight(foods) : ideal
  const w = Math.max(48, Math.min(ideal, fit))

  return (
    <div ref={frame} className={styles.frame} aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={resetKey}
          className={styles.burger}
          style={{ ['--w' as string]: `${w}px` }}
          initial={{ x: -w * 1.4, opacity: 0, rotate: -6 }}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          exit={{ x: w * 1.6, opacity: 0, rotate: 8, transition: { duration: 0.45, ease: [0.55, 0, 0.75, 0.2] } }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        >
          <motion.div
            className={styles.lid}
            layout="position"
            transition={{ layout: lidSpring, default: lidSpring }}
            animate={open ? { y: -0.28 * w, rotate: -9, x: -0.06 * w } : { y: 0, rotate: 0, x: 0 }}
          >
            <Piece name="bun_top" width={BUN_TOP.width} step={BUN_TOP.step} />
          </motion.div>

          <div className={styles.stack}>
            <AnimatePresence mode="popLayout" initial={false}>
              {[...layers].reverse().map((layer, i) => {
                const food = foods[layers.length - 1 - i]
                return <Layer key={layer.id} id={layer.id} food={food} w={w} />
              })}
            </AnimatePresence>
          </div>

          <motion.div layout="position" transition={{ layout: stackSpring }} className={styles.base}>
            <Piece name="bun_bottom" width={BUN_BOTTOM.width} step={BUN_BOTTOM.step} />
          </motion.div>

          <motion.div
            className={styles.shadow}
            animate={{ scaleX: 1 + Math.min(layers.length, 6) * 0.03, opacity: 0.2 + Math.min(layers.length, 6) * 0.02 }}
            transition={stackSpring}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Piece({ name, width, step }: { name: IngredientName; width: number; step: number }) {
  return (
    <div className={styles.slot} style={{ height: `calc(var(--w) * ${step})` }}>
      <img src={art[name]} alt="" draggable={false} style={{ width: `calc(var(--w) * ${width})` }} />
    </div>
  )
}

/** Deterministic tilt per card so the landing looks hand-placed, not random on every render. */
function tilt(id: string) {
  let h = 0
  for (const ch of id) h = (h * 33 + ch.charCodeAt(0)) >>> 0
  return ((h % 13) - 6) * 1.4
}

function Layer({ id, food, w }: { id: string; food: IngredientName; w: number }) {
  const spec = layerSpecs[food] ?? { width: 0.9, step: 0.14 }
  const t = tilt(id)
  return (
    <motion.div
      layout="position"
      className={styles.layer}
      data-layer={food}
      initial={{ y: -w * 1.5, opacity: 0, rotate: t * 2.5, scaleY: 1, scaleX: 1 }}
      animate={{
        y: 0,
        opacity: 1,
        rotate: [t * 2.5, t * 0.6, 0],
        scaleY: [1, 1, 0.78, 1.08, 0.97, 1],
        scaleX: [1, 1, 1.1, 0.96, 1.01, 1],
      }}
      exit={{
        x: (t >= 0 ? 1 : -1) * w * 1.3,
        y: -w * 0.55,
        rotate: (t >= 0 ? 1 : -1) * 38,
        opacity: 0,
        transition: { duration: 0.42, ease: [0.4, 0, 0.9, 0.5] },
      }}
      transition={{
        layout: stackSpring,
        y: { type: 'spring', stiffness: 300, damping: 19, mass: 1.1 },
        opacity: { duration: 0.12 },
        rotate: { duration: 0.6, times: [0, 0.55, 1], ease: 'easeOut' },
        scaleY: { duration: 0.75, times: [0, 0.32, 0.46, 0.62, 0.8, 1], ease: 'easeOut' },
        scaleX: { duration: 0.75, times: [0, 0.32, 0.46, 0.62, 0.8, 1], ease: 'easeOut' },
      }}
    >
      <Piece name={food} width={spec.width} step={spec.step} />
      <Crumbs w={w} seed={id} />
    </motion.div>
  )
}

const crumbColors = ['#f3d9a4', '#e9b86a', '#fff3d6', '#c98d4a']

/** A small burst of sesame crumbs when a layer lands. */
function Crumbs({ w, seed }: { w: number; seed: string }) {
  let h = 0
  for (const ch of seed) h = (h * 17 + ch.charCodeAt(0)) >>> 0
  const pieces = Array.from({ length: 9 }, (_, i) => {
    const r = ((h >> (i % 16)) & 7) / 7
    const dir = i % 2 === 0 ? 1 : -1
    return {
      x: dir * (0.18 + r * 0.42) * w,
      peak: -(0.12 + ((i * 7 + h) % 5) * 0.05) * w,
      size: 3 + ((i + h) % 3),
      color: crumbColors[(i + h) % crumbColors.length],
      delay: 0.3 + (i % 3) * 0.02,
    }
  })
  return (
    <div className={styles.crumbs}>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className={styles.crumb}
          style={{ width: p.size * 1.6, height: p.size, background: p.color }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.peak, w * 0.28], opacity: [0, 1, 0], rotate: p.x > 0 ? 160 : -160 }}
          transition={{ duration: 0.7, delay: p.delay, ease: 'easeOut', y: { duration: 0.7, delay: p.delay, times: [0, 0.35, 1], ease: ['easeOut', 'easeIn'] } }}
        />
      ))}
    </div>
  )
}
