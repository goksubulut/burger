import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { OrderResultSummary } from '../../storage/types'
import type { GoalRating } from '../../types/game'
import { backgrounds, branding, characters } from '../assets'
import { Badge, Button, Icon, IconButton, Modal } from '../components'
import { useGameState } from '../hooks/useGameEngine'
import { BurgerTrayPreview } from './BurgerTrayPreview'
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
  onOpenDossier?: () => void
  onServeCustomer: () => void
}

const TAMAR_LETTER: Record<GoalRating, 'N' | 'P' | 'L' | 'F'> = {
  'not-achieved': 'N',
  'partially-achieved': 'P',
  'largely-achieved': 'L',
  'fully-achieved': 'F',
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

/** 2D top-down interactive WASD Kitchen Overworld with click accessibility and spacious mission modal. */
export function KitchenOverworld({
  topStrip,
  completedOrders,
  modalPaused = false,
  initialMissionOpen = false,
  quickGuide,
  coachTip,
  onOpenSettings,
  onOpenDossier,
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
            {onOpenDossier && (
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<Icon name="recipe" size="sm" />}
                onClick={onOpenDossier}
              >
                Dossier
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

          {/* Right 2D Top-Down Interactive Kitchen Floor */}
          <section className={styles.arenaWrap} aria-label="2D Kitchen Overworld">
            <div className={styles.kitchenMap}>
              {/* Tiled walkable floor + central rug + dynamic path cue */}
              <div className={styles.floorArea} aria-hidden="true">
                <div className={styles.centerRug}>
                  <span className={styles.rugEyebrow}>Test Kitchen</span>
                  <span className={styles.rugTitle}>Sprint 14 Audit</span>
                </div>
                <svg className={styles.pathSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path
                    d="M 28 34 L 28 66 L 37 71 L 63 71 L 72 66 L 72 34 L 50 26"
                    fill="none"
                    stroke="rgba(168, 52, 47, 0.16)"
                    strokeWidth="1.2"
                    strokeDasharray="2.5 2.5"
                  />
                  <line
                    x1={chefPos.x}
                    y1={chefPos.y}
                    x2={activeInteractPoint.x}
                    y2={activeInteractPoint.y}
                    stroke="rgba(200, 69, 62, 0.52)"
                    strokeWidth="1.4"
                    strokeDasharray="2 2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={activeInteractPoint.x}
                    cy={activeInteractPoint.y}
                    r="3.2"
                    fill="rgba(239, 179, 47, 0.32)"
                    stroke="rgba(200, 69, 62, 0.75)"
                    strokeWidth="0.9"
                  />
                </svg>
              </div>

              {/* Service Pass / Customer Counter at Top */}
              <button
                type="button"
                className={`${styles.counterTile} ${styles.servicePassTile}`}
                style={{ left: `${SERVICE_PASS_STATION.pos.x}%`, top: `${SERVICE_PASS_STATION.pos.y}%` }}
                data-status={serviceStatus}
                disabled={serviceStatus !== 'active'}
                onClick={openActiveTarget}
                aria-label={`${SERVICE_PASS_STATION.title} (${serviceStatus})`}
              >
                <img
                  src={serviceStatus === 'active' ? characters.customer_pleased : characters.customer_neutral}
                  alt=""
                  className={styles.passAvatar}
                />
                <span className={styles.passCopy}>
                  <span className={styles.tileTitle}>Service Pass · Customer Counter</span>
                  <span className={styles.tileSub}>
                    {serviceStatus === 'active'
                      ? 'Press E or Click to Serve!'
                      : 'Complete Stations 1–6 to unlock'}
                  </span>
                </span>
                <span className={styles.passProp}>
                  <StationPropArt stationNumber="service-pass" active={serviceStatus === 'active'} />
                </span>
                {serviceStatus === 'locked' && (
                  <span className={styles.lockBadge} aria-hidden="true">
                    <Icon name="lock" size={14} />
                  </span>
                )}
              </button>

              {/* Stations 1–6 around the perimeter counters */}
              {OVERWORLD_STATIONS.map((station) => {
                const status = getStationStatus(station.number, order.number, phase)
                const summary = completedByNumber.get(station.number)
                const ratingCode = summary ? TAMAR_LETTER[summary.ratingExpert] : null
                const isActive = status === 'active'

                return (
                  <button
                    key={station.id}
                    type="button"
                    className={styles.counterTile}
                    style={{ left: `${station.pos.x}%`, top: `${station.pos.y}%` }}
                    data-status={status}
                    disabled={!isActive}
                    onClick={openActiveTarget}
                    aria-label={`Station ${station.number}: ${station.stationName} (${station.processAreaCode} ${station.processAreaName}, ${status})`}
                  >
                    <span className={styles.tileTop}>
                      <span className={styles.tileNum}>#{station.number}</span>
                      <span className={styles.tilePa}>{station.processAreaCode}</span>
                      {status === 'completed' && ratingCode && (
                        <span className={styles.tileResult} data-rating={summary?.ratingExpert}>
                          ✓ {ratingCode}
                        </span>
                      )}
                      {status === 'locked' && (
                        <span className={styles.tileLock} aria-hidden="true">
                          <Icon name="lock" size={12} />
                        </span>
                      )}
                    </span>

                    <div className={styles.tileProp}>
                      <StationPropArt stationNumber={station.number} active={isActive} />
                    </div>
                    <span className={styles.tileTitle}>{station.stationName}</span>

                    {isActive && (
                      <span className={styles.pulsePrompt}>Press E or Click</span>
                    )}
                  </button>
                )
              })}

              {/* Colorful Top-Down Chef Sprite */}
              <div
                className={styles.chefAvatar}
                style={{ left: `${chefPos.x}%`, top: `${chefPos.y}%` }}
                data-facing={chefFacing}
                data-moving={(isMoving && !anyModalOpen) || undefined}
                aria-hidden="true"
              >
                <svg viewBox="0 0 64 64" className={styles.chefSvg}>
                  {/* Ground shadow */}
                  <ellipse cx="32" cy="54" rx="17" ry="6" fill="rgba(58, 35, 24, 0.25)" />
                  <g className={styles.chefDirectional}>
                    {/* Wooden spatula held in right hand */}
                    <rect x="46" y="15" width="4" height="19" rx="2" fill="#9e6d3b" />
                    <rect x="43" y="8" width="10" height="9" rx="2.5" fill="#d9a973" stroke="#7c4e24" strokeWidth="1.4" />
                    {/* Left & right arms */}
                    <circle cx="15" cy="34" r="5" fill="#f5c69d" stroke="#3a2318" strokeWidth="1.8" />
                    <circle cx="48" cy="33" r="5" fill="#f5c69d" stroke="#3a2318" strokeWidth="1.8" />
                    {/* Crisp chef jacket & warm apron */}
                    <rect x="17" y="25" width="30" height="22" rx="11" fill="#fffcf6" stroke="#3a2318" strokeWidth="2.2" />
                    <path d="M22 33 H42 V44 Q32 48 22 44 Z" fill="#f5e4c9" stroke="#c98d12" strokeWidth="1.2" />
                    {/* Burgundy chef neckerchief */}
                    <path d="M24 27 L32 34 L40 27 Z" fill="#c8453e" stroke="#8f2b25" strokeWidth="1.2" />
                    {/* Double-breasted gold jacket buttons */}
                    <circle cx="28" cy="37" r="1.5" fill="#c98d12" />
                    <circle cx="36" cy="37" r="1.5" fill="#c98d12" />
                    {/* Face + rosy cheeks */}
                    <circle cx="32" cy="22" r="10.5" fill="#f5c69d" stroke="#3a2318" strokeWidth="2" />
                    <circle cx="27" cy="23" r="1.8" fill="#e88a78" opacity="0.65" />
                    <circle cx="37" cy="23" r="1.8" fill="#e88a78" opacity="0.65" />
                    {/* Pleated white chef toque */}
                    <ellipse cx="32" cy="14" rx="12" ry="8.5" fill="#ffffff" stroke="#3a2318" strokeWidth="2" />
                    <circle cx="24.5" cy="12" r="5.2" fill="#ffffff" stroke="#3a2318" strokeWidth="1.6" />
                    <circle cx="39.5" cy="12" r="5.2" fill="#ffffff" stroke="#3a2318" strokeWidth="1.6" />
                    <circle cx="32" cy="9.5" r="6" fill="#ffffff" stroke="#3a2318" strokeWidth="1.6" />
                    <rect x="22" y="16" width="20" height="4" rx="2" fill="#fbf1e1" stroke="#3a2318" strokeWidth="1.4" />
                  </g>
                </svg>
              </div>

              {/* Nearby interaction indicator */}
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
          <>
            <Button variant="ghost" onClick={() => setServeModalOpen(false)}>
              Back to Kitchen
            </Button>
            <Button
              size="lg"
              leadingIcon={<Icon name="approved" size="sm" />}
              onClick={() => {
                setServeModalOpen(false)
                onServeCustomer()
              }}
            >
              Serve &amp; Start Audit Receipt (Post-test)
            </Button>
          </>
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
