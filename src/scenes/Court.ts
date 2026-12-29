import Phaser from 'phaser'
import { iron } from '../levels/levelData'
import { label } from '../art/Font'
import { torch } from '../art/World'
import { start, state } from '../state/GameState'
import { sound } from '../utils/AudioSynth'
import type { GameScene } from './GameScene'
import type { Enemy } from '../entities/Enemy'

export function haptic() {
  try {
    navigator.vibrate?.(25)
  } catch {
    /* Unsupported on some browsers. */
  }
}
export class Court {
  inspected = false
  entered = false
  phaseTwo = false
  zone = -1
  skyMix = 0
  stormMix = 0
  private prompt: Phaser.GameObjects.Container
  private zoneLabel: Phaser.GameObjects.Image
  private atmosphere: Phaser.GameObjects.Graphics
  private seals: Phaser.GameObjects.Graphics
  private flare: Phaser.GameObjects.Graphics
  private gloom: Phaser.GameObjects.Rectangle
  private arenaWall?: Phaser.GameObjects.Rectangle
  constructor(
    public s: GameScene,
    public skies: Phaser.GameObjects.Image[],
  ) {
    // Canvas rendering does not apply WebGL tints; a layered veil darkens the vista.
    this.gloom = s.add
      .rectangle(160, 90, 320, 180, 0x0b0910)
      .setScrollFactor(0)
      .setDepth(-14)
      .setAlpha(0)
    this.atmosphere = s.add.graphics().setScrollFactor(0).setDepth(18)
    this.seals = s.add.graphics().setDepth(5)
    this.flare = s.add.graphics().setDepth(6).setBlendMode(Phaser.BlendModes.ADD)
    this.zoneLabel = label(s, 160, 35, iron.zones[0], '#d6aa70')
      .setScrollFactor(0)
      .setDepth(104)
      .setScale(0.45)
    this.prompt = s.add
      .container(iron.rod.x, iron.rod.y - 30)
      .setDepth(102)
      .setVisible(false)
    this.prompt.add(s.add.rectangle(0, 0, 126, 13, 0x120d0c, 0.92))
    this.prompt.add(
      label(s, 0, -3, '[E]  INSPECT SHATTERED ROD', '#ebc58c').setScale(0.4).setScrollFactor(1),
    )
    this.prompt.add(
      s.add
        .zone(0, 0, 132, 24)
        .setInteractive()
        .on('pointerdown', () => this.inspect()),
    )
    const rod = s.add.graphics().setDepth(5)
    rod
      .lineStyle(2, 0x9e734c)
      .lineBetween(iron.rod.x - 10, 138, iron.rod.x - 1, 133)
      .lineBetween(iron.rod.x + 4, 136, iron.rod.x + 11, 130)
    rod.lineStyle(1, 0xd7bd81).lineBetween(iron.rod.x - 2, 132, iron.rod.x, 130)
    for (const x of iron.checkpoints) {
      const g = s.add.graphics().setDepth(5)
      g.fillStyle(0x2e221e)
        .fillRect(x + 5, 117, 16, 23)
        .fillRect(x + 2, 114, 22, 4)
      g.lineStyle(1, 0x9e734c).strokeRect(x + 5, 117, 16, 23)
      g.fillStyle(0xf5bd5b).fillRect(x + 11, 121, 4, 8)
      torch(s, x + 13, 140)
    }
    for (const x of [1730, 2036]) torch(s, x, 140, true)
    const ruins = s.add.graphics().setDepth(3)
    for (const [x, y, w, weak] of s.level.floors) {
      if (x < 1200 || x >= 1650 || !weak) continue
      // Broken arch haunches under the collapsing keystones; no hidden colliders.
      for (const edge of [x + 3, x + w - 10]) {
        ruins.fillStyle(0x201819).fillRect(edge, y + 12, 8, 180 - y)
        ruins.lineStyle(1, 0x624735).lineBetween(edge, y + 14, edge, 180)
        ruins.lineStyle(1, 0x120d0c).lineBetween(edge + 3, y + 19, edge + 7, y + 35)
      }
      ruins
        .lineStyle(3, 0x332521)
        .lineBetween(x + 10, y + 15, x + 22, y + 26)
        .lineBetween(x + w - 10, y + 15, x + w - 22, y + 26)
    }
  }
  inspect() {
    if (
      Math.abs(this.s.hero.x - iron.rod.x) > 35 ||
      Math.abs(this.s.hero.y - iron.rod.y) > 24 ||
      this.s.ended ||
      this.s.paused
    )
      return
    this.inspected = true
    this.s.caption(iron.rod.name + '\n' + iron.rod.text, 5600)
    sound('chime')
  }
  enterArena(boss: Enemy) {
    this.entered = true
    boss.activeBoss = true
    boss.body.reset(1905, 55)
    boss.stun(1000)
    boss.setVelocityY(95)
    this.s.caption(this.s.level.captions[2][1], 4300)
    this.s.shown = 3
    this.arenaWall = this.s.add.rectangle(1688, 86, 8, 108, 0x39272b, 0.85).setDepth(5)
    this.s.physics.add.existing(this.arenaWall, true)
    this.s.physics.add.collider(this.s.hero, this.arenaWall)
    this.s.cameras.main.shake(200, 0.003)
  }
  collapse(boss: Enemy) {
    boss.body.enable = false
    boss.setActive(false).setTexture('champion-hurt').setAlpha(1)
    boss.glint.destroy()
    this.s.impact(boss.x, boss.y - 20, true)
    haptic()
    this.s.physics.pause()
    this.s.ended = true
    this.s.caption(iron.ending, 5500)
    this.s.tweens.add({
      targets: boss,
      angle: -82,
      y: 147,
      alpha: 0.12,
      duration: 1300,
      delay: 160,
    })
    this.s.time.delayedCall(3300, () => {
      this.arenaWall?.destroy()
      this.s.ended = false
      this.s.win()
    })
  }
  tick(t: number, dt: number) {
    const s = this.s,
      p = s.hero,
      boss = s.foes.find((e) => e.kind === 'champion')
    const zone = p.x < 550 ? 0 : p.x < 1200 ? 1 : p.x < 1650 ? 2 : 3
    if (zone !== this.zone) {
      this.zone = zone
      this.zoneLabel.setTexture(labelTexture(s, iron.zones[zone]))
    }
    this.phaseTwo = !!boss?.activeBoss && boss.hp < boss.maxHp / 2
    this.skyMix = Phaser.Math.Clamp((p.x - 390) / 310, 0, 1)
    this.stormMix = Phaser.Math.Clamp((p.x - 1500) / 220, 0, 1)
    this.skies[1].setAlpha(this.skyMix)
    this.skies[2].setAlpha(this.stormMix)
    this.gloom.setAlpha(this.stormMix * (this.phaseTwo ? 0.77 : 0.62))
    this.skies[0].setTint(this.phaseTwo ? 0x857479 : 0xffffff)
    this.skies[2].setTint(this.phaseTwo ? 0x9b858b : 0xffffff)
    if (!this.entered && p.x > 1700 && boss) this.enterArena(boss)
    this.prompt.setVisible(Math.abs(p.x - iron.rod.x) < 35 && Math.abs(p.y - iron.rod.y) < 24)
    if (p.body.blocked.down) {
      for (const x of iron.checkpoints)
        if (p.x >= x + 5 && p.x < x + 65 && x > state.checkpoint) {
          start(3, x)
          p.hp = 6
          p.charges = 3
          s.caption('STONE LANTERN KINDLED\nHealth and resolve restored.', 1900)
          sound('chime')
        }
    }
    const g = this.atmosphere.clear(),
      f = this.flare.clear(),
      detail = this.seals.clear()
    if (this.phaseTwo) g.fillStyle(0x0b0910, 0.18).fillRect(0, 0, 320, 180)
    const count = this.phaseTwo ? 150 : zone >= 2 ? 112 : 40
    for (let i = 0; i < count; i++) {
      const x = (i * 71 + 640 - ((t * (0.013 + (i % 4) * 0.007)) % 320)) % 320
      const y = (i * 43 + t * (0.013 + (i % 3) * 0.006)) % 180
      g.fillStyle(i % 3 ? 0xc6aaa0 : 0x8d7776, 0.3 + (i % 3) * 0.14).fillRect(x, y, 0.7, 0.6)
      if ((zone > 0 && zone < 3 && i % 5 === 0) || (this.phaseTwo && i % 4 === 0)) {
        g.fillStyle(0x180f19, 0.85)
          .fillRect(x, y, 3, 1)
          .fillRect(x + 1, y - 1 + Math.sin(t / 65 + i), 1, 3)
      }
    }
    for (const x of iron.checkpoints) {
      detail.lineStyle(1, x <= state.checkpoint ? 0xffdb86 : 0x9e734c).strokeCircle(x + 13, 124, 5)
    }
    for (const x of [1267, 1418, 1588]) {
      const y = 139
      detail.fillStyle(0x1b1219).fillRect(x - 4, y - 61, 8, 61)
      detail.fillTriangle(x - 4, y - 61, x, y - 70, x + 4, y - 61)
      detail
        .lineStyle(1, 0x8f2d2d, 0.45 + Math.sin(t / 130 + x) * 0.3)
        .lineBetween(x + 3, y - 59, x + 3, y - 4)
      for (let i = 0; i < 5; i++)
        detail
          .fillStyle(0xc65c42, 0.4 + Math.sin(t / 200 + i) * 0.25)
          .fillRect(x - 1, y - 50 + i * 8, 2, 3)
    }
    if (this.phaseTwo)
      for (const x of [1730, 2036]) {
        f.fillStyle(0xffac46, 0.13 + Math.sin(t / 73) * 0.025).fillEllipse(x, 104, 58, 109)
        for (let i = 0; i < 5; i++)
          f.fillStyle(i % 2 ? 0xffe4a0 : 0xe56a28, 0.8).fillRect(
            x - 6 + i * 3,
            78 - Math.sin(t / 97 + i) * 6,
            2,
            14,
          )
      }
  }
}
function labelTexture(s: GameScene, text: string) {
  const a = label(s, 0, 0, text, '#d6aa70'),
    key = a.texture.key
  a.destroy()
  return key
}
