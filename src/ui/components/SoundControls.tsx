import { audioController } from '../../audio/cozyMusic'
import { useAudioState } from '../../audio/useAudioState'
import { Badge } from './Badge'
import { Button } from './Button'
import styles from './SoundControls.module.css'

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={styles.icon}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" fillOpacity="0.16" />
      {muted ? (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
        </>
      )}
    </svg>
  )
}

/** Compact one-click mute/unmute button for top bars and HUDs. */
export function SoundToggleButton() {
  const { muted, volume } = useAudioState()
  const isSilent = muted || volume === 0

  return (
    <button
      type="button"
      className={styles.toggleBtn}
      data-muted={isSilent || undefined}
      aria-label={isSilent ? 'Unmute background music' : 'Mute background music'}
      aria-pressed={isSilent}
      title={isSilent ? 'Unmute cozy kitchen music' : 'Mute cozy kitchen music'}
      onClick={() => {
        audioController.toggleMute()
      }}
    >
      <SpeakerIcon muted={isSilent} />
    </button>
  )
}

/** Volume slider + Mute/Unmute panel rendered inside the Settings modal. */
export function SoundSettingsPanel() {
  const { muted, volume } = useAudioState()
  const isSilent = muted || volume === 0
  const percent = isSilent ? 0 : Math.round(volume * 100)

  return (
    <section className={styles.panel} aria-label="Sound settings">
      <div className={styles.panelHead}>
        <div className={styles.titleRow}>
          <SpeakerIcon muted={isSilent} />
          <span className={styles.title}>Cozy Kitchen Music</span>
        </div>
        <Badge tone={isSilent ? 'neutral' : 'success'}>
          {isSilent ? 'Muted' : 'Playing'}
        </Badge>
      </div>

      <div className={styles.sliderRow}>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          className={styles.slider}
          aria-label="Music volume"
          onChange={(e) => {
            const next = Number(e.target.value) / 100
            audioController.setVolume(next)
            if (next > 0) audioController.unlock()
          }}
        />
        <span className={styles.percent}>{isSilent ? 'Muted' : `${percent}%`}</span>
      </div>

      <div className={styles.actions}>
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={isSilent}
          onClick={() => {
            audioController.toggleMute()
          }}
        >
          {isSilent ? 'Unmute Music' : 'Mute Music'}
        </Button>
      </div>
    </section>
  )
}
