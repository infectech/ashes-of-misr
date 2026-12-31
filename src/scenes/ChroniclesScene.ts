import { camera, image, vignette } from '../art/Finish'
import Phaser from 'phaser'
import { label, wrap } from '../art/Font'
import { gold, bone } from '../config'
import { levels, nile, madyan, tuwa, iron, sea } from '../levels/levelData'
import { state } from '../state/GameState'
import { hotkeys, motes } from './TitleScene'
import { sound, score } from '../utils/AudioSynth'
import { loreModal, serif } from './Story'
export class ChroniclesScene extends Phaser.Scene {
  constructor() {
    super('chronicles')
  }
  create() {
    score('title')
    camera(this)
    image(this, 0, 0, 'title-art').setOrigin(0)
    vignette(this)
    this.add.rectangle(160, 90, 320, 180, 0x12101a, 0.87)
    motes(this, 20)
    label(this, 160, 17, 'Chronicles', gold, 3)
    let i = state.cleared.at(-1) ?? 0
    const panel = this.add.container(0, 0).setDepth(112)
    let modal: Phaser.GameObjects.Container | undefined
    const close = () => {
      modal?.destroy()
      modal = undefined
    }
    const read = (index: number) => {
      if (!modal && state.scrolls.includes(i * 3 + index)) modal = loreModal(this, i, index, close)
    }
    const render = () => {
      panel.removeAll(true)
      panel.add(
        label(
          this,
          160,
          40,
          i === 0
            ? nile.title
            : i === 1
              ? madyan.title
              : i === 2
                ? tuwa.title
                : i === 3
                  ? iron.title
                  : sea.title,
          gold,
        ),
      )
      const lines = state.cleared.includes(i)
        ? wrap(levels[i].lore, 56)
        : ['Complete this chapter to reveal its story.']
      lines.forEach((l, j) =>
        panel.add(
          label(
            this,
            160,
            lines.length > 3 ? 52 + j * Math.min(9, 77 / (lines.length - 1)) : 78 + j * 14,
            l,
            bone,
          ).setScale(0.46),
        ),
      )
      for (let j = 0; j < 3; j++) {
        const found = state.scrolls.includes(i * 3 + j),
          x = 160 + (j - 1) * 70
        const button = this.add
          .rectangle(x, 149, 63, 14, 0x22171b)
          .setStrokeStyle(0.5, found ? 0xd79b5b : 0x514338)
        if (found) button.setInteractive({ useHandCursor: true }).on('pointerdown', () => read(j))
        panel.add([
          button,
          serif(
            this,
            x,
            149,
            `[${j + 1}] ${found ? 'Read scroll' : 'Missing'}`,
            14,
            found ? '#ffcf88' : '#ae9d8c',
          ),
        ])
      }
    }
    render()
    const turn = (d: number) => {
      i = (i + d + 5) % 5
      render()
      sound('nav')
    }
    for (const d of [-1, 1]) {
      label(this, 160 + d * 94, 40, d === 1 ? '>' : '<', gold)
      this.add
        .zone(160 + d * 94, 43, 30, 22)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => turn(d))
    }
    const back = () => this.scene.start('title')
    label(this, 160, 166, '<   Back', gold)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', back)
    hotkeys(this, (k) => {
      if (modal) {
        if (['Escape', 'Enter', 'Space', 'KeyE'].includes(k)) close()
        return
      }
      if (['Digit1', 'Digit2', 'Digit3'].includes(k)) read(Number(k.at(-1)) - 1)
      if (['ArrowRight', 'KeyD'].includes(k)) turn(1)
      if (['ArrowLeft', 'KeyA'].includes(k)) turn(-1)
      if (['Escape', 'Enter', 'Space'].includes(k)) back()
    })
  }
}
