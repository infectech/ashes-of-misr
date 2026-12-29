import { camera, image, vignette } from '../art/Finish'
import Phaser from 'phaser'
import { label } from '../art/Font'
import { gold, bone } from '../config'
import { levels, roman } from '../levels/levelData'
import { state } from '../state/GameState'
import { hotkeys, motes } from './TitleScene'
import { sound, score } from '../utils/AudioSynth'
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
    const render = () => {
      panel.removeAll(true)
      panel.add(label(this, 160, 52, roman[i] + '   ' + levels[i].name, gold))
      const lines = state.cleared.includes(i)
        ? levels[i].lore.split('\n')
        : ['Complete this chapter to reveal its story.']
      lines.forEach((l, j) => panel.add(label(this, 160, 86 + j * 14, l, bone)))
      panel.add(label(this, 160, 132, `${i + 1} / 5`, gold))
    }
    render()
    const turn = (d: number) => {
      i = (i + d + 5) % 5
      render()
      sound('nav')
    }
    for (const d of [-1, 1]) {
      label(this, 160 + d * 94, 52, d === 1 ? '>' : '<', gold)
      this.add
        .zone(160 + d * 94, 55, 30, 22)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => turn(d))
    }
    const back = () => this.scene.start('title')
    label(this, 160, 155, '<   Back', gold)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', back)
    hotkeys(this, (k) => {
      if (['ArrowRight', 'KeyD'].includes(k)) turn(1)
      if (['ArrowLeft', 'KeyA'].includes(k)) turn(-1)
      if (['Escape', 'Enter', 'Space'].includes(k)) back()
    })
  }
}
