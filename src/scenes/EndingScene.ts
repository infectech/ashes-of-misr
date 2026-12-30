import Phaser from 'phaser'
import { camera, vignette } from '../art/Finish'
import { seaSky } from '../art/Sea'
import { label, wrap } from '../art/Font'
import { hotkeys } from './TitleScene'
import { score, mountain } from '../utils/AudioSynth'
import { start } from '../state/GameState'
import { crossing } from '../levels/levelData'

export class EndingScene extends Phaser.Scene {
  constructor() {
    super('ending')
  }
  create() {
    camera(this)
    score(null)
    mountain(null)
    seaSky(this, true)
    this.add.rectangle(160, 152, 320, 56, 0x24252c)
    const tide = this.add.graphics().setDepth(1)
    const animateTide = (t: number) => {
      tide.clear()
      for (let i = 0; i < 12; i++)
        tide
          .fillStyle(0xb7a18a, 0.08 + i * 0.005)
          .fillRect(0, 142 + i * 2 + Math.sin(t / 1800 + i), 320, 1)
    }
    this.events.on('update', animateTide)
    this.events.once('shutdown', () => this.events.off('update', animateTide))
    vignette(this)
    this.add.rectangle(160, 90, 300, 166, 0x12182b, 0.6).setDepth(72)
    const text = this.add.container(0, 0).setDepth(100)
    text.add(label(this, 160, 24, 'ASHES OF MISR', '#e5c28c', 3))
    text.add(label(this, 160, 48, 'Complete', '#f2dcc0', 2))
    text.add(this.add.rectangle(160, 66, 118, 0.5, 0x9e734c))
    wrap(crossing.captions[2][1], 48).forEach((line, i) =>
      text.add(label(this, 160, 76 + i * 9, line, '#e1d5c8').setScale(0.47)),
    )
    text.add(label(this, 160, 109, 'CHRONICLES COMPLETE  /  I — V', '#d6aa70').setScale(0.45))
    text.add(
      label(
        this,
        160,
        121,
        'A journey through bondage, exile, calling and deliverance.',
        '#bdb8b6',
      ).setScale(0.4),
    )
    text.add(
      label(
        this,
        160,
        132,
        'Built with Phaser 3 · Procedural pixel art & sound',
        '#bdb8b6',
      ).setScale(0.4),
    )
    const actions: [string, () => void][] = [
      ['Chronicles', () => this.scene.start('chronicles')],
      [
        'Cross again',
        () => {
          start(4)
          this.scene.start('game')
        },
      ],
      ['Title', () => this.scene.start('title')],
    ]
    let selected = 0
    const buttons = actions.map(([title, action], i) => {
      const b = label(this, 78 + i * 82, 153, title, '#e5c28c')
        .setScale(0.46)
        .setInteractive({ useHandCursor: true })
      b.on('pointerdown', action)
      b.on('pointerover', () => {
        selected = i
        render()
      })
      text.add(b)
      return b
    })
    const render = () => buttons.forEach((b, i) => b.setAlpha(i === selected ? 1 : 0.5))
    render()
    hotkeys(this, (k) => {
      if (['ArrowRight', 'KeyD', 'ArrowLeft', 'KeyA'].includes(k)) {
        selected = (selected + (['ArrowLeft', 'KeyA'].includes(k) ? 2 : 1)) % 3
        render()
      }
      if (['Enter', 'Space'].includes(k)) actions[selected][1]()
      if (k === 'Escape') this.scene.start('title')
    })
    this.cameras.main.fadeIn(1300, 18, 24, 43)
  }
}
