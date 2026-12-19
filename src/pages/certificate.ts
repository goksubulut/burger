export interface CertificateData {
  learnerName: string
  chefTitle: string
  preScore: number | null
  preTotal: number
  postScore: number | null
  postTotal: number
  learningGain: number | null
  learningGainPct: number | null
  gameScore: number
  gameMax: number
  completionDate: string
  sessionId: string
  /** The player's burger from the Service Pass reveal, with images already loaded. */
  burger?: CertificateBurger
}

export interface CertificateBurger {
  plate: CanvasImageSource
  /** Layers in drawing order; `top` is on the 800 × 760 burger artboard. */
  layers: { image: CanvasImageSource; top: number }[]
  medal: CanvasImageSource
  /** Burger Quality, 0–100. */
  quality: number
}

/** Draws the burger (left column) and its quality medal (right column) beside the name block. */
function drawBurger(ctx: CanvasRenderingContext2D, burger: CertificateBurger, w: number): void {
  const bw = 240
  const scale = bw / 800
  const bx = 92
  const by = 196
  ctx.drawImage(burger.plate, bx, by + 460 * scale, bw, 280 * scale)
  for (const layer of burger.layers) {
    ctx.drawImage(layer.image, bx + 40 * scale, by + layer.top * scale, 720 * scale, 240 * scale)
  }

  const mx = w - 92 - 150
  ctx.drawImage(burger.medal, mx, 214, 150, 150)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#7d6455'
  ctx.font = 'bold 15px "Nunito", system-ui, sans-serif'
  ctx.fillText('BURGER QUALITY', mx + 75, 398)
  ctx.fillStyle = '#3a2318'
  ctx.font = 'bold 40px "Fredoka", system-ui, sans-serif'
  ctx.fillText(`${burger.quality}%`, mx + 75, 442)
}

export function normalizeLearnerName(raw: string): string {
  const trimmed = raw.trim()
  return trimmed.length > 0 ? trimmed : 'TMMi Assessor'
}

export function resolveChefTitle(postScore?: number, postTotal = 8): string {
  const total = postTotal > 0 ? postTotal : 8
  const score = typeof postScore === 'number' && Number.isFinite(postScore) ? postScore : 0
  const pct = (score / total) * 100
  if (pct >= 85) return 'Certified TMMi Master Chef'
  if (pct >= 60) return 'TMMi Sous-Chef'
  return 'TMMi Line Assessor'
}

export function formatCompletionDate(iso?: string): string {
  if (!iso) return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return iso
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export interface ConstructiveLearningGainDisplay {
  value: string
  subtext: string
  badgeText: string
  tone: 'success' | 'info' | 'warning' | 'neutral'
}

/**
 * Formats learning gain constructively for learner-facing UI (showing Steady (0) or Pre -> Post
 * with "Review recommended" instead of a harsh bare negative number), while keeping pilot exports untouched.
 */
export function formatConstructiveLearningGain(
  preScore: number | null,
  postScore: number | null,
  gainAbs: number | null,
  gainPct: number | null,
  preTotal = 8,
  postTotal = 8,
): ConstructiveLearningGainDisplay {
  if (gainAbs === null) {
    return {
      value: '—',
      subtext: 'Complete pre & post tests',
      badgeText: 'Gain: —',
      tone: 'neutral',
    }
  }
  if (gainAbs > 0) {
    const pct = gainPct ?? 0
    return {
      value: `+${gainAbs}`,
      subtext: `+${pct} percentage pts`,
      badgeText: `Gain: +${gainAbs} (+${pct} pts)`,
      tone: 'success',
    }
  }
  if (gainAbs === 0) {
    return {
      value: 'Steady (0)',
      subtext: 'Consistent baseline',
      badgeText: 'Steady (0)',
      tone: 'info',
    }
  }
  return {
    value: `${preScore ?? '—'}/${preTotal} → ${postScore ?? '—'}/${postTotal}`,
    subtext: 'Pre-test → Post-test · Review recommended',
    badgeText: `Pre ${preScore ?? '—'}/${preTotal} → Post ${postScore ?? '—'}/${postTotal} · Review recommended`,
    tone: 'warning',
  }
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r)
  } else {
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
  }
}

