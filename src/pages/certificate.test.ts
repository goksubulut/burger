import { describe, expect, it, vi } from 'vitest'
import {
  downloadCertificatePng,
  formatConstructiveLearningGain,
  normalizeLearnerName,
  renderCertificateToCanvas,
  resolveChefTitle,
  type CertificateData,
} from './certificate'

function createMockCanvasContext(): CanvasRenderingContext2D {
  const gradient = { addColorStop: vi.fn() }
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    fillRect: vi.fn(),
    createRadialGradient: vi.fn(() => gradient),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    roundRect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    setLineDash: vi.fn(),
  } as unknown as CanvasRenderingContext2D
}

const sampleData: CertificateData = {
  learnerName: 'Zeynep Chef',
  chefTitle: 'Certified TMMi Master Chef',
  preScore: 3,
  preTotal: 8,
  postScore: 7,
  postTotal: 8,
  learningGain: 4,
  learningGainPct: 50,
  gameScore: 28,
  gameMax: 32,
  completionDate: 'Dec 18, 2026',
  sessionId: 'tk-cert1234',
}

describe('certificate', () => {
  it('defaults blank learner names to TMMi Assessor', () => {
    expect(normalizeLearnerName('')).toBe('TMMi Assessor')
    expect(normalizeLearnerName('   ')).toBe('TMMi Assessor')
    expect(normalizeLearnerName('  Ada Lovelace  ')).toBe('Ada Lovelace')
  })

  it('resolves earned chef titles by post-test accuracy band', () => {
    expect(resolveChefTitle(8, 8)).toBe('Certified TMMi Master Chef')
    expect(resolveChefTitle(7, 8)).toBe('Certified TMMi Master Chef')
    expect(resolveChefTitle(5, 8)).toBe('TMMi Sous-Chef')
    expect(resolveChefTitle(4, 8)).toBe('TMMi Line Assessor')
  })

  it('draws the served burger and its quality medal when the burger art is loaded', () => {
    const ctx = createMockCanvasContext()
    const drawImage = vi.fn()
    Object.assign(ctx, { drawImage })
    const canvas = { width: 0, height: 0, getContext: vi.fn(() => ctx) } as unknown as HTMLCanvasElement
    const img = {} as CanvasImageSource
    renderCertificateToCanvas(canvas, {
      ...sampleData,
      burger: { plate: img, medal: img, quality: 75, layers: [{ image: img, top: 370 }, { image: img, top: 195 }] },
    })
    // plate + 2 layers + medal
    expect(drawImage).toHaveBeenCalledTimes(4)
    expect((ctx.fillText as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[0])).toContain('75%')
  })

  it('renders certificate artwork onto an HTML5 canvas and triggers PNG download', () => {
    const ctx = createMockCanvasContext()
    const fillTextSpy = ctx.fillText as unknown as ReturnType<typeof vi.fn>
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ctx),
      toDataURL: vi.fn(() => 'data:image/png;base64,FAKEPNG'),
    } as unknown as HTMLCanvasElement

    expect(renderCertificateToCanvas(canvas, sampleData)).toBe(true)
    expect(canvas.width).toBe(1400)
    expect(canvas.height).toBe(960)
    const renderedText = fillTextSpy.mock.calls.map((c) => c[0])
    expect(renderedText).toContain('Zeynep Chef')
    expect(renderedText).toContain('Certified TMMi Master Chef')
    expect(renderedText).toContain('TMMi v2.0')

    const clickSpy = vi.fn()
    const link = { href: '', download: '', click: clickSpy } as unknown as HTMLAnchorElement
    const mockDoc = {
      createElement: vi.fn((tag: string) => (tag === 'canvas' ? canvas : link)),
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
    } as unknown as Document

    expect(downloadCertificatePng(sampleData, mockDoc)).toBe(true)
    expect(link.download).toBe('tmmi-burger-chef-zeynep-chef.png')
    expect(link.href).toBe('data:image/png;base64,FAKEPNG')
    expect(clickSpy).toHaveBeenCalledOnce()
  })

  it('replaces non-positive learning gain with STATIONS 6 / 6 on the PNG certificate and formats gain constructively', () => {
    const ctx = createMockCanvasContext()
    const fillTextSpy = ctx.fillText as unknown as ReturnType<typeof vi.fn>
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ctx),
    } as unknown as HTMLCanvasElement

    renderCertificateToCanvas(canvas, {
      ...sampleData,
      preScore: 6,
      postScore: 4,
      learningGain: -2,
      learningGainPct: -25,
    })

    const renderedText = fillTextSpy.mock.calls.map((c) => c[0])
    expect(renderedText).toContain('STATIONS')
    expect(renderedText).toContain('6 / 6')
    expect(renderedText).not.toContain('LEARNING GAIN')
    expect(renderedText).not.toContain('-2 (-25 pts)')

    expect(formatConstructiveLearningGain(6, 4, -2, -25, 8, 8)).toMatchObject({
      value: '6/8 → 4/8',
      subtext: 'Pre-test → Post-test · Review recommended',
      badgeText: 'Pre 6/8 → Post 4/8 · Review recommended',
    })
    expect(formatConstructiveLearningGain(5, 5, 0, 0)).toMatchObject({
      value: 'Steady (0)',
    })
  })
})
