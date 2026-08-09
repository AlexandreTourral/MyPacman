import type { SoundEvent } from '../engine/types'

/** All sound effects are synthesized tones (no external audio assets to source or license). */
class AudioManager {
  private ctx: AudioContext | null = null

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) this.ctx = new AudioContext()
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  private beep(freq: number, duration: number, type: OscillatorType = 'square', gain = 0.06): void {
    const ctx = this.getContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gainNode = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    gainNode.gain.value = gain
    osc.connect(gainNode).connect(ctx.destination)
    osc.start()
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
    osc.stop(ctx.currentTime + duration)
  }

  private wakaToggle = false

  play(event: SoundEvent): void {
    switch (event) {
      case 'pellet':
        this.wakaToggle = !this.wakaToggle
        this.beep(this.wakaToggle ? 240 : 190, 0.05)
        break
      case 'powerPellet':
        this.beep(110, 0.25, 'sawtooth', 0.08)
        break
      case 'ghostEaten':
        this.beep(700, 0.18, 'square', 0.08)
        break
      case 'death':
        this.beep(180, 0.6, 'sawtooth', 0.1)
        break
      case 'levelComplete':
        for (const [i, freq] of [440, 550, 660, 880].entries()) {
          setTimeout(() => this.beep(freq, 0.15, 'triangle', 0.07), i * 120)
        }
        break
    }
  }
}

export const audioManager = new AudioManager()
