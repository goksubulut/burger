import { useState } from 'react'
import type { Classification } from '../types/game'
import { characters } from '../ui/assets'
import { Badge, Button, Icon, Modal, StepProgress } from '../ui/components'
import styles from './ChefOnboardingModal.module.css'

export interface ChefOnboardingModalProps {
  open: boolean
  onComplete: () => void
  onSkip: () => void
}

const SLIDE_EYEBROWS = ['Step 1 of 3', 'Step 2 of 3', 'Step 3 of 3'] as const

const PRACTICE_FEEDBACK: Record<
  Classification,
  {
    mood: 'chef_excited' | 'chef_thoughtful' | 'chef_curious'
    good: boolean
    text: string
  }
> = {
  grill: {
    mood: 'chef_excited',
    good: true,
    text: 'Spot on! It relates to testing, but an unsigned note is missing a real plan—straight to the Grill.',
  },
  burger: {
    mood: 'chef_thoughtful',
    good: false,
    text: 'Careful, Chef! A vague sticky note doesn’t prove a real test plan exists—try Back to Grill.',
  },
  trash: {
    mood: 'chef_curious',
    good: false,
    text: 'Close! It actually mentions testing, so it’s related—just incomplete. Back to Grill fits best.',
  },
}

function OnboardingBody({
  slide,
  practicePick,
  setPracticePick,
  onSkip,
}: {
  slide: number
  practicePick: Classification | null
  setPracticePick: (pick: Classification | null) => void
  onSkip: () => void
}) {
  const practiceInfo = practicePick ? PRACTICE_FEEDBACK[practicePick] : null

  return (
    <div className={styles.body}>
      <div className={styles.progressRow}>
        <StepProgress current={slide + 1} total={3} label="Quick intro steps" />
        <Button variant="ghost" size="sm" onClick={onSkip}>
          Skip
        </Button>
      </div>

      {slide === 0 && (
        <div className={styles.slide}>
          <div className={styles.copy}>
            <h3 className={styles.heading}>Welcome to the Pass!</h3>
            <p className={styles.lead}>
              Welcome to the Test Kitchen, Chef! Six orders, one Friday Feast release incident—sort
              real records, rate the TMMi goal, and defend your call.
            </p>
            <div className={styles.chips}>
              <div className={styles.chipCard}>
                <Icon name="order" size="sm" />
                <div>
                  <p className={styles.chipTitle}>Order Ticket</p>
                  <p className={styles.chipText}>Shows your target TMMi Level 2 goal.</p>
                </div>
              </div>
              <div className={styles.chipCard}>
                <Icon name="recipe" size="sm" />
                <div>
                  <p className={styles.chipTitle}>Recipe Card</p>
                  <p className={styles.chipText}>Open anytime for a quick TMMi refresher.</p>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.chefWrap}>
            <img src={characters.chef_happy} alt="Chef welcoming you" className={styles.chefImg} />
          </div>
        </div>
      )}

      {slide === 1 && (
        <div className={styles.slide}>
          <div className={styles.copy}>
            <h3 className={styles.heading}>Try One Card!</h3>
            <div className={styles.sampleCard}>
              <span className={styles.sampleEyebrow}>Sample Record · Sticky Note</span>
              <p className={styles.sampleText}>
                “We’ll probably test the checkout before Friday if we have time.” — Unsigned desk
                note
              </p>
            </div>

            <div className={styles.practiceGrid} role="group" aria-label="Try sorting sample card">
              <button
                type="button"
                className={`${styles.zoneBtn} ${styles.zoneBurger}`}
                data-picked={practicePick === 'burger' ? 'true' : undefined}
                aria-pressed={practicePick === 'burger'}
                onClick={() => setPracticePick('burger')}
              >
                <Icon name="burger" size="sm" />
                <span className={styles.zoneTitle}>Add to Burger</span>
                <span className={styles.zoneSub}>Supporting</span>
              </button>

              <button
                type="button"
                className={`${styles.zoneBtn} ${styles.zoneGrill}`}
                data-picked={practicePick === 'grill' ? 'true' : undefined}
                aria-pressed={practicePick === 'grill'}
                onClick={() => setPracticePick('grill')}
              >
                <Icon name="grill" size="sm" />
                <span className={styles.zoneTitle}>Back to Grill</span>
                <span className={styles.zoneSub}>Insufficient</span>
              </button>

              <button
                type="button"
                className={`${styles.zoneBtn} ${styles.zoneTrash}`}
                data-picked={practicePick === 'trash' ? 'true' : undefined}
                aria-pressed={practicePick === 'trash'}
                onClick={() => setPracticePick('trash')}
              >
                <Icon name="trash" size="sm" />
                <span className={styles.zoneTitle}>Discard</span>
                <span className={styles.zoneSub}>Irrelevant</span>
              </button>
            </div>

            {practiceInfo && (
              <p
                className={`${styles.feedbackBox} ${
                  practiceInfo.good ? styles.feedbackGood : styles.feedbackTry
                }`}
                role="status"
              >
                {practiceInfo.text}
              </p>
            )}
          </div>

          <div className={styles.chefWrap}>
            <img
              src={characters[practiceInfo?.mood ?? 'chef_curious']}
              alt="Chef reacting to your practice choice"
              className={styles.chefImg}
            />
          </div>
        </div>
      )}

      {slide === 2 && (
        <div className={styles.slide}>
          <div className={styles.copy}>
            <h3 className={styles.heading}>You’re Ready to Cook!</h3>
            <p className={styles.lead}>Every order follows the same quick three-step rhythm:</p>
            <div className={styles.loopStrip}>
              <Badge tone="k1">1. Sort cards</Badge>
              <span aria-hidden="true">→</span>
              <Badge tone="k2">2. Rate the goal</Badge>
              <span aria-hidden="true">→</span>
              <Badge tone="k3">3. Answer the customer</Badge>
            </div>
            <div className={styles.hintNote}>
              <Icon name="chef_hat" size="sm" />
              <span>
                You have <strong>3 Chef’s Choice hints</strong> across the shift, and your progress
                is auto-saved on every move.
              </span>
            </div>
          </div>
          <div className={styles.chefWrap}>
            <img src={characters.chef_excited} alt="Chef ready to cook" className={styles.chefImg} />
          </div>
        </div>
      )}

    </div>
  )
}

