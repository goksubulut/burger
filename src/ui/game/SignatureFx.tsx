import { motion } from 'motion/react'
import type { StationTheme } from './stationTheme'
import styles from './SignatureFx.module.css'

export interface SignatureFxProps {
  theme: StationTheme
  /** Art of the card that just landed (used by stations that toss the ingredient). */
  itemArt?: string
}

const ease = [0.22, 1, 0.36, 1] as const

/**
 * The station's one-second "signature moment", played over the serve zone when a card lands:
 * the grill flares, the knife chops, cheese drips, sauce is tasted and stamped, the bun pops
 * out of the toaster, the box closes and gets sealed. Purely decorative (aria-hidden).
 */
export function SignatureFx({ theme, itemArt }: SignatureFxProps) {
  const art = theme.fxArt
  return (
    <span className={styles.layer} aria-hidden="true" data-fx={theme.fx}>
      {theme.fx === 'grill' && (
        <>
          <motion.img
            src={art('flame_burst')}
            className={styles.flame}
            initial={{ scale: 0.2, opacity: 0, y: 20 }}
            animate={{ scale: [0.2, 1.15, 0.9], opacity: [0, 1, 0], y: [20, -6, -18] }}
            transition={{ duration: 0.9, ease }}
          />
          <motion.img
            src={art('spatula')}
            className={styles.spatula}
            initial={{ rotate: -40, x: -30, opacity: 0 }}
            animate={{ rotate: [-40, 10, -5], x: [-30, 6, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 0.8, ease }}
          />
        </>
      )}

      {theme.fx === 'prep' && (
        <>
          <motion.img
            src={art('knife')}
            className={styles.knife}
            initial={{ y: -10, rotate: -8, opacity: 0 }}
            animate={{ y: [-10, 8, -6, 8, -6, 8, -14], opacity: [0, 1, 1, 1, 1, 1, 0] }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
          />
          {['lettuce_shred', 'pickle_slice', 'tomato_slice', 'onion_ring'].map((name, i) => (
            <motion.img
              key={name}
              src={art(name)}
              className={styles.slice}
              style={{ left: `${22 + i * 16}%` }}
              initial={{ y: -10, opacity: 0, rotate: 0 }}
              animate={{ y: [-10, 34], opacity: [0, 1, 0], rotate: (i % 2 ? 1 : -1) * 60 }}
              transition={{ duration: 0.7, delay: 0.25 + i * 0.08, ease: 'easeIn' }}
            />
          ))}
        </>
      )}

      {theme.fx === 'cheese' &&
        [0, 1, 2].map((i) => (
          <motion.img
            key={i}
            src={art('cheese_drip')}
            className={styles.drip}
            style={{ left: `${30 + i * 18}%` }}
            initial={{ scaleY: 0.3, y: -8, opacity: 0 }}
            animate={{ scaleY: [0.3, 1, 1.15], y: [-8, 6, 26], opacity: [0, 1, 0] }}
            transition={{ duration: 0.95, delay: i * 0.12, ease: 'easeIn' }}
          />
        ))}

      {theme.fx === 'sauce' && (
        <>
          <motion.img
            src={art('tasting_spoon')}
            className={styles.spoon}
            initial={{ x: 40, y: -20, rotate: 20, opacity: 0 }}
            animate={{ x: [40, 0, 0, 30], y: [-20, 4, 4, -24], rotate: [20, -10, -10, 25], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.8, ease }}
          />
          <motion.img
            src={art('qc_stamp')}
            className={styles.stamp}
            initial={{ scale: 2.2, opacity: 0, rotate: -18 }}
            animate={{ scale: [2.2, 0.9, 1], opacity: [0, 1, 1, 0], rotate: -8 }}
            transition={{ duration: 1, delay: 0.45, times: [0, 0.3, 0.45, 1], ease }}
          />
        </>
      )}

      {theme.fx === 'bun' && (
        <>
          <motion.span
            className={styles.toaster}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, 4] }}
            transition={{ duration: 1.05, times: [0, 0.15, 0.8, 1] }}
          >
            <img src={art('toaster_body')} alt="" />
            <motion.img
              src={art('toaster_lever')}
              className={styles.lever}
              animate={{ y: [0, 14, 14, 0] }}
              transition={{ duration: 0.6, times: [0, 0.2, 0.75, 1] }}
            />
          </motion.span>
          {itemArt && (
            <motion.img
              src={itemArt}
              className={styles.pop}
              initial={{ y: 10, opacity: 0, rotate: 0 }}
              animate={{ y: [10, -44, -30], opacity: [0, 1, 0], rotate: 360 }}
              transition={{ duration: 0.65, delay: 0.42, ease: 'easeOut' }}
            />
          )}
        </>
      )}

      {theme.fx === 'packaging' && (
        <>
          <motion.img
            src={art('box_lid')}
            className={styles.lid}
            initial={{ y: -40, rotateX: 70, opacity: 0 }}
            animate={{ y: [-40, 0, 0], rotateX: [70, 0, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 0.95, times: [0, 0.4, 1], ease }}
          />
          <motion.img
            src={art('seal_sticker')}
            className={styles.seal}
            initial={{ scale: 2, opacity: 0, rotate: -25 }}
            animate={{ scale: [2, 0.9, 1], opacity: [0, 1, 0], rotate: 0 }}
            transition={{ duration: 0.85, delay: 0.35, ease }}
          />
        </>
      )}
    </span>
  )
}
