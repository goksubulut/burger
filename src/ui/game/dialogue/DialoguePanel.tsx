import { AnimatePresence, motion } from 'motion/react'
import { useId, type ReactNode } from 'react'
import { Badge, Icon } from '../../components'
import { characters } from '../../assets'
import type { ChefMood } from '../../assets'
import type { Defense, ObjectionView } from '../../../types/game'
import { SpeechBubble } from './SpeechBubble'
import styles from './dialogue.module.css'

export interface DialoguePanelProps {
  objection: ObjectionView
  value: Partial<Defense>
  onChange: (value: Partial<Defense>) => void
}

const pop = { type: 'spring', stiffness: 520, damping: 30 } as const

/**
 * Defend step: the customer's claim, the chef's answer being composed, and the two choices
 * (a record and a reasoning). Nothing here reveals which answer is right.
 */
export function DialoguePanel({ objection, value, onChange }: DialoguePanelProps) {
  const name = useId()
  const record = objection.evidenceOptions.find((e) => e.id === value.evidenceId)
  const reason = objection.justifications.find((j) => j.id === value.justificationId)
  const chefMood: ChefMood = record && reason ? 'excited' : record || reason ? 'thoughtful' : 'neutral'

  const stakeholderRole = objection.stakeholderRole ?? 'Company Stakeholder'

  return (
    <div className={styles.panel}>
      <div className={styles.conversation}>
        <div className={styles.stakeholderBar}>
          <Badge tone="accent" icon={<Icon name="dialogue" size={14} />}>
            {stakeholderRole}
          </Badge>
        </div>
        <div className={styles.claim}>
          <span className={styles.quoteMark} aria-hidden="true">
            “
          </span>
          <SpeechBubble tone="customer" tail="left" key={objection.customerLine}>
            {objection.customerLine}
          </SpeechBubble>
        </div>

        <div className={styles.answer}>
          <SpeechBubble tone="chef" tail="right" delay={0.35}>
            <p className={styles.draft} aria-live="polite">
              <span>I’d point to </span>
              <Slot choice={record?.id} placeholder="a record">
                {record && (
                  <>
                    <b>{record.id}</b> {record.title}
                  </>
                )}
              </Slot>
              <span>, because </span>
              <Slot choice={reason?.id} placeholder="your reasoning">
                {reason?.label}
              </Slot>
              <span>.</span>
            </p>
          </SpeechBubble>
          <div className={styles.chef} aria-hidden="true">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={chefMood}
                src={characters[`chef_${chefMood}`]}
                alt=""
                initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              />
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className={styles.choices}>
        <fieldset className={styles.group}>
          <legend className={styles.legend}>
            <span className={styles.stepNo}>1</span> Pick the record
          </legend>
          <div className={styles.records}>
            {objection.evidenceOptions.map((e, i) => {
              const checked = e.id === value.evidenceId
              return (
                <Choice
                  key={e.id}
                  name={`${name}-record`}
                  checked={checked}
                  index={i}
                  onSelect={() => onChange({ ...value, evidenceId: e.id })}
                  layoutId={`${name}-record-hl`}
                  label={`${e.id} ${e.title}`}
                >
                  <span className={styles.recordId}>{e.id}</span>
                  <span className={styles.recordTitle}>{e.title}</span>
                </Choice>
              )
            })}
          </div>
        </fieldset>

        <fieldset className={styles.group}>
          <legend className={styles.legend}>
            <span className={styles.stepNo}>2</span> Choose your reasoning
          </legend>
          <div className={styles.reasons}>
            {objection.justifications.map((j, i) => (
              <Choice
                key={j.id}
                name={`${name}-reason`}
                checked={j.id === value.justificationId}
                index={i + objection.evidenceOptions.length}
                onSelect={() => onChange({ ...value, justificationId: j.id })}
                layoutId={`${name}-reason-hl`}
                label={j.label}
              >
                <span className={styles.reasonText}>{j.label}</span>
              </Choice>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  )
}

function Slot({ choice, placeholder, children }: { choice?: string; placeholder: string; children?: ReactNode }) {
  return (
    <span className={styles.slotWrap}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={choice ?? 'empty'}
          className={choice ? styles.slotFilled : styles.slotEmpty}
          initial={{ opacity: 0, y: 8, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.92 }}
          transition={pop}
        >
          {choice ? children : placeholder}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

interface ChoiceProps {
  name: string
  checked: boolean
  index: number
  label: string
  layoutId: string
  onSelect: () => void
  children: ReactNode
}

function Choice({ name, checked, index, label, layoutId, onSelect, children }: ChoiceProps) {
  return (
    <motion.label
      className={styles.choice}
      data-checked={checked || undefined}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.4, delay: 0.5 + index * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className={styles.radio} aria-label={label} />
      {checked && <motion.span layoutId={layoutId} className={styles.choiceHl} transition={pop} />}
      {children}
    </motion.label>
  )
}
