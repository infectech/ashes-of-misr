import Phaser from 'phaser'
import { cream } from '../config'
import { journeys } from '../levels/journeys'
import { roman } from '../levels/levelData'
import { persist, relics, state } from '../state/GameState'
import { sound } from '../utils/AudioSynth'
import type { GameScene } from './GameScene'

const brass = '#efbf76'
export function serif(
  s: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
  color = cream,
  width = 300,
) {
  return s.add
    .text(x, y, text, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: `${size}px`,
      color,
      align: 'center',
      wordWrap: { width: width * 2 },
      lineSpacing: 2,
    })
    .setOrigin(0.5)
    .setScale(0.5)
}

export function pill(s: Phaser.Scene, x: number, y: number, value: string) {
  const text = serif(s, 0, 0, value, 14)
  const w = text.displayWidth + 10
  const bg = s.add
    .graphics()
    .fillStyle(0x100e14)
    .fillRoundedRect(-w / 2, -5.5, w, 11, 5.5)
  bg.lineStyle(0.5, 0xce9a59).strokeRoundedRect(-w / 2, -5.5, w, 11, 5.5)
  return s.add.container(x, y, [bg, text]).setAlpha(0.7).setDepth(45).setVisible(false)
}

export function titleCard(s: GameScene) {
  s.locked = true
  s.physics.pause()
  const ui = [s.hud.health, s.hud.pause, ...(s.touch?.buttons.values() ?? [])].filter(
    (a) => a.visible,
  )
  ui.forEach((a) => a.setVisible(false))
  const card = s.add
    .container(0, 0, [
      s.add.rectangle(160, 90, 320, 180, 0x070914, 0.66),
      serif(s, 160, 58, `CHAPTER ${roman[s.chapter]}`, 17, brass).setLetterSpacing(3),
      serif(s, 160, 83, s.level.name.toUpperCase(), 33, '#ffda94').setLetterSpacing(1),
      serif(s, 160, 118, journeys[s.chapter].subtitle, 17).setFontStyle('italic'),
      s.add.rectangle(160, 102, 106, 0.5, 0xc18746),
      s.add.rectangle(160, 102, 4, 4, 0xefbf76).setAngle(45),
    ])
    .setScrollFactor(0)
    .setDepth(180)
    .setAlpha(0)
  const done = () => {
    card.destroy()
    ui.forEach((a) => a.setVisible(true))
    s.locked = false
    s.physics.resume()
  }
  if (state.reducedMotion) {
    card.setAlpha(1)
    s.time.delayedCall(2400, done)
  } else
    s.tweens.add({
      targets: card,
      alpha: 1,
      duration: 500,
      hold: 1800,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: done,
    })
}

export function captionBar(s: GameScene, value: string, duration: number) {
  const width = s.touch ? 144 : 286,
    x = s.touch ? 141 : 160
  const text = serif(s, x, 0, value, s.touch ? 14 : 16, cream, width - 10)
  const h = text.displayHeight + 6
  text.y = 177 - h / 2
  const bar = s.add
    .container(0, 0, [
      s.add.rectangle(x, text.y, width, h, 0x090a10, 0.78),
      ...[177 - h, 177].map((y) => s.add.rectangle(x, y, width, 0.5, 0xc38a51, 0.75)),
      text,
    ])
    .setScrollFactor(0)
    .setDepth(100)
    .setAlpha(0)
  const hold = Phaser.Math.Clamp(duration, 3500, 4500)
  s.tweens.add({
    targets: bar,
    alpha: 1,
    duration: state.reducedMotion ? 1 : 350,
    hold: state.reducedMotion ? hold - 2 : hold - 700,
    yoyo: true,
  })
  return bar
}

export function loreModal(s: Phaser.Scene, chapter: number, index: number, close: () => void) {
  const [, , title, body, source] = journeys[chapter].scrolls[index]
  const shade = s.add
    .rectangle(160, 90, 320, 180, 0x06060e, 0.72)
    .setScrollFactor(0)
    .setInteractive()
  const button = s.add
    .rectangle(160, 142, 86, 18, 0x39231b)
    .setScrollFactor(0)
    .setStrokeStyle(0.5, 0xf2be74)
    .setInteractive({ useHandCursor: true })
  const panel = s.add
    .container(0, 0, [
      shade,
      s.add.rectangle(160, 90, 270, 146, 0x100f16).setStrokeStyle(1, 0xb2783f),
      s.add.rectangle(160, 90, 263, 139).setFillStyle(0, 0).setStrokeStyle(0.5, 0x755032),
      serif(
        s,
        160,
        33,
        `Scroll ${index + 1}/3` + (index === 1 ? `   ·   ${relics[chapter][0]} unlocked` : ''),
        15,
        brass,
      ),
      serif(s, 160, 50, title, 24, '#ffda94'),
      serif(s, 160, 88, body, 17, cream, 239),
      serif(s, 160, 122, `Qur’an  ·  ${source}`, 14, brass),
      button,
      serif(s, 160, 142, 'CONTINUE', 15, brass).setLetterSpacing(2),
    ])
    .setDepth(250)
    .setScrollFactor(0)
  for (const x of [29, 291])
    for (const y of [21, 159]) {
      panel.add(s.add.rectangle(x, y, 7, 7, 0x52361e).setStrokeStyle(0.5, 0xffd492).setAngle(45))
      panel.add(s.add.rectangle(x, y, 3, 3, 0xffcb72).setAngle(45))
    }
  button.on(
    'pointerdown',
    (_: unknown, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation()
      close()
    },
  )
  return panel
}

