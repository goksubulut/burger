import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { OrderResultSummary } from '../../storage/types'
import type { GoalRating } from '../../types/game'
import { backgrounds, branding, characters } from '../assets'
import { CUSTOMER_IDS, kitchenArt, type ChefFrame } from './art'
import { Badge, Button, Icon, IconButton, Modal } from '../components'
import { useGameState } from '../hooks/useGameEngine'
import { BurgerTrayPreview } from './BurgerTrayPreview'
import { CenterPrepIsland } from './CenterPrepIsland'
import {
  boxStyle,
  CHEF_SIZE,
  CUSTOMER_BOXES,
  DEFAULT_CHEF_POS,
  findNearbyTarget,
  MAP_HEIGHT,
  MAP_WIDTH,
  getServicePassStatus,
  getStationInteractPoint,
  getStationStatus,
  OVERWORLD_STATIONS,
  resolveChefMove,
  SERVICE_PASS_BOX,
  SERVICE_PASS_STATION,
  type Point,
} from './kitchenMap'
import { StationMissionModal } from './StationMissionModal'
import styles from './KitchenOverworld.module.css'

export interface KitchenOverworldProps {
  topStrip?: ReactNode
  completedOrders: readonly OrderResultSummary[]
  /** When true, pauses WASD / E shortcuts (e.g. while ChefOnboardingModal or Settings is open). */
  modalPaused?: boolean
  /** Auto-open the active station modal on mount (e.g. when resuming mid-order). */
  initialMissionOpen?: boolean
  quickGuide?: { onDismiss: () => void }
  coachTip?: { text: string; onDismiss?: () => void }
  onOpenSettings?: () => void
  onOpenHowToPlay?: () => void
  onOpenDossier?: () => void
  onOpenMenu?: () => void
  onServeCustomer: () => void
}

const TAMAR_LETTER: Record<GoalRating, 'N' | 'P' | 'L' | 'F'> = {
  'not-achieved': 'N',
  'partially-achieved': 'P',
  'largely-achieved': 'L',
  'fully-achieved': 'F',
}

const STATION_SHORT_LABEL: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: 'Grill',
  2: 'Prep',
  3: 'Cheese',
  4: 'Sauce',
  5: 'Toaster',
  6: 'Packing',
}

const WALK_CYCLE: readonly ChefFrame[] = ['walk_01', 'idle', 'walk_02', 'idle']

const MOVE_KEYS = new Set([
  'w',
  'a',
  's',
  'd',
  'W',
  'A',
  'S',
  'D',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
])

