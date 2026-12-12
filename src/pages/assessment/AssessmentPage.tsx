import { useId, useState } from 'react'
import type { AssessmentKind } from '../../storage'
import { Badge, Button, Icon, Panel, ProgressBar } from '../../ui/components'
import { PageShell } from '../PageShell'
import {
  getQuestionsForKind,
  gradeAssessment,
  type AssessmentQuestion,
  type GradedAssessment,
} from './questions'
import styles from './AssessmentPage.module.css'

export interface AssessmentPageProps {
  kind: AssessmentKind
  questions?: AssessmentQuestion[]
  answers: Record<string, string>
  onAnswer: (questionId: string, optionId: string) => void
  onComplete: (result: GradedAssessment) => void
  onGoHome?: () => void
}

const COPY: Record<
  AssessmentKind,
  {
    badge: string
    title: string
    subtitle: string
    submitLabel: string
  }
> = {
  'pre-test': {
    badge: 'Pre-test · 8 Questions',
    title: 'Before You Enter the Kitchen',
    subtitle:
      'Answer these 8 quick baseline questions about TMMi Level 2. Your answers are saved automatically and compared with your post-test at the end—no scores are revealed yet.',
    submitLabel: 'Finish Pre-test & Start Orders',
  },
  'post-test': {
    badge: 'Post-test · 8 Questions',
    title: 'Final Check After Service',
    subtitle:
      'Now that you have completed all 6 orders, answer these 8 questions to measure your learning gain and unlock your full Results screen.',
    submitLabel: 'Submit Post-test & View Results',
  },
}

export function AssessmentPage({
  kind,
  questions = getQuestionsForKind(kind),
  answers,
  onAnswer,
  onComplete,
  onGoHome,
}: AssessmentPageProps) {
  const firstUnanswered = questions.findIndex((q) => !answers[q.id])
  const [index, setIndex] = useState(firstUnanswered >= 0 ? firstUnanswered : 0)
  const groupName = useId()

  const copy = COPY[kind]
  const current = questions[index] ?? questions[0]
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length
  const remaining = questions.length - answeredCount
  const allAnswered = remaining === 0
  const isLast = index === questions.length - 1

  const handleSubmit = () => {
    if (!allAnswered) return
    onComplete(gradeAssessment(questions, answers))
  }

  return (
    <PageShell
      width="narrow"
      meta={<Badge tone={kind === 'pre-test' ? 'info' : 'accent'}>{copy.badge}</Badge>}
      actions={
        onGoHome ? (
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="home" size="sm" />}
            onClick={onGoHome}
          >
            Main Menu
          </Button>
        ) : undefined
      }
      onGoHome={onGoHome}
    >
      <Panel tone="plum" padding="md">
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{copy.title}</h1>
            <Badge tone={allAnswered ? 'success' : 'neutral'}>
              {answeredCount}/{questions.length} answered
            </Badge>
          </div>
          <p className={styles.lead}>{copy.subtitle}</p>
          <ProgressBar
            value={answeredCount}
            max={questions.length}
            label={`${kind} completion`}
            tone={allAnswered ? 'green' : 'accent'}
          />
          <ol className={styles.navPills} aria-label="Question navigation">
            {questions.map((q, i) => {
              const answered = Boolean(answers[q.id])
              const isCurrent = i === index
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    className={styles.pill}
                    data-answered={answered ? 'true' : undefined}
                    data-current={isCurrent ? 'true' : undefined}
                    aria-current={isCurrent ? 'step' : undefined}
                    aria-label={`Question ${i + 1}${answered ? ' (answered)' : ''}`}
                    onClick={() => setIndex(i)}
                  >
                    {i + 1}
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </Panel>

      <Panel
        eyebrow={`Question ${index + 1} of ${questions.length}`}
        tone="red"
        padding="lg"
        aside={
          <div className={styles.questionMeta}>
            <Badge tone={current.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>{current.unit}</Badge>
            <Badge tone="neutral">{current.learningObjective}</Badge>
          </div>
        }
      >
        <p id={`${groupName}-prompt`} className={styles.prompt}>
          {current.prompt}
        </p>

        <fieldset className={styles.options} aria-labelledby={`${groupName}-prompt`}>
          {current.options.map((option, optIndex) => {
            const checked = answers[current.id] === option.id
            const inputId = `${groupName}-${current.id}-${option.id}`
            const optionLetter = String.fromCharCode(65 + optIndex)
            return (
              <label
                key={option.id}
                htmlFor={inputId}
                className={styles.option}
                data-checked={checked ? 'true' : undefined}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={`${groupName}-${current.id}`}
                  value={option.id}
                  checked={checked}
                  onChange={() => onAnswer(current.id, option.id)}
                  className={styles.radio}
                />
                <span className={styles.optionKey} aria-hidden="true">
                  {optionLetter}
                </span>
                <span className={styles.optionLabel}>{option.label}</span>
              </label>
            )
          })}
        </fieldset>

        <footer className={styles.footer}>
          <Button
            variant="secondary"
            disabled={index === 0}
            leadingIcon={<Icon name="back" size="sm" />}
            onClick={() => setIndex((cur) => Math.max(0, cur - 1))}
          >
            Previous
          </Button>

          <div className={styles.footerRight}>
            {!allAnswered && (
              <span className={styles.hintText}>
                {remaining} {remaining === 1 ? 'question' : 'questions'} left to submit
              </span>
            )}
            {!isLast ? (
              <Button
                variant={answers[current.id] ? 'primary' : 'secondary'}
                trailingIcon={<Icon name="next" size="sm" />}
                onClick={() => setIndex((cur) => Math.min(questions.length - 1, cur + 1))}
              >
                Next Question
              </Button>
            ) : (
              <Button
                disabled={!allAnswered}
                leadingIcon={<Icon name="approved" size="sm" />}
                onClick={handleSubmit}
              >
                {copy.submitLabel}
              </Button>
            )}
          </div>
        </footer>
      </Panel>
    </PageShell>
  )
}
