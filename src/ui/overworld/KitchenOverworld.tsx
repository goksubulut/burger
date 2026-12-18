import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { OrderResultSummary } from '../../storage/types'
import type { GoalRating } from '../../types/game'
import { backgrounds, branding, characters } from '../assets'
import { Badge, Button, Icon, IconButton, Modal } from '../components'
import { useGameState } from '../hooks/useGameEngine'
import { BurgerTrayPreview } from './BurgerTrayPreview'
import { CenterPrepIsland } from './CenterPrepIsland'
import { KitchenBackWall } from './KitchenBackWall'
import {
  DEFAULT_CHEF_POS,
  findNearbyTarget,
  getServicePassStatus,
  getStationInteractPoint,
  getStationStatus,
  OVERWORLD_STATIONS,
  resolveChefMove,
  SERVICE_PASS_STATION,
  type Point,
} from './kitchenMap'
import { StationMissionModal } from './StationMissionModal'
import { StationPropArt } from './StationPropArt'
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
        const speed = 34 // percentage units per second
        const dx = (vx / len) * speed * dt
        const dy = (vy / len) * speed * dt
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
              {/* Top Back Wall: Tile backsplash, clock, spice shelf, Service Pass window + waiting customers, pan rack */}
              <KitchenBackWall serviceActive={serviceStatus === 'active'} />

              {/* Continuous U-Shaped Butcher-Block Perimeter Counters (Left, Bottom, Right) */}
              <div className={`${styles.woodCounter} ${styles.counterLeft}`} aria-hidden="true" />
              <div className={`${styles.woodCounter} ${styles.counterRight}`} aria-hidden="true" />
              <div className={`${styles.woodCounter} ${styles.counterBottom}`} aria-hidden="true" />

              {/* Warm Checkered Kitchen Floor + Sunlit Window Glow + Active Target Cue */}
              <div className={styles.floorArea} aria-hidden="true">
                <div className={styles.sunbeam} />
              </div>

              {/* Dynamic Floor Interaction Cue pointing Chef toward active Station / Service Pass */}
              <svg
                className={styles.pathSvg}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line
                  x1={chefPos.x}
                  y1={chefPos.y}
                  x2={activeInteractPoint.x}
                  y2={activeInteractPoint.y}
                  stroke="rgba(200, 69, 62, 0.42)"
                  strokeWidth="0.9"
                  strokeDasharray="1.8 1.8"
                  strokeLinecap="round"
                />
                <circle
                  cx={activeInteractPoint.x}
                  cy={activeInteractPoint.y}
                  r="3"
                  fill="rgba(239, 179, 47, 0.35)"
                  stroke="rgba(200, 69, 62, 0.85)"
                  strokeWidth="0.85"
                />
              </svg>

              {/* Central Wooden Prep Island with live burger assembly */}
              <CenterPrepIsland completedOrders={completedOrders} totalStations={order.total} />

              {/* Interactive Service Pass Ledge */}
              <button
                type="button"
                className={styles.servicePassBtn}
                style={{ left: `${SERVICE_PASS_STATION.pos.x}%`, top: '16.5%' }}
                data-status={serviceStatus}
                disabled={serviceStatus !== 'active'}
                onClick={openActiveTarget}
                aria-label={`${SERVICE_PASS_STATION.title} (${serviceStatus})`}
              >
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

              {/* Stations 1–6 integrated directly onto the perimeter wooden counters */}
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
                    style={{ left: `${station.pos.x}%`, top: `${station.pos.y}%` }}
                    data-status={status}
                    disabled={!isActive}
                    onClick={openActiveTarget}
                    aria-label={`Station ${station.number}: ${station.stationName} (${station.processAreaCode} ${station.processAreaName}, ${status})`}
                  >
                    <div className={styles.stationProp}>
                      <StationPropArt stationNumber={station.number} active={isActive} />
                    </div>

                    <div className={styles.stationPill}>
                      <span className={styles.pillCode}>{station.processAreaCode}</span>
                      <span className={styles.pillName}>{STATION_SHORT_LABEL[station.number]}</span>
                      {status === 'completed' && ratingCode && (
                        <span className={styles.pillCheck} data-rating={summary?.ratingExpert}>
                          ✓ {ratingCode}
                        </span>
                      )}
                      {status === 'locked' && (
                        <span className={styles.pillLock} aria-hidden="true">
                          <Icon name="lock" size={11} />
                        </span>
                      )}
                      {isActive && <kbd className={styles.keycap}>E</kbd>}
                    </div>
                  </button>
                )
              })}

              {/* Expressive Top-Down Chef Sprite */}
              <div
                className={styles.chefAvatar}
                style={{ left: `${chefPos.x}%`, top: `${chefPos.y}%` }}
                data-facing={chefFacing}
                data-moving={(isMoving && !anyModalOpen) || undefined}
                aria-hidden="true"
              >
                <svg viewBox="0 0 72 72" className={styles.chefSvg}>
                  {/* Soft floor drop shadow */}
                  <ellipse cx="36" cy="60" rx="20" ry="7" fill="rgba(58, 35, 24, 0.28)" />
                  <g className={styles.chefDirectional}>
                    {/* Wooden spatula held in right hand */}
                    <rect x="52" y="16" width="4.5" height="22" rx="2.2" fill="#9e6d3b" stroke="#5d351c" strokeWidth="1" />
                    <rect x="48.5" y="8" width="11.5" height="10" rx="3" fill="#dfb079" stroke="#6b421f" strokeWidth="1.5" />
                    {/* Hands */}
                    <circle cx="17" cy="39" r="5.6" fill="#f5c69d" stroke="#3a2318" strokeWidth="2" />
                    <circle cx="54.5" cy="38" r="5.6" fill="#f5c69d" stroke="#3a2318" strokeWidth="2" />
                    {/* Double-breasted chef jacket & warm apron */}
                    <rect x="19" y="29" width="34" height="25" rx="12.5" fill="#fffcf6" stroke="#3a2318" strokeWidth="2.4" />
                    <path d="M24 38 H48 V51 Q36 55.5 24 51 Z" fill="#f5e4c9" stroke="#c98d12" strokeWidth="1.5" />
                    {/* Burgundy neckerchief */}
                    <path d="M27 31 L36 39 L45 31 Z" fill="#c8453e" stroke="#7d221d" strokeWidth="1.3" />
                    <circle cx="32" cy="43" r="1.7" fill="#c98d12" />
                    <circle cx="40" cy="43" r="1.7" fill="#c98d12" />
                    {/* Expressive face, eyes & rosy cheeks */}
                    <circle cx="36" cy="25" r="12" fill="#f5c69d" stroke="#3a2318" strokeWidth="2.2" />
                    <circle cx="31.5" cy="25" r="1.7" fill="#3a2318" />
                    <circle cx="40.5" cy="25" r="1.7" fill="#3a2318" />
                    <circle cx="29" cy="27.5" r="2.1" fill="#e88a78" opacity="0.65" />
                    <circle cx="43" cy="27.5" r="2.1" fill="#e88a78" opacity="0.65" />
                    {/* Fuller pleated white chef toque */}
                    <ellipse cx="36" cy="15.5" rx="14.5" ry="9.5" fill="#ffffff" stroke="#3a2318" strokeWidth="2.2" />
                    <circle cx="27" cy="13" r="6" fill="#ffffff" stroke="#3a2318" strokeWidth="1.8" />
                    <circle cx="45" cy="13" r="6" fill="#ffffff" stroke="#3a2318" strokeWidth="1.8" />
                    <circle cx="36" cy="10" r="6.8" fill="#ffffff" stroke="#3a2318" strokeWidth="1.8" />
                    <rect x="24" y="18" width="24" height="4.5" rx="2.2" fill="#fbf1e1" stroke="#3a2318" strokeWidth="1.6" />
                  </g>
                </svg>
              </div>

              {/* Nearby interaction indicator docked cleanly over bottom trim */}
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
