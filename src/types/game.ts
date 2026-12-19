/**
 * Shared game contracts (DRAFT — to be agreed with Zeynep and Mert).
 *
 * Two layers:
 *  - Content types (`*Content`) describe the static JSON in src/data/orders.
 *    They include expert answers and are only read by the game engine.
 *  - View types are what the UI receives through GameState. They never
 *    contain expert answers until the feedback phase.
 */

export type Unit = 'K1' | 'K2' | 'K3'

/** Burger = relevant & supporting, grill = relevant but insufficient, trash = irrelevant. */
export type Classification = 'burger' | 'grill' | 'trash'

export type GoalRating =
  | 'not-achieved'
  | 'partially-achieved'
  | 'largely-achieved'
  | 'fully-achieved'

export type CustomerExpression = 'neutral' | 'confused' | 'skeptical' | 'happy' | 'disappointed'

/** Steps of one order. `completed` = all orders done, hand over to the results screen. */
export type GamePhase = 'classify' | 'rate' | 'defend' | 'feedback' | 'completed'

/** Visual key for the ingredient illustration. Must not encode the correct classification. */
export type IngredientKey = string

export interface Option {
  id: string
  label: string
}

/* ------------------------------------------------------------------ */
/* Content (static JSON, engine only)                                  */
/* ------------------------------------------------------------------ */

export interface TmmiReference {
  /** e.g. "TMMi v2.0, 2.1 Test Policy and Strategy (TPS), G1 Establish a Test Policy" */
  reference: string
  sourcePage: number
}

export interface Recipe {
  processAreaDescription: string
  goalDescription: string
  keyConcepts: string[]
}

export interface EvidenceContent {
  id: string
  title: string
  text: string
  documentType: string
  ingredient: IngredientKey
  expert: {
    classification: Classification
    /** Only for `grill`: id of the correct missing-information option. */
    missingInfoId?: string
    explanation: string
  } & TmmiReference
}

export interface ObjectionContent {
  customerLine: string
  /** Role of the stakeholder raising the objection (e.g. "Product Manager"). */
  stakeholderRole?: string
  /** Evidence ids the player may pick to defend the decision. */
  evidenceOptionIds: string[]
  justifications: Option[]
  expert: {
    evidenceId: string
    justificationId: string
    explanation: string
    /** Customer reply after the player's answer. */
    replyCorrect: string
    replyIncorrect: string
  }
}

export interface OrderContent {
  orderId: string
  unit: Unit
  processArea: string
  burgerName: string
  goal: string
  description: string
  recipe: Recipe
  evidence: EvidenceContent[]
  missingInfoOptions: Option[]
  rating: { expert: GoalRating; explanation: string } & TmmiReference
  objection: ObjectionContent
  hints: string[]
}

/* ------------------------------------------------------------------ */
/* Views (what the UI receives)                                        */
/* ------------------------------------------------------------------ */

export interface EvidenceCardData {
  id: string
  title: string
  text: string
  documentType: string
  ingredient: IngredientKey
}

export interface OrderView {
  orderId: string
  /** 1-based position, e.g. 1 of 6. */
  number: number
  total: number
  unit: Unit
  processArea: string
  burgerName: string
  goal: string
  description: string
  recipe: Recipe
  /** Already shuffled by the engine; the UI shows them in this order. */
  evidence: EvidenceCardData[]
  missingInfoOptions: Option[]
}

export interface RatingOption {
  value: GoalRating
  label: string
  description: string
}

export interface ObjectionView {
  customerLine: string
  stakeholderRole?: string
  evidenceOptions: EvidenceCardData[]
  justifications: Option[]
}

export interface CustomerState {
  expression: CustomerExpression
  /** Current speech bubble text, if any. */
  line?: string
}

export interface Defense {
  evidenceId: string
  justificationId: string
}

export interface PlayerDecision {
  classifications: Partial<Record<string, Classification>>
  /** Only for cards in the grill. */
  missingInfo: Partial<Record<string, string>>
  rating?: GoalRating
  defense?: Defense
}

export interface EvidenceFeedback {
  evidence: EvidenceCardData
  player: Classification
  expert: Classification
  isCorrect: boolean
  playerMissingInfo?: Option
  expertMissingInfo?: Option
  explanation: string
  reference: TmmiReference
}

export interface OrderFeedback {
  evidence: EvidenceFeedback[]
  rating: {
    player: GoalRating
    expert: GoalRating
    isCorrect: boolean
    explanation: string
    reference: TmmiReference
  }
  objection: {
    playerDefense: Defense
    expertDefense: Defense
    isCorrect: boolean
    explanation: string
  }
  score: { earned: number; max: number }
}

export interface HintState {
  remaining: number
  total: number
  /** Hint text shown after a request; cleared on the next order. */
  current?: string
}

export interface GameState {
  phase: GamePhase
  order: OrderView
  decision: PlayerDecision
  /** True when every card is classified and every grill card has missing info. */
  canConfirmClassification: boolean
  ratingOptions: RatingOption[]
  /** Present from the `defend` phase on. */
  objection?: ObjectionView
  customer: CustomerState
  /** Present only in the `feedback` phase. */
  feedback?: OrderFeedback
  score: number
  hints: HintState
  progress: { completedOrders: number; totalOrders: number }
}