/** 2.5D top-down interactive WASD Kitchen Overworld with continuous diner counters, central island, and click accessibility. */
export function KitchenOverworld({
  topStrip,
  completedOrders,
  modalPaused = false,
  initialMissionOpen = false,
  quickGuide,
  coachTip,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenDossier,
  onOpenMenu,
  onServeCustomer,
}: KitchenOverworldProps) {
  const state = useGameState()
  const { order, phase } = state

  const [chefPos, setChefPos] = useState<Point>(() =>
    initialMissionOpen ? getStationInteractPoint(order.number, phase) : DEFAULT_CHEF_POS,
  )
  const [chefFacing, setChefFacing] = useState<'up' | 'down' | 'left' | 'right'>('down')
  const [isMoving, setIsMoving] = useState(false)
  const [missionOpen, setMissionOpen] = useState(initialMissionOpen && phase !== 'completed')
  const [serveModalOpen, setServeModalOpen] = useState(false)

  const keysHeldRef = useRef<Set<string>>(new Set())
  const anyModalOpen = modalPaused || missionOpen || serveModalOpen
  const walking = isMoving && !anyModalOpen
  const [walkStep, setWalkStep] = useState(0)
  const chefFrame: ChefFrame = !walking ? 'idle' : WALK_CYCLE[walkStep % WALK_CYCLE.length]

  // Walk cycle at 125 ms per frame while moving; idle frame (last direction kept) when stopped.
  useEffect(() => {
    if (!walking) return
    const id = window.setInterval(() => setWalkStep((step) => step + 1), 125)
    return () => window.clearInterval(id)
  }, [walking])

  // Preload every chef frame so the first steps don't flicker.
  useEffect(() => {
    for (const src of kitchenArt.allChefFrames) {
      const img = new Image()
      img.src = src
    }
  }, [])

  const completedByNumber = useMemo(
    () => new Map(completedOrders.map((summary) => [summary.orderNumber, summary])),
    [completedOrders],
  )

  const activeStation =
    phase === 'completed'
      ? null
      : (OVERWORLD_STATIONS.find((s) => s.number === order.number) ?? OVERWORLD_STATIONS[0])
  const serviceStatus = getServicePassStatus(phase)
  const nearbyTarget = findNearbyTarget(chefPos, order.number, phase)
  const activeInteractPoint = getStationInteractPoint(order.number, phase)

  const openActiveTarget = useCallback(() => {
    const targetPoint = getStationInteractPoint(order.number, phase)
    setChefPos(targetPoint)
    if (phase === 'completed') {
      setServeModalOpen(true)
    } else {
      setMissionOpen(true)
    }
  }, [order.number, phase])

  // Continuous WASD / Arrow-key movement loop (paused whenever any modal is open)
  useEffect(() => {
    if (anyModalOpen) {
      keysHeldRef.current.clear()
      return
    }

    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const keys = keysHeldRef.current

      let vx = 0
      let vy = 0
      if (keys.has('a') || keys.has('A') || keys.has('ArrowLeft')) vx -= 1
      if (keys.has('d') || keys.has('D') || keys.has('ArrowRight')) vx += 1
      if (keys.has('w') || keys.has('W') || keys.has('ArrowUp')) vy -= 1
      if (keys.has('s') || keys.has('S') || keys.has('ArrowDown')) vy += 1

      if (vx !== 0 || vy !== 0) {
        const len = Math.hypot(vx, vy)
        const speed = 30 // percent of map width per second
        const dx = (vx / len) * speed * dt
        // Same on-screen speed vertically: the map is 16:10, so a % of height is shorter.
        const dy = (vy / len) * speed * (MAP_WIDTH / MAP_HEIGHT) * dt
        setChefPos((prev) => resolveChefMove(prev, dx, dy))
        setIsMoving(true)
        if (Math.abs(vx) >= Math.abs(vy)) {
          setChefFacing(vx < 0 ? 'left' : 'right')
        } else {
          setChefFacing(vy < 0 ? 'up' : 'down')
        }
      } else {
        setIsMoving(false)
      }

      rafId = requestAnimationFrame(tick)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return
      }
      if (MOVE_KEYS.has(e.key)) {
        e.preventDefault()
        keysHeldRef.current.add(e.key)
        return
      }
      if (
        (e.key === 'e' || e.key === 'E' || e.key === ' ') &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault()
        openActiveTarget()
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.key)
    }

    const onBlur = () => {
      keysHeldRef.current.clear()
      setIsMoving(false)
    }

    rafId = requestAnimationFrame(tick)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [anyModalOpen, openActiveTarget])

  return (
    <div
      className={styles.screen}
      style={{ ['--bg-image' as string]: `url(${backgrounds.restaurant})` }}
    >
      <div className={styles.shell}>
        {topStrip && <div className={styles.topStrip}>{topStrip}</div>}

        <header className={styles.header}>
          <div className={styles.brand}>
            <img src={branding.logo} alt="Test Kitchen" className={styles.logo} />
            <div>
              <p className={styles.eyebrow}>Test Kitchen Overworld</p>
              <h1 className={styles.heading}>
                {phase === 'completed'
                  ? 'All 6 Stations Complete — Serve the Burger!'
                  : `Station ${order.number} of ${order.total}: ${activeStation?.stationName}`}
              </h1>
            </div>
          </div>

          <div className={styles.hudStats}>
            <Badge tone={phase === 'completed' ? 'success' : (order.unit.toLowerCase() as 'k1' | 'k2' | 'k3')}>
              {phase === 'completed' ? '6/6 Served' : `${order.unit} · ${order.processArea}`}
            </Badge>
            <div className={styles.statPill}>
              <Icon name="star" size="sm" />
              <span>
                Score: <strong>{state.score}</strong>
              </span>
            </div>
            <div className={styles.statPill}>
              <Icon name="chef_hat" size="sm" />
              <span>
                Hints: <strong>{state.hints.remaining}/{state.hints.total}</strong>
              </span>
            </div>
            {onOpenHowToPlay && (
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<Icon name="help" size="sm" />}
                onClick={onOpenHowToPlay}
              >
                How to Play
              </Button>
            )}
            {onOpenDossier && (
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<Icon name="recipe" size="sm" />}
                onClick={onOpenDossier}
              >
                Company Dossier
              </Button>
            )}
            {onOpenMenu && (
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={<Icon name="home" size="sm" />}
                onClick={onOpenMenu}
              >
                Main Menu
              </Button>
            )}
            <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
          </div>
        </header>

        <div className={styles.main}>
          {/* Left Side Mission HUD (1–6) + Live Burger Tray */}
          <aside className={styles.sidebar} aria-label="Mission checklist">
            <div className={styles.missionCard}>
              <div className={styles.missionHead}>
                <span className={styles.missionEyebrow}>Station Checklist (1–6)</span>
                <span className={styles.missionCount}>
                  {completedOrders.length}/{order.total} done
                </span>
              </div>

              <ol className={styles.stationList} aria-label="Kitchen stations">
                {OVERWORLD_STATIONS.map((station) => {
                  const status = getStationStatus(station.number, order.number, phase)
                  const summary = completedByNumber.get(station.number)
                  const ratingCode = summary ? TAMAR_LETTER[summary.ratingExpert] : null
                  const isActive = status === 'active'

                  return (
                    <li
                      key={station.id}
                      className={styles.stationRow}
                      data-status={status}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <button
                        type="button"
                        className={styles.stationRowBtn}
                        disabled={!isActive}
                        onClick={openActiveTarget}
                      >
                        <span className={styles.stationNum} aria-hidden="true">
                          {status === 'completed' ? (
                            <Icon name="correct" size={12} />
                          ) : status === 'locked' ? (
                            <Icon name="lock" size={12} />
                          ) : (
                            station.number
                          )}
                        </span>
                        <span className={styles.stationInfo}>
                          <span className={styles.stationTitle}>{station.stationName}</span>
                          <span className={styles.stationArea}>
                            {station.processAreaCode} {station.processAreaName}
                          </span>
                        </span>
                        {ratingCode && (
                          <span className={styles.tamarPill} data-rating={summary?.ratingExpert}>
                            {ratingCode}
                          </span>
                        )}
                        {isActive && <span className={styles.activeTag}>Active</span>}
                      </button>
                    </li>
                  )
                })}

                <li
                  className={styles.stationRow}
                  data-status={serviceStatus}
                  aria-current={serviceStatus === 'active' ? 'step' : undefined}
                >
                  <button
                    type="button"
                    className={styles.stationRowBtn}
                    disabled={serviceStatus !== 'active'}
                    onClick={openActiveTarget}
                  >
                    <span className={styles.stationNum} aria-hidden="true">
                      {serviceStatus === 'active' ? (
                        <Icon name="approved" size={12} />
                      ) : (
                        <Icon name="lock" size={12} />
                      )}
                    </span>
                    <span className={styles.stationInfo}>
                      <span className={styles.stationTitle}>Service Pass</span>
                      <span className={styles.stationArea}>Serve Burger to Customer</span>
                    </span>
                    {serviceStatus === 'active' && <span className={styles.activeTag}>Ready</span>}
                  </button>
                </li>
              </ol>

              <Button
                size="lg"
                fullWidth
                leadingIcon={<Icon name={phase === 'completed' ? 'approved' : 'play'} size="sm" />}
                onClick={openActiveTarget}
              >
                {phase === 'completed'
                  ? 'Serve Burger (E)'
                  : `Open Station ${order.number} (E)`}
              </Button>
            </div>

            <BurgerTrayPreview completedOrders={completedOrders} totalStations={order.total} />
          </aside>

          {/* Right 2.5D Illustrated Restaurant Kitchen */}
          <section className={styles.arenaWrap} aria-label="2D Kitchen Overworld">
            <div className={styles.kitchenMap}>
              <img src={kitchenArt.background} alt="" className={styles.mapBg} draggable={false} />

              {/* Customers wait behind the service pass window and cheer once the burger is ready. */}
              {CUSTOMER_IDS.map((id, i) => (
                <img
                  key={id}
                  src={kitchenArt.customer(id, serviceStatus === 'active' ? 'happy' : 'waiting')}
                  alt=""
                  className={styles.customer}
                  style={boxStyle(CUSTOMER_BOXES[i])}
                  draggable={false}
                />
              ))}

              <button
                type="button"
                className={styles.servicePassBtn}
                style={boxStyle(SERVICE_PASS_BOX)}
                data-status={serviceStatus}
                disabled={serviceStatus !== 'active'}
                onClick={openActiveTarget}
                aria-label={`${SERVICE_PASS_STATION.title} (${serviceStatus})`}
              >
                <img src={kitchenArt.servicePass} alt="" className={styles.spriteImg} draggable={false} />
                {serviceStatus === 'active' ? (
                  <span className={styles.passReadyPill}>
                    <span>Serve!</span>
                    <kbd className={styles.keycap}>E</kbd>
                  </span>
                ) : (
                  <span className={styles.passLockedPill}>
                    <Icon name="lock" size={12} />
                    <span>Service Pass · 1–6</span>
                  </span>
                )}
              </button>

              {/* Floor cue from the chef to the active station */}
              <svg className={styles.pathSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line
                  x1={chefPos.x}
                  y1={chefPos.y}
                  x2={activeInteractPoint.x}
                  y2={activeInteractPoint.y}
                  stroke="rgba(200, 69, 62, 0.55)"
                  strokeWidth="3"
                  strokeDasharray="2 8"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <CenterPrepIsland completedOrders={completedOrders} totalStations={order.total} />

              {OVERWORLD_STATIONS.map((station) => {
                const status = getStationStatus(station.number, order.number, phase)
                const summary = completedByNumber.get(station.number)
                const ratingCode = summary ? TAMAR_LETTER[summary.ratingExpert] : null
                const isActive = status === 'active'

                return (
                  <button
                    key={station.id}
                    type="button"
                    className={styles.counterStation}
                    style={{ ...boxStyle(station.box), zIndex: Math.round(station.box.y + station.box.h) }}
                    data-status={status}
                    data-near={(isActive && nearbyTarget?.kind === 'station') || undefined}
                    disabled={!isActive}
                    onClick={openActiveTarget}
                    aria-label={`Station ${station.number}: ${station.stationName} (${station.processAreaCode} ${station.processAreaName}, ${status})`}
                  >
                    {isActive && <span className={styles.stationRing} aria-hidden="true" />}
                    <img
                      src={kitchenArt.station(station.number, status)}
                      alt=""
                      className={styles.spriteImg}
                      draggable={false}
                    />
                    <span className={styles.stationPill}>
                      <span className={styles.pillCode}>{station.processAreaCode}</span>
                      <span className={styles.pillName}>{STATION_SHORT_LABEL[station.number]}</span>
                      {status === 'completed' && ratingCode && (
                        <span className={styles.pillCheck} data-rating={summary?.ratingExpert}>
                          {ratingCode}
                        </span>
                      )}
                    </span>
                    {isActive && <kbd className={`${styles.keycap} ${styles.stationKey}`}>E</kbd>}
                  </button>
                )
              })}

              {/* Chef sprite: feet at chefPos, walk cycle idle → walk_01 → idle → walk_02 */}
              <img
                src={kitchenArt.chef(chefFacing, chefFrame)}
                alt=""
                className={styles.chefAvatar}
                style={{
                  left: `${chefPos.x}%`,
                  top: `${chefPos.y}%`,
                  width: `${CHEF_SIZE.w}%`,
                  height: `${CHEF_SIZE.h}%`,
                  zIndex: Math.round(chefPos.y),
                }}
                data-moving={walking || undefined}
                draggable={false}
                aria-hidden="true"
              />

              {nearbyTarget && !anyModalOpen && (
                <div className={styles.nearbyBanner} role="status">
                  <span>
                    At{' '}
                    <strong>
                      {nearbyTarget.kind === 'station'
                        ? `Station ${nearbyTarget.station.number}: ${nearbyTarget.station.stationName}`
                        : 'Service Pass'}
                    </strong>
                  </span>
                  <Button size="sm" onClick={openActiveTarget}>
                    {nearbyTarget.kind === 'station' ? 'Open (E)' : 'Serve (E)'}
                  </Button>
                </div>
              )}
            </div>

            <div className={styles.controlsBar}>
              <span>
                <strong>Move:</strong> <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or Arrow
                keys
              </span>
              <span>
                <strong>Interact:</strong> <kbd>E</kbd> / <kbd>Space</kbd> or click any active station
              </span>
            </div>
          </section>
        </div>
      </div>

      {/* Spacious Full-Focus Mission Modal for active station */}
      {activeStation && (
        <StationMissionModal
          open={missionOpen}
          station={activeStation}
          onClose={() => setMissionOpen(false)}
          quickGuide={quickGuide}
          coachTip={coachTip}
        />
      )}

      {/* Celebratory Service Pass Handoff Modal -> Kitchen Audit Receipt (Post-test) */}
      <Modal
        open={serveModalOpen}
        onClose={() => setServeModalOpen(false)}
        eyebrow="Service pass · All 6 stations complete"
        title="Order Up! Ready to Serve the Customer"
        size="md"
        footer={
          <Button
            size="md"
            leadingIcon={<Icon name="approved" size="sm" />}
            onClick={() => {
              setServeModalOpen(false)
              onServeCustomer()
            }}
          >
            Serve &amp; Start Audit Receipt (Post-test)
          </Button>
        }
      >
        <div className={styles.serveBody}>
          <img
            src={characters.chef_excited}
            alt="Chef ready to serve burger"
            className={styles.serveChefImg}
          />
          <div className={styles.serveCopy}>
            <p>
              Great work across all 6 TMMi v2.0 stations! Your <strong>Friday Feast Burger</strong>{' '}
              is plated with all 6 evidence-backed layers.
            </p>
            <p>
              Kitchen Score earned: <strong>{state.score}</strong> points. Hand your dish across
              the Service Pass to complete the final 8-question <strong>Kitchen Audit Receipt</strong>{' '}
              (Post-test) and unlock your TAMAR Level 2 verdict &amp; certificate.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
