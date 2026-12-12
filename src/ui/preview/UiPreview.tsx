import { useState } from 'react'
import { backgrounds, branding, characters, ingredients, type CharacterName, type IngredientName } from '../assets'
import {
  Badge,
  Button,
  Icon,
  IconButton,
  Modal,
  Panel,
  ProgressBar,
  Spinner,
  StepProgress,
  Tooltip,
} from '../components'
import { EvidenceCard, FeedbackCard, OrderCard, RecipeCard } from '../cards'
import { createMockEngine } from '../mocks/mockEngine'
import type { EvidenceFeedback } from '../../types/game'
import styles from './UiPreview.module.css'

const sample = createMockEngine().getState().order
const sampleFeedback: EvidenceFeedback = {
  evidence: sample.evidence[1],
  player: 'burger',
  expert: 'grill',
  isCorrect: false,
  expertMissingInfo: sample.missingInfoOptions[1],
  explanation: 'Placeholder expert explanation. The real text comes from team-authored order data.',
  reference: { reference: 'TMMi v2.0 — placeholder reference', sourcePage: 0 },
}

const swatches = [
  ['Cream', '--tk-cream'],
  ['Paper', '--tk-paper'],
  ['Ink', '--tk-ink'],
  ['Tomato', '--tk-red'],
  ['Mustard', '--tk-mustard'],
  ['Lettuce', '--tk-green'],
  ['Plum', '--tk-plum'],
  ['Blueberry', '--tk-blue'],
] as const

const cast: CharacterName[] = ['chef_neutral', 'chef_curious', 'chef_happy', 'customer_neutral', 'customer_skeptical', 'customer_pleased']
const pantry: IngredientName[] = ['bun_top', 'lettuce', 'tomato', 'cheese', 'patty', 'pickle', 'onion', 'bun_bottom']

/** Development-only showcase of the design system. */
export function UiPreview() {
  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  return (
    <div className={styles.page} style={{ ['--bg-image' as string]: `url(${backgrounds.restaurant})` }}>
      <main className={styles.main}>
        <header className={styles.hero}>
          <img src={branding.logo} alt="Test Kitchen" className={styles.logo} />
          <div>
            <p className={styles.kicker}>Design system · v0.1</p>
            <h1 className={styles.heroTitle}>The pass, before service.</h1>
            <p className={styles.lead}>
              Foundations for Test Kitchen: a calm palette, two typefaces and a small set of
              components every screen is built from.
            </p>
          </div>
        </header>

        <div className={styles.grid}>
          <Panel eyebrow="Foundations" title="Palette" tone="red" className={styles.span2}>
            <ul className={styles.swatches}>
              {swatches.map(([name, token]) => (
                <li key={token}>
                  <span className={styles.swatch} style={{ background: `var(${token})` }} />
                  <span className={styles.swatchName}>{name}</span>
                  <code className={styles.token}>{token}</code>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel eyebrow="Foundations" title="Type" tone="plum">
            <div className={styles.type}>
              <p className={styles.display}>Order 01</p>
              <p className={styles.h2}>Test Policy and Strategy</p>
              <p>Body copy in Nunito keeps long evidence text easy to read.</p>
              <p className={styles.caps}>Target goal</p>
            </div>
          </Panel>

          <Panel eyebrow="Components" title="Buttons" tone="green" className={styles.span2}>
            <div className={styles.row}>
              <Button trailingIcon={<span aria-hidden>→</span>}>Confirm Classification</Button>
              <Button variant="secondary">Review Evidence</Button>
              <Button variant="hint" leadingIcon={<Icon name="chef_hat" size="sm" />}>
                Chef’s Choice
              </Button>
              <Button variant="ghost">Back</Button>
            </div>
            <div className={styles.row}>
              <Button size="sm">Small</Button>
              <Button>Medium</Button>
              <Button size="lg">Start Game</Button>
            </div>
            <div className={styles.row}>
              <Button disabled>Classify all 4 cards</Button>
              <Button
                loading={loading}
                onClick={() => {
                  setLoading(true)
                  setTimeout(() => setLoading(false), 1500)
                }}
              >
                {loading ? 'Saving' : 'Try loading'}
              </Button>
            </div>
          </Panel>

          <Panel eyebrow="Components" title="Icon buttons" tone="mustard">
            <div className={styles.row}>
              <IconButton icon="settings" label="Settings" />
              <IconButton icon="help" label="How to play" />
              <IconButton icon="home" label="Main menu" />
              <IconButton icon="recipe" label="Open recipe" disabled />
            </div>
            <div className={styles.row}>
              <Tooltip content="Hints never reveal the answer directly.">
                <Button variant="secondary" size="sm">
                  Hover or focus me
                </Button>
              </Tooltip>
            </div>
          </Panel>

          <Panel eyebrow="Components" title="Badges" tone="plum">
            <div className={styles.row}>
              <Badge tone="k1">K1</Badge>
              <Badge tone="k2">K2</Badge>
              <Badge tone="k3">K3</Badge>
            </div>
            <div className={styles.row}>
              <Badge tone="success" icon={<Icon name="correct" size={14} />}>Correct</Badge>
              <Badge tone="warning" icon={<Icon name="warning" size={14} />}>Insufficient</Badge>
              <Badge tone="danger" icon={<Icon name="incorrect" size={14} />}>Incorrect</Badge>
            </div>
          </Panel>

          <Panel eyebrow="Components" title="Progress" tone="red">
            <StepProgress current={3} total={6} label="Order progress" />
            <ProgressBar value={2} max={4} label="Cards classified" showValue />
            <div className={styles.row}>
              <Spinner label="Loading" />
              <span className={styles.muted}>Loading state</span>
            </div>
          </Panel>

          <Panel
            eyebrow="Order ticket"
            title="Test Policy and Strategy"
            tone="red"
            aside={<Badge tone="k1">K1</Badge>}
          >
            <div className={styles.goal}>
              <p className={styles.caps}>Target goal</p>
              <p>Goal text from order data.</p>
            </div>
            <Button variant="secondary" fullWidth onClick={() => setModalOpen(true)}>
              Open modal
            </Button>
          </Panel>

          <Panel eyebrow="Components" title="Cards" tone="red" className={styles.span3}>
            <div className={styles.cards}>
              <OrderCard order={sample} />
              <div className={styles.stack}>
                <EvidenceCard card={sample.evidence[0]} onSelect={() => {}} />
                <EvidenceCard card={sample.evidence[1]} state="selected" onSelect={() => {}} />
                <EvidenceCard card={sample.evidence[2]} state="classified" placedIn="trash" />
              </div>
              <RecipeCard processArea={sample.unit} recipe={sample.recipe} />
              <FeedbackCard feedback={sampleFeedback} />
            </div>
          </Panel>

          <Panel eyebrow="Artwork" title="Cast" tone="plum" className={styles.span3}>
            <ul className={styles.cast}>
              {cast.map((c) => (
                <li key={c}>
                  <img src={characters[c]} alt="" />
                  <span>{c.replace('_', ' · ')}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel eyebrow="Artwork" title="Pantry" tone="green" className={styles.span3}>
            <ul className={styles.pantry}>
              {pantry.map((i) => (
                <li key={i}>
                  <img src={ingredients[i]} alt="" />
                  <span>{i.replace('_', ' ')}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow="Recipe card"
        title="Test Policy and Strategy"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button onClick={() => setModalOpen(false)}>Continue</Button>
          </>
        }
      >
        <p>
          Placeholder recipe text. Focus stays inside this dialog, Escape closes it and focus
          returns to the button that opened it.
        </p>
      </Modal>
    </div>
  )
}
