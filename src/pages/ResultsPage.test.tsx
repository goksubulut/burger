import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createFreshSession, buildPilotExport, type SessionData } from '../storage'
import { POST_TEST_QUESTIONS } from './assessment/questions'
import { ResultsPage } from './ResultsPage'

function makeCompletedSession(): SessionData {
  const base = createFreshSession(() => '2026-12-12T10:00:00.000Z')
  return {
    ...base,
    sessionId: 'tk-pilot999',
    completedAt: '2026-12-12T10:36:00.000Z',
    currentStage: 'results',
    resumeStage: 'results',
    preTest: {
      answers: { 'pre-1': 'b' },
      score: 3,
      total: 8,
      byObjective: {
        LO1: { correct: 1, total: 3 },
        LO2: { correct: 1, total: 2 },
        LO3: { correct: 1, total: 3 },
      },
      completedAt: '2026-12-12T10:04:00.000Z',
    },
    postTest: {
      answers: Object.fromEntries(POST_TEST_QUESTIONS.map((q) => [q.id, q.correctOptionId])),
      score: 7,
      total: 8,
      byObjective: {
        LO1: { correct: 3, total: 3 },
        LO2: { correct: 2, total: 2 },
        LO3: { correct: 2, total: 3 },
      },
      completedAt: '2026-12-12T10:35:00.000Z',
    },
    stageTimingsMs: {
      'pre-test': 240000,
      game: 1500000,
      'post-test': 210000,
    },
    game: {
      ...base.game,
      hintsUsed: 1,
      currentOrderNumber: 6,
      totalOrders: 6,
      lastPhase: 'completed',
      score: 14,
      maxScore: 17,
      completedOrders: [
        {
          orderId: 'o1',
          orderNumber: 1,
          unit: 'K1',
          processArea: '2.1 Test Policy and Strategy',
          earned: 5,
          max: 6,
          evidenceCorrect: 3,
          evidenceTotal: 4,
          ratingPlayer: 'partially-achieved',
          ratingExpert: 'partially-achieved',
          ratingCorrect: true,
          defenseEvidenceId: 'E11',
          defenseJustificationId: 'j-1',
          defenseCorrect: true,
          evidenceDecisions: [],
          completedAt: '2026-12-12T10:12:00.000Z',
        },
        {
          orderId: 'o3',
          orderNumber: 3,
          unit: 'K2',
          processArea: '2.2 Test Planning',
          earned: 5,
          max: 6,
          evidenceCorrect: 3,
          evidenceTotal: 4,
          ratingPlayer: 'partially-achieved',
          ratingExpert: 'partially-achieved',
          ratingCorrect: true,
          defenseEvidenceId: 'E31',
          defenseJustificationId: 'j-1',
          defenseCorrect: true,
          evidenceDecisions: [],
          completedAt: '2026-12-12T10:20:00.000Z',
        },
        {
          orderId: 'o5',
          orderNumber: 5,
          unit: 'K3',
          processArea: '2.4 Test Design and Execution',
          earned: 4,
          max: 5,
          evidenceCorrect: 2,
          evidenceTotal: 3,
          ratingPlayer: 'partially-achieved',
          ratingExpert: 'partially-achieved',
          ratingCorrect: true,
          defenseEvidenceId: 'E51',
          defenseJustificationId: 'j-1',
          defenseCorrect: true,
          evidenceDecisions: [],
          completedAt: '2026-12-12T10:28:00.000Z',
        },
      ],
    },
  }
}

describe('ResultsPage', () => {
  it('renders unit breakdown, pre/post learning gain, post-test review, and restart modal', () => {
    const onRestart = vi.fn()
    const onBackToMenu = vi.fn()

    render(
      <ResultsPage
        session={makeCompletedSession()}
        onRestart={onRestart}
        onBackToMenu={onBackToMenu}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Your TMMi Level 2 Results' })).toBeInTheDocument()
    expect(screen.getByText('14/17')).toBeInTheDocument()
    expect(screen.getByText('3/8')).toBeInTheDocument()
    expect(screen.getByText('7/8')).toBeInTheDocument()
    expect(screen.getByText(/Gain: \+4 \(\+50 pts\)/)).toBeInTheDocument()
    expect(screen.getByText(/Anonymous Session ID: tk-pilot999/)).toBeInTheDocument()

    // TAMAR Level 2 Assessment Verdict card
    expect(screen.getByRole('heading', { name: 'Level 2 Assessment Verdict' })).toBeInTheDocument()
    expect(screen.getAllByText('TMMi Level 1 (Initial)').length).toBeGreaterThan(0)
    expect(screen.getByText(/TAMAR Roll-up Rule:/)).toBeInTheDocument()

    // Certified TMMi Burger Chef certificate card
    expect(screen.getByRole('heading', { name: 'Certified TMMi Burger Chef' })).toBeInTheDocument()
    expect(screen.getByText('TMMi Assessor')).toBeInTheDocument()
    const nameInput = screen.getByLabelText(/Your name on certificate/i)
    fireEvent.change(nameInput, { target: { value: 'Zeynep Chef' } })
    expect(screen.getByText('Zeynep Chef')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Download Certificate \(PNG\)/ })).toBeInTheDocument()

    // Expand post-test answer review
    fireEvent.click(screen.getByRole('button', { name: /Review Post-test Answers/ }))
    expect(screen.getByText(POST_TEST_QUESTIONS[0].explanation)).toBeInTheDocument()

    // Confirm restart modal
    fireEvent.click(screen.getByRole('button', { name: /Play Again/ }))
    const dialog = screen.getByRole('dialog', { name: 'Start a new run?' })
    fireEvent.click(within(dialog).getByRole('button', { name: /Reset & Play Again/ }))
    expect(onRestart).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Back to Main Menu/ }))
    expect(onBackToMenu).toHaveBeenCalledOnce()
  })

  it('displays constructive pre -> post framing for negative gain and Steady (0) for zero gain while keeping signed pilot export', () => {
    const base = makeCompletedSession()
    const negativeSession: SessionData = {
      ...base,
      preTest: { ...base.preTest, score: 6, total: 8 },
      postTest: { ...base.postTest, score: 4, total: 8 },
    }
    expect(buildPilotExport(negativeSession).learningGain.absolute).toBe(-2)

    const { rerender } = render(
      <ResultsPage session={negativeSession} onRestart={vi.fn()} onBackToMenu={vi.fn()} />,
    )

    expect(screen.getAllByText('6/8 → 4/8').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText(/Pre-test → Post-test · Review recommended/).length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByText('-2')).toBeNull()
    expect(screen.getByText('6 / 6')).toBeInTheDocument()

    const steadySession: SessionData = {
      ...base,
      preTest: { ...base.preTest, score: 5, total: 8 },
      postTest: { ...base.postTest, score: 5, total: 8 },
    }
    rerender(<ResultsPage session={steadySession} onRestart={vi.fn()} onBackToMenu={vi.fn()} />)
    expect(screen.getAllByText('Steady (0)').length).toBeGreaterThanOrEqual(2)
  })
})
