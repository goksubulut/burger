import type { OrderContent } from '../types/game'
import { VALID_CLASSIFICATIONS, VALID_GOAL_RATINGS } from './ratingOptions'

export interface OrderValidationResult {
  valid: boolean
  errors: string[]
}

/** Error thrown when `OrderContent[]` fails structural or referential validation. */
export class OrderValidationError extends Error {
  readonly errors: readonly string[]

  constructor(errors: readonly string[]) {
    super(`Invalid orders configuration:\n- ${errors.join('\n- ')}`)
    this.name = 'OrderValidationError'
    this.errors = errors
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isValidSourcePage(value: unknown): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

/** Validates order content structure, uniqueness, expert references, and objection bindings. */
export function validateOrders(orders: OrderContent[]): OrderValidationResult {
  const errors: string[] = []

  if (!Array.isArray(orders) || orders.length === 0) {
    errors.push('Orders list must be a non-empty array.')
    return { valid: false, errors }
  }

  const seenOrderIds = new Set<string>()
  const seenGlobalEvidenceIds = new Set<string>()

  orders.forEach((order, orderIndex) => {
    const orderLabel = isNonEmptyString(order?.orderId)
      ? `Order "${order.orderId}"`
      : `Order at index ${orderIndex}`

    if (!isNonEmptyString(order?.orderId)) {
      errors.push(`${orderLabel}: orderId must be a non-empty string.`)
    } else if (seenOrderIds.has(order.orderId)) {
      errors.push(`${orderLabel}: duplicate orderId "${order.orderId}".`)
    } else {
      seenOrderIds.add(order.orderId)
    }

    // Validate missingInfoOptions
    const missingInfoIds = new Set<string>()
    if (!Array.isArray(order?.missingInfoOptions)) {
      errors.push(`${orderLabel}: missingInfoOptions must be an array.`)
    } else {
      order.missingInfoOptions.forEach((opt, optIdx) => {
        if (!isNonEmptyString(opt?.id)) {
          errors.push(`${orderLabel}: missingInfoOptions[${optIdx}].id must be a non-empty string.`)
        } else if (missingInfoIds.has(opt.id)) {
          errors.push(`${orderLabel}: duplicate missingInfoOptions id "${opt.id}".`)
        } else {
          missingInfoIds.add(opt.id)
        }
        if (!isNonEmptyString(opt?.label)) {
          errors.push(`${orderLabel}: missingInfoOptions[${optIdx}].label must be a non-empty string.`)
        }
      })
    }

    // Validate evidence cards
    const orderEvidenceIds = new Set<string>()
    if (!Array.isArray(order?.evidence) || order.evidence.length === 0) {
      errors.push(`${orderLabel}: evidence must be a non-empty array.`)
    } else {
      order.evidence.forEach((ev, evIdx) => {
        const evLabel = isNonEmptyString(ev?.id) ? `evidence "${ev.id}"` : `evidence[${evIdx}]`

        if (!isNonEmptyString(ev?.id)) {
          errors.push(`${orderLabel} ${evLabel}: id must be a non-empty string.`)
        } else {
          if (orderEvidenceIds.has(ev.id)) {
            errors.push(`${orderLabel}: duplicate evidence id "${ev.id}" within order.`)
          } else {
            orderEvidenceIds.add(ev.id)
          }
          if (seenGlobalEvidenceIds.has(ev.id)) {
            errors.push(`${orderLabel}: duplicate evidence id "${ev.id}" across orders.`)
          } else {
            seenGlobalEvidenceIds.add(ev.id)
          }
        }

        const expert = ev?.expert
        if (!expert || !VALID_CLASSIFICATIONS.has(expert.classification)) {
          errors.push(`${orderLabel} ${evLabel}: invalid expert.classification "${String(expert?.classification)}".`)
        } else if (expert.classification === 'grill') {
          if (!isNonEmptyString(expert.missingInfoId)) {
            errors.push(`${orderLabel} ${evLabel}: grill evidence must specify expert.missingInfoId.`)
          } else if (!missingInfoIds.has(expert.missingInfoId)) {
            errors.push(
              `${orderLabel} ${evLabel}: expert.missingInfoId "${expert.missingInfoId}" not found in missingInfoOptions.`,
            )
          }
        } else if (expert.missingInfoId !== undefined) {
          errors.push(
            `${orderLabel} ${evLabel}: non-grill evidence must not specify expert.missingInfoId.`,
          )
        }

        if (!isNonEmptyString(expert?.explanation)) {
          errors.push(`${orderLabel} ${evLabel}: expert.explanation must be a non-empty string.`)
        }
        if (!isNonEmptyString(expert?.reference)) {
          errors.push(`${orderLabel} ${evLabel}: expert.reference must be a non-empty string.`)
        }
        if (!isValidSourcePage(expert?.sourcePage)) {
          errors.push(`${orderLabel} ${evLabel}: expert.sourcePage must be a finite number >= 0.`)
        }
      })
    }

    // Validate rating
    const rating = order?.rating
    if (!rating || !VALID_GOAL_RATINGS.has(rating.expert)) {
      errors.push(`${orderLabel}: invalid rating.expert "${String(rating?.expert)}".`)
    }
    if (!isNonEmptyString(rating?.explanation)) {
      errors.push(`${orderLabel}: rating.explanation must be a non-empty string.`)
    }
    if (!isNonEmptyString(rating?.reference)) {
      errors.push(`${orderLabel}: rating.reference must be a non-empty string.`)
    }
    if (!isValidSourcePage(rating?.sourcePage)) {
      errors.push(`${orderLabel}: rating.sourcePage must be a finite number >= 0.`)
    }

    // Validate objection
    const objection = order?.objection
    const optionEvidenceIds = new Set<string>()
    if (!Array.isArray(objection?.evidenceOptionIds) || objection.evidenceOptionIds.length === 0) {
      errors.push(`${orderLabel}: objection.evidenceOptionIds must be a non-empty array.`)
    } else {
      objection.evidenceOptionIds.forEach((evId, idx) => {
        if (!isNonEmptyString(evId)) {
          errors.push(`${orderLabel}: objection.evidenceOptionIds[${idx}] must be a non-empty string.`)
        } else if (optionEvidenceIds.has(evId)) {
          errors.push(`${orderLabel}: duplicate objection evidenceOptionId "${evId}".`)
        } else {
          optionEvidenceIds.add(evId)
          if (!orderEvidenceIds.has(evId)) {
            errors.push(`${orderLabel}: objection.evidenceOptionId "${evId}" does not exist in order.evidence.`)
          }
        }
      })
    }

    const justificationIds = new Set<string>()
    if (!Array.isArray(objection?.justifications) || objection.justifications.length === 0) {
      errors.push(`${orderLabel}: objection.justifications must be a non-empty array.`)
    } else {
      objection.justifications.forEach((just, idx) => {
        if (!isNonEmptyString(just?.id)) {
          errors.push(`${orderLabel}: objection.justifications[${idx}].id must be a non-empty string.`)
        } else if (justificationIds.has(just.id)) {
          errors.push(`${orderLabel}: duplicate objection justification id "${just.id}".`)
        } else {
          justificationIds.add(just.id)
        }
        if (!isNonEmptyString(just?.label)) {
          errors.push(`${orderLabel}: objection.justifications[${idx}].label must be a non-empty string.`)
        }
      })
    }

    if (!isNonEmptyString(objection?.customerLine)) {
      errors.push(`${orderLabel}: objection.customerLine must be a non-empty string.`)
    }

    const objExpert = objection?.expert
    if (!isNonEmptyString(objExpert?.evidenceId) || !optionEvidenceIds.has(objExpert.evidenceId)) {
      errors.push(
        `${orderLabel}: objection.expert.evidenceId "${String(objExpert?.evidenceId)}" must exist in objection.evidenceOptionIds.`,
      )
    }
    if (!isNonEmptyString(objExpert?.justificationId) || !justificationIds.has(objExpert.justificationId)) {
      errors.push(
        `${orderLabel}: objection.expert.justificationId "${String(objExpert?.justificationId)}" must exist in objection.justifications.`,
      )
    }
    if (!isNonEmptyString(objExpert?.explanation)) {
      errors.push(`${orderLabel}: objection.expert.explanation must be a non-empty string.`)
    }
    if (!isNonEmptyString(objExpert?.replyCorrect)) {
      errors.push(`${orderLabel}: objection.expert.replyCorrect must be a non-empty string.`)
    }
    if (!isNonEmptyString(objExpert?.replyIncorrect)) {
      errors.push(`${orderLabel}: objection.expert.replyIncorrect must be a non-empty string.`)
    }

    // Validate hints
    if (!Array.isArray(order?.hints) || order.hints.length === 0) {
      errors.push(`${orderLabel}: hints must be a non-empty array.`)
    } else {
      order.hints.forEach((hint, idx) => {
        if (!isNonEmptyString(hint)) {
          errors.push(`${orderLabel}: hints[${idx}] must be a non-empty string.`)
        }
      })
    }
  })

  return { valid: errors.length === 0, errors }
}

/** Asserts that `orders` is valid, throwing `OrderValidationError` otherwise. */
export function assertValidOrders(orders: OrderContent[]): void {
  const result = validateOrders(orders)
  if (!result.valid) {
    throw new OrderValidationError(result.errors)
  }
}
