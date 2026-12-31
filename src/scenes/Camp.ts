import type Phaser from 'phaser'
import { modes, persist, relics, state } from '../state/GameState'
import { serif } from './Story'
import { sound } from '../utils/AudioSynth'

export function camp(s: Phaser.Scene, close: () => void) {
  const panel = s.add.container(0, 0).setDepth(200)
  let choice = 0
  const draw = () => {
    panel.removeAll(true)
    panel.add([
      s.add.rectangle(160, 90, 320, 180, 0x090911, 0.95).setInteractive(),
      serif(s, 160, 13, 'THE TRIAL OF IRON', 20, '#ffcc80').setLetterSpacing(2),
      serif(
        s,
        160,
        64,
        state.equipped.length === 2
          ? '2/2 equipped   ·   Remove a relic to make room'
          : `Upper shrines unlock relics   ·   ${state.equipped.length}/2 equipped`,
        14,
        '#dfbd94',
      ),
    ])
    const rows = [
      `Difficulty   ‹   ${modes[state.difficulty]}   ›`,
      `Reduced motion   ·   ${state.reducedMotion ? 'On' : 'Off'}`,
      ...relics.map(
        ([name, effect], i) =>
          `${state.equipped.includes(i) ? '◆' : '◇'}   ${name}   ·   ${state.scrolls.includes(i * 3 + 1) ? effect : 'Locked'}`,
      ),
      'Back',
    ]
    rows.forEach((text, i) => {
      const y = i < 2 ? 31 + i * 16 : i === 7 ? 166 : 79 + (i - 2) * 16
      const bg = s.add
        .rectangle(160, y, 234, 15, i === choice ? 0x55321f : 0x1c1820)
        .setInteractive({ useHandCursor: true })
      bg.on('pointerdown', () => {
        choice = i
        activate(1)
      })
      panel.add([bg, serif(s, 160, y, text, 16, i === choice ? '#ffd38b' : '#f2e5ce')])
    })
  }
  const leave = () => {
    panel.destroy()
    close()
  }
  const activate = (dir: number) => {
    if (choice === 7) return leave()
    if (choice === 0) state.difficulty = (state.difficulty + dir + 3) % 3
    else if (choice === 1) state.reducedMotion = !state.reducedMotion
    else {
      const id = choice - 2
      if (!state.scrolls.includes(id * 3 + 1)) return draw()
      if (state.equipped.includes(id)) state.equipped = state.equipped.filter((i) => i !== id)
      else if (state.equipped.length < 2) state.equipped.push(id)
    }
    persist()
    sound('nav')
    draw()
  }
  draw()
  return (k: string) => {
    if (k === 'Escape') leave()
    else if (['Enter', 'Space', 'ArrowRight', 'ArrowLeft'].includes(k))
      activate(k === 'ArrowLeft' ? -1 : 1)
    else if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(k)) {
      choice = (choice + (['ArrowUp', 'KeyW'].includes(k) ? 7 : 1)) % 8
      draw()
    }
  }
}
