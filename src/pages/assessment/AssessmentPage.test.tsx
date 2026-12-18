import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { AssessmentPage } from './AssessmentPage'
import {
  ASSESSMENT_QUESTION_POOL,
  drawBalancedAssessmentPair,
  gradeAssessment,
  POST_TEST_QUESTIONS,
  PRE_TEST_QUESTIONS,
  resolveQuestionsByIds,
  type GradedAssessment,
} from './questions'

function Harness({
  kind,
  onComplete,
}: {
  kind: 'pre-test' | 'post-test'
  onComplete: (result: GradedAssessment) => void
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  return (
    <AssessmentPage
      kind={kind}
      answers={answers}
      onAnswer={(qId, optId) => setAnswers((prev) => ({ ...prev, [qId]: optId }))}
      onComplete={onComplete}
    />
  )
}

describe('assessment', () => {
  it('grades answers accurately with LO and unit breakdowns', () => {
    const allCorrect = Object.fromEntries(
      PRE_TEST_QUESTIONS.map((q) => [q.id, q.correctOptionId]),
    )
    const full = gradeAssessment(PRE_TEST_QUESTIONS, allCorrect)
    expect(full.score).toBe(8)
    expect(full.total).toBe(8)
    const loTotal = Object.values(full.byObjective).reduce((sum, b) => sum + (b?.total ?? 0), 0)
    const unitTotal = Object.values(full.byUnit).reduce((sum, b) => sum + (b?.total ?? 0), 0)
    expect(loTotal).toBe(8)
    expect(unitTotal).toBe(8)
    expect(full.byUnit.K1?.total).toBeGreaterThan(0)
    expect(full.byUnit.K2?.total).toBeGreaterThan(0)
    expect(full.byUnit.K3?.total).toBeGreaterThan(0)
  })

  it('blocks submit until all 8 questions are answered and never leaks explanations during the test', () => {
    const onComplete = vi.fn()
    render(<Harness kind="pre-test" onComplete={onComplete} />)

    // Explanation text must not appear while taking the test
    expect(screen.queryByText(PRE_TEST_QUESTIONS[0].explanation)).toBeNull()

    // Jump to last question without answering all
    fireEvent.click(screen.getByRole('button', { name: 'Question 8' }))
    expect(
      screen.getByRole('button', { name: /Finish Pre-test & Start Orders/ }),
    ).toBeDisabled()

    // Answer all 8 questions
    PRE_TEST_QUESTIONS.forEach((q, idx) => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Question ${idx + 1}`) }))
      const targetOption = q.options.find((o) => o.id === q.correctOptionId)!
      fireEvent.click(screen.getByRole('radio', { name: targetOption.label }))
    })

    const submit = screen.getByRole('button', { name: /Finish Pre-test & Start Orders/ })
    expect(submit).toBeEnabled()
    fireEvent.click(submit)

    expect(onComplete).toHaveBeenCalledOnce()
    expect(onComplete.mock.calls[0][0].score).toBe(8)
    expect(onComplete.mock.calls[0][0].total).toBe(8)
  })

  it('renders post-test copy with 8 post-test questions', () => {
    render(
      <AssessmentPage
        kind="post-test"
        answers={{}}
        onAnswer={vi.fn()}
        onComplete={vi.fn()}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Final Check After Service' })).toBeInTheDocument()
    expect(screen.getByText(POST_TEST_QUESTIONS[0].prompt)).toBeInTheDocument()
  })

  it('maintains a 24-question balanced TMMi v2.0 + TAMAR pool (8 slots × 3 variants) without game jargon', () => {
    expect(ASSESSMENT_QUESTION_POOL).toHaveLength(24)

    for (let slot = 1; slot <= 8; slot += 1) {
      expect(ASSESSMENT_QUESTION_POOL.filter((q) => q.slot === slot)).toHaveLength(3)
    }

    for (const q of ASSESSMENT_QUESTION_POOL) {
      const combined = `${q.prompt} ${q.options.map((o) => o.label).join(' ')}`
      expect(combined).not.toMatch(/\b(Burger|Back to Grill|Discard|Chef|Patty|Kitchen)\b/i)
      expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true)
      expect(q.sourcePage).toMatch(/pp?\. \d+/)
    }

    const slot4Text = ASSESSMENT_QUESTION_POOL.filter((q) => q.slot === 4)
      .map((q) => `${q.prompt} ${q.options.map((o) => o.label).join(' ')} ${q.explanation}`)
      .join(' ')
    expect(slot4Text).toMatch(/practice consistency/i)
    expect(slot4Text).toMatch(/not test pass rates/i)
    expect(slot4Text).toMatch(/Level 1/i)
    expect(slot4Text).toMatch(/L or F/i)

    const objectives = new Set(ASSESSMENT_QUESTION_POOL.map((q) => q.learningObjective))
    expect(objectives).toEqual(new Set(['LO1', 'LO2', 'LO3']))

    const { preQuestionIds, postQuestionIds } = drawBalancedAssessmentPair()
    expect(preQuestionIds).toHaveLength(8)
    expect(postQuestionIds).toHaveLength(8)
    expect(new Set([...preQuestionIds, ...postQuestionIds]).size).toBe(16)

    const pre = resolveQuestionsByIds(preQuestionIds, 'pre-test')
    const post = resolveQuestionsByIds(postQuestionIds, 'post-test')
    expect(pre.map((q) => q.slot)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(post.map((q) => q.slot)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(PRE_TEST_QUESTIONS.map((q) => q.id).some((id) => POST_TEST_QUESTIONS.some((p) => p.id === id))).toBe(false)
  })

  it('shuffles option positions deterministically per session across A/B/C/D while preserving grading', () => {
    const ids = PRE_TEST_QUESTIONS.map((q) => q.id)
    const runA1 = resolveQuestionsByIds(ids, 'pre-test', 'tk-seed-alpha')
    const runA2 = resolveQuestionsByIds(ids, 'pre-test', 'tk-seed-alpha')
    expect(runA1).toEqual(runA2)

    const seenPositions = new Set<number>()
    for (const seed of ['tk-seed-1', 'tk-seed-2', 'tk-seed-3', 'tk-seed-4']) {
      const shuffled = resolveQuestionsByIds(ids, 'pre-test', seed)
      for (const q of shuffled) {
        seenPositions.add(q.options.findIndex((o) => o.id === q.correctOptionId))
      }
      const answers = Object.fromEntries(shuffled.map((q) => [q.id, q.correctOptionId]))
      expect(gradeAssessment(shuffled, answers).score).toBe(8)
    }

    expect(seenPositions).toEqual(new Set([0, 1, 2, 3]))
  })
})