export class Story {
  modal?: Phaser.GameObjects.Container
  nearby = -1
  private heard = false
  private sites: {
    x: number
    y: number
    hint: Phaser.GameObjects.Container
    zone: Phaser.GameObjects.Zone
    seal: Phaser.GameObjects.Rectangle
  }[] = []
  constructor(private s: GameScene) {
    const journey = journeys[s.chapter]
    if (s.approach) {
      const g = s.add.graphics().setPosition(126, s.level.spawn).setDepth(8)
      g.fillStyle(0x0d0c14)
        .fillEllipse(0, -25, 11, 14)
        .fillTriangle(0, -28, -10, 0, 10, 0)
        .fillRect(-6, -21, 12, 20)
      g.lineStyle(1, 0xb7824b)
        .lineBetween(2, -31, 5, -26)
        .lineBetween(5, -26, 4, -19)
        .lineBetween(4, -19, 9, -2)
      g.lineStyle(2, 0x382532).lineBetween(-2, -20, -5, -2).lineBetween(1, -17, 3, -3)
    }
    journey.scrolls.forEach(([x, y], i) => {
      const inApproach = i < 2
      if (s.approach !== inApproach) return
      const g = s.add.graphics().setPosition(x, y).setDepth(8)
      g.fillStyle(0x18121b).fillRect(-8, -27, 16, 26).fillTriangle(-8, -27, 0, -34, 8, -27)
      g.lineStyle(1, 0xcd9148)
        .strokeRect(-7, -26, 14, 24)
        .lineBetween(-7, -27, 0, -33)
        .lineBetween(0, -33, 7, -27)
      g.fillStyle(0x84502d).fillRect(-11, -4, 22, 4).fillRect(-9, -28, 18, 2)
      g.fillStyle(0xf5cc83).fillRect(-5, -22, 10, 12).fillRect(-10, -4, 20, 1)
      for (let j = 0; j < 3; j++) g.fillStyle(0x78442a).fillRect(-3, -20 + j * 3, 6 - j, 1)
      const seal = s.add
        .rectangle(x, y - 8, 4, 4, 0xffbe54)
        .setAngle(45)
        .setDepth(9)
      const glow = s.add.circle(x, y - 18, 17, 0xffac36, 0.1).setDepth(7)
      if (state.reducedMotion) glow.setScale(1.2).setAlpha(0.3)
      else
        s.tweens.add({
          targets: glow,
          scale: 1.35,
          alpha: 0.45,
          duration: 1400,
          repeat: -1,
          yoyo: true,
        })
      const hint = pill(s, x, y - 42, s.touch ? 'Tap to read' : '[E] Read')
      const zone = s.add
        .zone(x, y - 24, 48, 54)
        .setVisible(false)
        .setInteractive({ useHandCursor: true })
        .setDepth(46)
        .on('pointerdown', () => this.read())
      this.sites[i] = { x, y, hint, seal, zone }
    })
  }
  tick() {
    const s = this.s,
      p = s.hero
    if (s.approach && !this.heard && Math.abs(p.x - 126) < 30) {
      this.heard = true
      const [name, a, b] = journeys[s.chapter].witness
      s.caption(`${name}\n${a}\n${b}`, 4400)
    }
    this.nearby = -1
    this.sites.forEach(({ x, y, hint, seal, zone }, i) => {
      const near =
        Math.abs(p.x - x) < (s.sea ? 48 : 35) &&
        Math.abs(p.y - y) < (s.sea ? 35 : 12) &&
        (!!s.sea || p.body.blocked.down)
      hint.setVisible(near)
      zone.setVisible(near)
      seal.setFillStyle(state.scrolls.includes(s.chapter * 3 + i) ? 0x799b95 : 0xffbe54)
      if (near) this.nearby = i
    })
  }
  read() {
    const s = this.s
    if (this.nearby < 0 || s.paused || s.busy || s.ended || s.freeze) return false
    const id = s.chapter * 3 + this.nearby
    if (!state.scrolls.includes(id)) {
      state.scrolls.push(id)
      persist()
    }
    s.touch?.reset()
    s.message?.setVisible(false)
    s.physics.pause()
    s.time.paused = true
    s.tweens.pauseAll()
    this.modal = loreModal(s, s.chapter, this.nearby, () => this.close())
    sound('chime')
    return true
  }
  close() {
    this.modal?.destroy()
    this.modal = undefined
    this.s.message?.setVisible(true)
    this.s.time.paused = false
    this.s.tweens.resumeAll()
    this.s.physics.resume()
  }
}
