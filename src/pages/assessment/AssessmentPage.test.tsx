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
    expect(full.byObjective.LO1).toEqual({ correct: 3, total: 3 })
    expect(full.byObjective.LO2).toEqual({ correct: 2, total: 2 })
    expect(full.byObjective.LO3).toEqual({ correct: 3, total: 3 })
    expect(full.byUnit.K1).toEqual({ correct: 2, total: 2 })
    expect(full.byUnit.K2).toEqual({ correct: 3, total: 3 })
    expect(full.byUnit.K3).toEqual({ correct: 3, total: 3 })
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

  it('draws balanced non-overlapping pre/post pairs from a jargon-free 24-question pool', () => {
    expect(ASSESSMENT_QUESTION_POOL).toHaveLength(24)

    // Ensure no kitchen/game-mechanic jargon leaks into academic questions or options
    for (const q of ASSESSMENT_QUESTION_POOL) {
      const combined = `${q.prompt} ${q.options.map((o) => o.label).join(' ')}`
      expect(combined).not.toMatch(/Add to Burger|Back to Grill|Discard/i)
    }

    const { preQuestionIds, postQuestionIds } = drawBalancedAssessmentPair(() => 0.42)
    expect(preQuestionIds).toHaveLength(8)
    expect(postQuestionIds).toHaveLength(8)
    expect(preQuestionIds.filter((id) => postQuestionIds.includes(id))).toHaveLength(0)

    const pre = resolveQuestionsByIds(preQuestionIds, 'pre-test')
    const post = resolveQuestionsByIds(postQuestionIds, 'post-test')
    expect(pre.map((q) => q.unit)).toEqual(post.map((q) => q.unit))
    expect(pre.map((q) => q.learningObjective)).toEqual(post.map((q) => q.learningObjective))
  })
})