/** Renders the Certified TMMi Burger Chef certificate onto an HTML5 2D canvas. */
export function renderCertificateToCanvas(
  canvas: HTMLCanvasElement,
  data: CertificateData,
): boolean {
  canvas.width = 1400
  canvas.height = 960
  const ctx = canvas.getContext('2d')
  if (!ctx) return false

  const w = canvas.width
  const h = canvas.height

  // Warm parchment background
  ctx.fillStyle = '#fff7ea'
  ctx.fillRect(0, 0, w, h)

  // Soft decorative corner radial washes
  const glowLeft = ctx.createRadialGradient(180, 160, 10, 180, 160, 320)
  glowLeft.addColorStop(0, 'rgba(239, 179, 47, 0.16)')
  glowLeft.addColorStop(1, 'rgba(255, 247, 234, 0)')
  ctx.fillStyle = glowLeft
  ctx.fillRect(0, 0, w, h)

  const glowRight = ctx.createRadialGradient(w - 180, h - 160, 10, w - 180, h - 160, 340)
  glowRight.addColorStop(0, 'rgba(200, 69, 62, 0.12)')
  glowRight.addColorStop(1, 'rgba(255, 247, 234, 0)')
  ctx.fillStyle = glowRight
  ctx.fillRect(0, 0, w, h)

  // Outer card surface + double warm border
  ctx.fillStyle = '#fffcf6'
  drawRoundRect(ctx, 44, 44, w - 88, h - 88, 28)
  ctx.fill()

  ctx.strokeStyle = '#c8453e'
  ctx.lineWidth = 6
  drawRoundRect(ctx, 44, 44, w - 88, h - 88, 28)
  ctx.stroke()

  ctx.strokeStyle = '#efb32f'
  ctx.lineWidth = 2.5
  drawRoundRect(ctx, 64, 64, w - 128, h - 128, 20)
  ctx.stroke()

  // Top header ribbon
  ctx.fillStyle = '#f8e1dc'
  drawRoundRect(ctx, 430, 104, 540, 44, 22)
  ctx.fill()
  ctx.fillStyle = '#a8342f'
  ctx.font = 'bold 20px "Fredoka", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('TEST KITCHEN · CERTIFIED TMMi BURGER CHEF', w / 2, 133)

  // Main title
  ctx.fillStyle = '#3a2318'
  ctx.font = 'bold 54px "Fredoka", system-ui, sans-serif'
  ctx.fillText('Certificate of Assessment Mastery', w / 2, 220)

  ctx.fillStyle = '#6e5243'
  ctx.font = '24px "Nunito", system-ui, sans-serif'
  ctx.fillText('This certifies that', w / 2, 280)

  // Learner Name
  ctx.fillStyle = '#a8342f'
  ctx.font = 'bold 62px "Fredoka", system-ui, sans-serif'
  ctx.fillText(normalizeLearnerName(data.learnerName), w / 2, 360)

  // Name underline
  ctx.strokeStyle = '#d7c3ae'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(340, 386)
  ctx.lineTo(w - 340, 386)
  ctx.stroke()

  // Earned title pill
  ctx.fillStyle = '#e1f0e5'
  drawRoundRect(ctx, 420, 412, 560, 52, 26)
  ctx.fill()
  ctx.fillStyle = '#2f7652'
  ctx.font = 'bold 28px "Fredoka", system-ui, sans-serif'
  ctx.fillText(data.chefTitle, w / 2, 447)

  // Description
  ctx.fillStyle = '#6e5243'
  ctx.font = '22px "Nunito", system-ui, sans-serif'
  ctx.fillText(
    'has successfully completed all 6 TMMi v2.0 Level 2 Kitchen Stations (2.1–2.6)',
    w / 2,
    514,
  )
  ctx.fillText(
    'and demonstrated evidence-based TAMAR goal rating and stakeholder defense.',
    w / 2,
    546,
  )

  // KPI summary boxes
  const boxY = 594
  const boxW = 280
  const boxH = 122
  const gap = 36
  const startX = (w - (boxW * 3 + gap * 2)) / 2
  const showPositiveGain = data.learningGain !== null && data.learningGain > 0
  const middleKpi = showPositiveGain
    ? {
        label: 'LEARNING GAIN',
        value: `+${data.learningGain} (+${data.learningGainPct ?? 0} pts)`,
      }
    : {
        label: 'STATIONS',
        value: '6 / 6',
      }
  const kpis = [
    {
      label: 'PRE-TEST → POST-TEST',
      value: `${data.preScore ?? '—'}/${data.preTotal} → ${data.postScore ?? '—'}/${data.postTotal}`,
    },
    middleKpi,
    { label: 'KITCHEN SCORE', value: `${data.gameScore}/${data.gameMax || 32}` },
  ]

  kpis.forEach((item, idx) => {
    const x = startX + idx * (boxW + gap)
    ctx.fillStyle = '#fbf1e1'
    drawRoundRect(ctx, x, boxY, boxW, boxH, 16)
    ctx.fill()
    ctx.strokeStyle = 'rgba(87, 51, 38, 0.16)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.fillStyle = '#7d6455'
    ctx.font = 'bold 16px "Nunito", system-ui, sans-serif'
    ctx.fillText(item.label, x + boxW / 2, boxY + 42)

    ctx.fillStyle = '#3a2318'
    ctx.font = 'bold 30px "Fredoka", system-ui, sans-serif'
    ctx.fillText(item.value, x + boxW / 2, boxY + 86)
  })

  if (data.burger && typeof ctx.drawImage === 'function') {
    ctx.save()
    drawBurger(ctx, data.burger, w)
    ctx.restore()
  }

  // Official circular seal on bottom-right
  const sealX = w - 210
  const sealY = h - 154
  ctx.save()
  ctx.translate(sealX, sealY)
  ctx.fillStyle = '#fcefcc'
  ctx.beginPath()
  ctx.arc(0, 0, 74, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#c98d12'
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.setLineDash([5, 4])
  ctx.beginPath()
  ctx.arc(0, 0, 62, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = '#8a5d06'
  ctx.textAlign = 'center'
  ctx.font = 'bold 15px "Fredoka", system-ui, sans-serif'
  ctx.fillText('TMMi v2.0', 0, -16)
  ctx.font = 'bold 17px "Fredoka", system-ui, sans-serif'
  ctx.fillText('LEVEL 2', 0, 8)
  ctx.font = 'bold 14px "Nunito", system-ui, sans-serif'
  ctx.fillText('ASSESSMENT', 0, 28)
  ctx.restore()

  // Footer metadata on bottom-left
  ctx.textAlign = 'left'
  ctx.fillStyle = '#6e5243'
  ctx.font = '20px "Nunito", system-ui, sans-serif'
  ctx.fillText(`Completed: ${data.completionDate}`, 110, h - 154)
  ctx.fillStyle = '#7d6455'
  ctx.font = '16px "Nunito", system-ui, sans-serif'
  ctx.fillText(`Session ID: ${data.sessionId}`, 110, h - 120)

  return true
}

/** Triggers a client-side PNG download of the certificate using HTML5 Canvas. */
export function downloadCertificatePng(
  data: CertificateData,
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined,
): boolean {
  if (!doc) return false
  const canvas = doc.createElement('canvas')
  if (!renderCertificateToCanvas(canvas, data)) return false
  if (typeof canvas.toDataURL !== 'function') return false

  const dataUrl = canvas.toDataURL('image/png')
  const safeName = normalizeLearnerName(data.learnerName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const link = doc.createElement('a')
  link.href = dataUrl
  link.download = `tmmi-burger-chef-${safeName || 'assessor'}.png`
  doc.body.appendChild(link)
  link.click()
  doc.body.removeChild(link)
  return true
}