export function ChefOnboardingModal({ open, onComplete, onSkip }: ChefOnboardingModalProps) {
  const [slide, setSlide] = useState(0)
  const [practicePick, setPracticePick] = useState<Classification | null>(null)

  const handleClose = () => {
    setSlide(0)
    setPracticePick(null)
    onSkip()
  }

  const handleComplete = () => {
    setSlide(0)
    setPracticePick(null)
    onComplete()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      eyebrow={SLIDE_EYEBROWS[slide] ?? 'Quick intro'}
      title="Chef’s 15-Second Briefing"
      size="md"
      footer={
        open ? (
          <div className={styles.footer}>
            <Button
              variant="secondary"
              disabled={slide === 0}
              leadingIcon={<Icon name="back" size="sm" />}
              onClick={() => setSlide(Math.max(0, slide - 1))}
            >
              Back
            </Button>

            <div className={styles.footerRight}>
              {slide < 2 ? (
                <Button
                  trailingIcon={<Icon name="next" size="sm" />}
                  onClick={() => setSlide(slide + 1)}
                >
                  Next
                </Button>
              ) : (
                <Button leadingIcon={<Icon name="play" size="sm" />} onClick={handleComplete}>
                  Let’s Cook!
                </Button>
              )}
            </div>
          </div>
        ) : undefined
      }
    >
      {open && (
        <OnboardingBody
          slide={slide}
          practicePick={practicePick}
          setPracticePick={setPracticePick}
          onSkip={handleClose}
        />
      )}
    </Modal>
  )
}
