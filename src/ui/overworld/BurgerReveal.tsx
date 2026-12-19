import { motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { OrderResultSummary } from '../../storage/types'
import type { GoalRating } from '../../types/game'
import { Button, Icon } from '../components'
import { revealArt } from '../game/stationTheme'
import { BURGER_ARTBOARD, buildBurger, QUALITY_POINTS, type BurgerLayer, type LayerQuality } from './burgerQuality'
import { CUSTOMER_IDS, kitchenArt, type CustomerPose } from './art'
import styles from './BurgerReveal.module.css'

export interface BurgerRevealProps {
  open: boolean
  completedOrders: readonly OrderResultSummary[]
  score: number
  onServe: () => void
  onClose: () => void
}

const CODE: Record<GoalRating, string> = {
  'not-achieved': 'N',
  'partially-achieved': 'P',
  'largely-achieved': 'L',
  'fully-achieved': 'F',
}

const ARTBOARD = BURGER_ARTBOARD
const LAYER_START = 0.9
const LAYER_GAP = 0.42
const POSE: Record<LayerQuality, CustomerPose> = { perfect: 'happy', off: 'skeptical', ruined: 'unimpressed' }

type LayerResult = BurgerLayer

function comment(l: LayerResult): string {
  if (l.quality === 'perfect') return `${l.name} is spot on.`
  const how = l.diff > 0 ? 'overdone' : 'underdone'
  return l.quality === 'off' ? `${l.name} is a little ${how}.` : `${l.name} is badly ${how}!`
}

function why(l: LayerResult): string {
  const rated = `You rated ${CODE[l.player]}, the expert rated ${CODE[l.expert]}`
  if (l.quality === 'perfect') return `${rated}.`
  return `${rated}: ${l.diff > 0 ? 'higher' : 'lower'} than the evidence supports.`
}

/**
 * The Big Burger Reveal at the Service Pass: the six station layers drop onto the plate, each
 * cooked as well as the player's TAMAR rating matched the expert's, then the customers taste it.
 * Dialog name and buttons keep the handoff contract (Serve & Start Audit Receipt).
 */
export function BurgerReveal({ open, completedOrders, score, onServe, onClose }: BurgerRevealProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [tasted, setTasted] = useState(false)

  const burger = useMemo(() => buildBurger(completedOrders), [completedOrders])
  const { layers, quality: pct, medal } = burger
  const tasteAt = LAYER_START + layers.length * LAYER_GAP + 0.5

  // The three customers comment on the most telling layers: the worst first, ties by station order.
  const tasting = useMemo(
    () =>
      [...layers]
        .sort((a, b) => QUALITY_POINTS[a.quality] - QUALITY_POINTS[b.quality] || a.station - b.station)
        .slice(0, CUSTOMER_IDS.length),
    [layers],
  )

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(() => setTasted(true), (tasteAt + 1.1) * 1000)
    return () => {
      window.clearTimeout(id)
      setTasted(false)
    }
  }, [open, tasteAt])

  if (!open) return <dialog ref={ref} className={styles.dialog} aria-labelledby={titleId} />

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <motion.div
        className={styles.scene}
        style={{ backgroundImage: `url(${revealArt.closeup})` }}
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.spotlight} aria-hidden="true" />

        <header className={styles.head}>
          <p className={styles.eyebrow}>Service pass · All 6 stations complete</p>
          <h2 id={titleId} className={styles.title}>
            Order Up! Ready to Serve the Customer
          </h2>
          <p className={styles.sub}>
            Your <strong>Friday Feast Burger</strong>: each layer is cooked as well as your TAMAR
            rating matched the expert&apos;s.
          </p>
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            <Icon name="back" size="sm" />
          </button>
        </header>

        <div className={styles.main}>
          <div className={styles.burger} aria-hidden="true">
            <motion.img
              src={revealArt.plate}
              alt=""
              className={styles.plate}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
            {layers.map((l, i) => (
              <motion.img
                key={l.key}
                src={l.image}
                alt=""
                className={styles.layer}
                style={{ top: `${(l.top / ARTBOARD.h) * 100}%` }}
                initial={{ y: '-260%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  y: { type: 'spring', stiffness: 260, damping: 17, delay: LAYER_START + i * LAYER_GAP },
                  opacity: { duration: 0.15, delay: LAYER_START + i * LAYER_GAP },
                }}
              />
            ))}
            <motion.span
              className={styles.steam}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.8, 0] }}
              transition={{ duration: 2.4, delay: tasteAt - 0.4, repeat: Infinity, repeatDelay: 0.6 }}
            />
          </div>

          <ol className={styles.layers} aria-label="Burger layers">
            {layers.map((l, i) => (
              <motion.li
                key={l.key}
                className={styles.layerRow}
                data-quality={l.quality}
                initial={{ x: 24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.4, delay: LAYER_START + i * LAYER_GAP + 0.25 }}
              >
                <span className={styles.layerName}>
                  {l.name}
                  <span className={styles.layerArea}>{l.area}</span>
                </span>
                <span className={styles.layerCodes}>
                  You: {CODE[l.player]} · Expert: {CODE[l.expert]}
                </span>
                <span className={styles.layerQuality}>{l.quality === 'off' ? 'A little off' : l.quality === 'perfect' ? 'Perfect' : 'Ruined'}</span>
              </motion.li>
            ))}
          </ol>
        </div>

        <ul className={styles.customers} aria-label="Customer tasting">
          {tasting.map((l, i) => (
            <motion.li
              key={l.key}
              className={styles.customer}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: tasteAt + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.img
                key={tasted ? 'after' : 'tasting'}
                src={kitchenArt.customer(CUSTOMER_IDS[i], tasted ? POSE[l.quality] : 'tasting')}
                alt=""
                className={styles.customerImg}
                initial={tasted ? { scale: 0.92 } : false}
                animate={tasted && l.quality === 'perfect' ? { scale: 1, y: [0, -10, 0] } : { scale: 1 }}
                transition={{ duration: 0.5 }}
              />
              <motion.p
                className={styles.bubble}
                data-quality={l.quality}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: tasted ? 1 : 0, y: tasted ? 0 : 6 }}
                transition={{ duration: 0.35, delay: i * 0.12 }}
              >
                <strong>{comment(l)}</strong> {why(l)}
              </motion.p>
            </motion.li>
          ))}
        </ul>

        <footer className={styles.foot}>
          <motion.div
            className={styles.quality}
            initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 16, delay: tasteAt + 1.4 }}
          >
            <img src={revealArt.badge(medal)} alt="" className={styles.medal} />
            <span>
              <span className={styles.qualityLabel}>Burger Quality</span>
              <span className={styles.qualityValue}>{pct}%</span>
            </span>
          </motion.div>
          <p className={styles.footCopy}>
            Kitchen Score: <strong>{score}</strong> points. Hand your dish across the Service Pass to
            complete the final 8-question <strong>Kitchen Audit Receipt</strong> (Post-test) and
            unlock your TAMAR Level 2 verdict &amp; certificate.
          </p>
          <Button size="md" leadingIcon={<Icon name="approved" size="sm" />} onClick={onServe}>
            Serve &amp; Start Audit Receipt (Post-test)
          </Button>
        </footer>
      </motion.div>
    </dialog>
  )
}
