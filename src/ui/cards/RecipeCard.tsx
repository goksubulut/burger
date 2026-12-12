import { useId, useState } from 'react'
import type { Recipe } from '../../types/game'
import { CardFrame } from './CardFrame'
import styles from './RecipeCard.module.css'

export interface RecipeCardProps {
  processArea: string
  recipe: Recipe
  defaultExpanded?: boolean
  className?: string
}

/** Collapsed: the goal. Expanded: process area summary and key concepts. */
export function RecipeCard({ processArea, recipe, defaultExpanded = false, className }: RecipeCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const detailsId = useId()
  return (
    <CardFrame kind="recipe" meta={processArea} className={className}>
      <section>
        <h3 className={styles.caps}>Goal</h3>
        <p>{recipe.goalDescription}</p>
      </section>
      <div id={detailsId} className={styles.details} hidden={!expanded}>
        <section>
          <h3 className={styles.caps}>Process area</h3>
          <p className={styles.soft}>{recipe.processAreaDescription}</p>
        </section>
        <section>
          <h3 className={styles.caps}>Key concepts</h3>
          <ul className={styles.concepts}>
            {recipe.keyConcepts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? 'Show less' : 'Show the full recipe'}
        <span aria-hidden="true" className={styles.chevron} data-open={expanded || undefined}>
          ›
        </span>
      </button>
    </CardFrame>
  )
}
