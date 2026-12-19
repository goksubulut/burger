import { useId, useState } from 'react'
import { Button, Modal } from '../../components'
import type { EvidenceCardData, Option } from '../../../types/game'
import styles from './classify.module.css'

export interface MissingInfoDialogProps {
  card: EvidenceCardData | null
  options: Option[]
  value?: string
  onChoose: (optionId: string) => void
  onClose: () => void
}

/** Asked when a card goes back to the grill: what would make this evidence sufficient? */
export function MissingInfoDialog({
  card,
  options,
  value,
  onChoose,
  onClose,
}: MissingInfoDialogProps) {
  return (
    <MissingInfoModalInner
      key={card?.id ?? 'closed'}
      card={card}
      options={options}
      value={value}
      onChoose={onChoose}
      onClose={onClose}
    />
  )
}

function MissingInfoModalInner({
  card,
  options,
  value,
  onChoose,
  onClose,
}: MissingInfoDialogProps) {
  const [choice, setChoice] = useState(value)
  const groupName = useId()
  const formId = useId()
  const manyOptions = options.length > 3

  const handleSave = () => {
    if (!choice) return
    onChoose(choice)
    onClose()
  }

  return (
    <Modal
      open={Boolean(card)}
      onClose={onClose}
      eyebrow="Back to Grill"
      title="What is missing?"
      size={manyOptions ? 'lg' : 'md'}
      footer={
        card ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Later
            </Button>
            <Button type="submit" form={formId} disabled={!choice} onClick={handleSave}>
              Save
            </Button>
          </>
        ) : undefined
      }
    >
      {card && (
        <form
          id={formId}
          className={styles.missingForm}
          onSubmit={(e) => {
            e.preventDefault()
            handleSave()
          }}
        >
          <p className={styles.missingLead}>
            <strong>{card.title}</strong> is relevant but not enough on its own. Choose the
            information it lacks.
          </p>
          <fieldset className={styles.options} data-many={manyOptions || undefined}>
            <legend className="tk-visually-hidden">Missing information</legend>
            {options.map((o) => (
              <label
                key={o.id}
                className={styles.option}
                data-checked={choice === o.id || undefined}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={o.id}
                  checked={choice === o.id}
                  onChange={() => setChoice(o.id)}
                />
                <span>{o.label}</span>
              </label>
            ))}
          </fieldset>
        </form>
      )}
    </Modal>
  )
}
