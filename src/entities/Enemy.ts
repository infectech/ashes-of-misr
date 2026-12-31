import { haptic } from '../scenes/Court'
import Phaser from 'phaser'
import type { GameScene } from '../scenes/GameScene'
import type { Kind } from '../levels/levelData'
import type { Pose } from '../art/Actors'
import { sound } from '../utils/AudioSynth'
import { state, rules } from '../state/GameState'
const health: Record<Kind, number[]> = {
  raider: [2, 4, 6],
  hound: [2, 3, 4],
  spearman: [3, 5, 7],
  sorcerer: [3, 5, 7],
  shield: [4, 6, 8],
  archer: [2, 3, 5],
  executioner: [5, 8, 11],
  warden: [9, 14, 20],
  marshal: [12, 18, 26],
  champion: [36, 55, 75],
}
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body
  hp: number
  maxHp: number
  phase: 'patrol' | 'windup' | 'attack' | 'stunned' | 'recover' = 'patrol'
  timer = 0
  flash = 0
  facing = -1
  knock = 0
  connected = false
  minX: number
  maxX: number
  glint: Phaser.GameObjects.Image
  activeBoss = false
  attackIndex = 0
  attackKind: 'cleave' | 'slam' | 'lunge' = 'cleave'
  secondCleave = false
  landed = false
  posture = 0
  broken = false
  private pressure = 0
  private sidestep = 0
  private followUp = false
  private blinkX?: number
  private marks: Phaser.GameObjects.Graphics
  get stage() {
    return this.hp <= this.maxHp * 0.3 ? 3 : this.hp <= this.maxHp * 0.65 ? 2 : 1
  }
  get mini() {
    return this.kind === 'warden' || this.kind === 'marshal'
  }
  get limit() {
    return this.kind === 'champion' ? 10 : this.mini ? 7 : 4
  }
  get guarding() {
    return (
      !this.broken &&
      (this.phase === 'patrol' || this.phase === 'windup') &&
      (this.kind === 'shield' ||
        this.kind === 'marshal' ||
        (this.kind === 'spearman' && this.pressure > 0))
    )
  }
  constructor(
    public worldScene: GameScene,
    public kind: Kind,
    x: number,
    y: number,
  ) {
    super(worldScene, x, y, kind + '-idle')
    this.setScale(0.5)
    worldScene.add.existing(this)
    worldScene.physics.add.existing(this)
    this.setOrigin(0.5, 1)
      .setDepth(9)
      .setSize(24, kind === 'champion' ? 68 : 48)
      .setOffset(68, kind === 'champion' ? 28 : 48)
      .setFlipX(true)
    if (kind === 'hound') this.setSize(38, 22).setOffset(61, 74)
    this.hp = this.maxHp = health[kind][state.difficulty]
    this.marks = worldScene.add.graphics().setDepth(17)
    if (this.mini) this.setSize(24, 68).setOffset(68, 28)
    const floor = worldScene.level.floors.find(([l, , w]) => x >= l && x < l + w)!
    this.minX = floor[0] + 11
    this.maxX = floor[0] + floor[2] - 11
    this.glint = worldScene.add.image(x, y, 'spark').setDepth(14).setVisible(false)
  }
  stun(ms: number) {
    this.blinkX = undefined
    this.followUp = false
    this.phase = 'stunned'
    this.timer = ms
    this.setVelocityX(0)
    this.glint.setVisible(false)
  }
  strain(amount: number) {
    if (this.broken) return
    this.pressure = 1700
    this.posture += amount * (state.equipped.includes(3) ? 1.35 : 1)
    if (this.posture < this.limit) return
    this.broken = true
    this.stun(1300)
    this.worldScene.impact(this.x, this.y - 15, true)
    this.worldScene.dust(this.x, this.y - 13)
    this.worldScene.floatText(this.x, this.y - 38, 'BROKEN', '#ffefb6')
    sound('rockfall')
  }
  private parried() {
    this.stun(this.kind === 'champion' ? 1150 : 1050)
    this.strain(4)
    this.knock = 95
    this.setVelocityX(-this.facing * 40)
  }
  damage(n: number, d: number, heavy: boolean) {
    if (!this.active) return
    const block = this.guarding && d === -this.facing
    if (this.broken) {
      n += heavy ? 5 : 3
      this.broken = false
      this.posture = 0
      this.pressure = 0
      this.stun(320)
      heavy = true
    } else this.strain(heavy ? 3 : 1)
    if (block) {
      this.worldScene.impact(this.x + this.facing * 8, this.y - 13, false)
      if (!this.broken) this.worldScene.floatText(this.x, this.y - 38, 'GUARD', '#ffd680')
      sound('parry')
      return
    }
    this.hp = Math.max(0, this.hp - n)
    this.flash = 80
    this.knock = 90
    this.setVelocityX(d * (this.kind === 'champion' ? 36 : 90))
    const s = this.worldScene
    s.impact(this.x, this.y - (this.kind === 'hound' ? 7 : 16), heavy)
    sound('hit')
    if (
      this.kind !== 'champion' &&
      !this.mini &&
      this.phase !== 'stunned' &&
      !(this.kind === 'executioner' && this.phase === 'windup')
    )
      this.stun(heavy ? 360 : 160)
    if (!this.hp) {
      this.marks.destroy()
      if (this.kind === 'champion' && s.court) {
        s.court.collapse(this)
        return
      }
      this.disableBody(true, true)
      this.glint.destroy()
      s.dust(this.x, this.y)
      if (this.kind === 'champion') s.win()
    }
  }
  tick(dt: number, t: number) {
    if (!this.active) return
    this.pressure -= dt
    this.sidestep -= dt
    if (this.pressure <= 0 && !this.broken) this.posture = Math.max(0, this.posture - dt * 0.0015)
    if (this.broken && this.timer <= dt) {
      this.broken = false
      this.posture = 0
      this.pressure = 0
    }
    const g = this.marks.clear(),
      top = this.y - (this.mini || this.activeBoss ? 47 : 35)
    if (
      (this.hp < this.maxHp || this.posture || this.guarding) &&
      Math.abs(this.worldScene.hero.x - this.x) < 130
    ) {
      g.fillStyle(0x100e16).fillRect(this.x - 13, top, 26, 6)
      g.fillStyle(0xc9533d).fillRect(this.x - 12, top + 1, (24 * this.hp) / this.maxHp, 2)
      g.fillStyle(this.broken ? 0xffefb6 : 0xe8a848).fillRect(
        this.x - 12,
        top + 4,
        24 * Math.min(1, this.posture / this.limit),
        1,
      )
      if (this.guarding)
        g.lineStyle(1, 0xffd680).lineBetween(
          this.x + 10 * this.facing,
          this.y - 24,
          this.x + 10 * this.facing,
          this.y - 5,
        )
    }
    if (this.blinkX !== undefined)
      g.lineStyle(1, 0xca89e5).strokeEllipse(this.blinkX, this.y, 22, 5)
    if (this.phase === 'windup' && this.kind === 'executioner') {
      g.fillStyle(0xf05332, 0.52).fillRect(this.x + (this.facing < 0 ? -41 : 0), this.y - 3, 41, 3)
      g.fillStyle(0xff673e).fillTriangle(this.x - 4, top - 6, this.x + 4, top - 6, this.x, top)
    }
    if (this.kind === 'champion' && this.worldScene.court) {
      this.championTick(dt, t)
      return
    }
    const s = this.worldScene,
      p = s.hero,
      dx = p.x - this.x,
      dist = Math.abs(dx),
      mage = this.kind === 'sorcerer',
      archer = this.kind === 'archer',
      ranged = mage || archer,
      boss = this.mini,
      axe = this.kind === 'executioner',
      hound = this.kind === 'hound',
      raider = this.kind === 'raider',
      reach = hound ? 56 : ranged ? 160 : boss ? 72 : axe ? 41 : 34,
      notice = state.equipped.includes(0) ? (boss ? 0.86 : 0.72) : 1,
      sight = reach * notice
    this.timer -= dt
    this.flash -= dt
    this.knock -= dt
    this.glint.setVisible(false)
    if (this.knock <= 0) this.setVelocityX(0)
    if (boss && dist < 196) this.activeBoss = true
    let pose: Pose = Math.floor(t / 470) % 2 ? 'breathe' : 'idle'
    if (this.phase === 'patrol') {
      this.facing = dx < 0 ? -1 : 1
      if (
        raider &&
        p.comboTime > 0 &&
        p.combo >= 1 &&
        this.sidestep <= 0 &&
        dist < 31 &&
        this.x - this.facing * 20 > this.minX &&
        this.x - this.facing * 20 < this.maxX
      ) {
        this.sidestep = 2200
        this.phase = 'recover'
        this.timer = 215
        this.knock = 190
        this.setVelocityX(-this.facing * 92)
        pose = 'dash'
      } else if (dist < sight && Math.abs(this.y - p.y) < (archer ? 75 : 32)) {
        this.phase = 'windup'
        this.attackIndex++
        const stagger = s.foes.some(
          (e) => e !== this && e.active && e.phase === 'windup' && Math.abs(e.x - this.x) < 150,
        )
          ? 220
          : 0
        const delay = p.mode === 'Dash' || (raider && this.attackIndex % 2 === 0) ? 180 : 0
        this.timer =
          (hound
            ? 350
            : raider
              ? 400
              : boss
                ? this.stage > 1
                  ? 410
                  : 570
                : ranged
                  ? 700
                  : axe
                    ? 820
                    : 450) *
            rules().windup +
          stagger +
          delay
        if (mage && dist < 62 && this.maxX - this.minX > 95)
          this.blinkX = this.facing < 0 ? this.maxX : this.minX
        if (this.mini && this.stage > 1) this.followUp = true
        this.connected = false
      } else if (dist < (boss ? 192 : 107) * notice && !ranged) {
        this.setVelocityX(this.facing * (hound ? 48 : boss ? 37 : 23))
        pose = Math.floor(t / 130) % 2 ? 'step' : 'stride'
      }
    } else if (this.phase === 'windup') {
      pose = 'coil'
      if (hound || archer)
        g.lineStyle(0.6, 0xffc664, 0.65).lineBetween(
          this.x,
          this.y - (hound ? 6 : 14),
          p.x,
          p.y - 10,
        )
      if (!hound)
        this.glint
          .setPosition(
            this.x + this.facing * (raider ? 7 : mage ? 9 : 14),
            this.y - (raider ? 31 : mage ? 28 : 18),
          )
          .setVisible(true)
          .setAlpha(Math.floor(this.timer / 68) % 2 ? 0.58 : 1)
      if (this.timer <= 0) {
        this.phase = 'attack'
        this.timer = hound ? 264 : boss ? 260 : 169
        if (mage) {
          s.serpent(this.x, this.y, this.facing)
          if (this.blinkX !== undefined) {
            s.dust(this.x, this.y)
            this.body.reset(this.blinkX, this.y)
            this.blinkX = undefined
          }
          sound('serpent')
        } else if (archer) {
          s.arrow(this.x, this.y - 14, p.x, p.y - 10)
          sound('lunge')
        } else sound('lunge')
      }
    } else if (this.phase === 'attack') {
      pose = 'thrust'
      if (!ranged) {
        this.setVelocityX(
          boss && this.connected ? 0 : this.facing * (hound ? 195 : boss ? 155 : axe ? 28 : 78),
        )
        if (
          !this.connected &&
          dx * this.facing >= -7 &&
          dist <= (hound ? 15 : boss || axe ? 41 : 32) &&
          Math.abs(p.y - this.y) < (hound ? 10 : 18)
        ) {
          this.connected = true
          if (!axe && p.guard()) this.parried()
          else p.hurt(this.facing, axe ? 2 : 1)
        }
      }
      if (
        this.phase === 'attack' &&
        this.timer <= 0 &&
        (this.followUp || (this.kind === 'spearman' && this.attackIndex % 2 === 0 && dist < 40))
      ) {
        this.followUp = false
        this.attackIndex++
        this.phase = 'windup'
        this.timer = 365
        this.connected = false
        this.facing = dx < 0 ? -1 : 1
        if (this.kind === 'marshal') s.serpent(this.x, this.y, this.facing, true)
      } else if (this.timer <= 0) {
        this.phase = 'recover'
        this.timer = boss ? 490 : 725
        if (this.kind === 'spearman' || hound) {
          this.knock = 210
          this.setVelocityX(-this.facing * 51)
        }
      }
    } else {
      if (this.phase === 'stunned') pose = 'hurt'
      if (this.timer <= 0) this.phase = 'patrol'
    }
    if (
      (this.x <= this.minX && this.body.velocity.x < 0) ||
      (this.x >= this.maxX && this.body.velocity.x > 0)
    )
      this.setVelocityX(0)
    this.setFlipX(this.facing < 0)
    this.setTexture(this.kind + '-' + pose + (this.flash > 0 ? '-flash' : ''))
  }
  private championTick(dt: number, t: number) {
    const s = this.worldScene,
      p = s.hero
    if (!this.activeBoss) {
      this.setVelocityX(0)
      return
    }
    this.timer -= dt
    this.flash -= dt
    this.knock -= dt
    this.glint.setVisible(false)
    const enraged = this.stage >= 2
    const dx = p.x - this.x,
      dist = Math.abs(dx)
    let pose: Pose = Math.floor(t / 470) % 2 ? 'idle' : 'breathe'
    if (this.phase === 'patrol') {
      this.facing = dx < 0 ? -1 : 1
      if (dist < 150) {
        const preferred =
          p.y < this.y - 22 || (this.stage === 3 && this.attackIndex % 3 === 2)
            ? 'slam'
            : dist > 62
              ? 'lunge'
              : 'cleave'
        const alternative = preferred === 'slam' ? (dist > 62 ? 'lunge' : 'cleave') : 'slam'
        this.attackKind =
          this.attackIndex && preferred === this.attackKind ? alternative : preferred
        this.attackIndex++
        this.phase = 'windup'
        this.timer =
          ((this.attackKind === 'slam' ? 800 : 620) -
            (this.stage - 1) * 60 +
            (p.mode === 'Dash' ? 190 : 0)) *
          rules().windup
        this.connected = this.secondCleave = this.landed = false
      } else {
        this.setVelocityX(this.facing * (this.stage === 3 ? 76 : 42))
        pose = 'stride'
      }
    } else if (this.phase === 'windup') {
      this.setVelocityX(0)
      const range =
        this.attackKind === 'lunge' ? 95 : this.attackKind === 'cleave' ? 48 : Math.min(dist, 65)
      this.marks
        .fillStyle(this.attackKind === 'slam' ? 0xff6145 : 0xffca64, 0.48)
        .fillRect(this.x + (this.facing < 0 ? -range : 0), 137, range, 2)
      pose = 'coil'
      this.glint
        .setPosition(this.x + this.facing * 21, this.y - 27)
        .setVisible(true)
        .setTint(this.attackKind === 'slam' ? 0xff7957 : 0xffd16a)
        .setAlpha(Math.floor(this.timer / 85) % 2 ? 0.4 : 1)
      if (this.timer <= 0) {
        this.phase = 'attack'
        this.timer = this.attackKind === 'slam' ? 1050 : 230
        if (this.attackKind === 'slam')
          this.setVelocity(this.facing * Math.min(105, dist * 1.5), -188)
        sound('lunge')
        if (enraged) {
          s.serpent(this.x - 12, 140, -1)
          s.serpent(this.x + 12, 140, 1)
          sound('serpent')
        }
      }
    } else if (this.phase === 'attack') {
      pose = this.attackKind === 'slam' ? 'finish' : this.secondCleave ? 'rise' : 'thrust'
      if (this.attackKind === 'slam') {
        if (!this.landed && this.body.blocked.down && this.body.velocity.y >= 0) {
          this.landed = true
          this.timer = 130
          s.dust(this.x, 140)
          if (!state.reducedMotion) s.cameras.main.shake(150, 0.003)
          s.serpent(this.x - 10, 140, -1, true)
          s.serpent(this.x + 10, 140, 1, true)
          sound('rockfall')
        }
      } else this.setVelocityX(this.facing * (this.attackKind === 'lunge' ? 245 : 38))
      if (
        !this.connected &&
        dist < (this.attackKind === 'lunge' ? 39 : 47) &&
        Math.abs(p.y - this.y) < 24 &&
        dx * this.facing > -8
      ) {
        this.connected = true
        if (p.guard()) {
          this.parried()
        } else {
          p.hurt(this.facing)
          haptic()
        }
      }
      if (this.phase === 'attack' && this.timer <= 0) {
        if (this.attackKind === 'cleave' && !this.secondCleave) {
          this.secondCleave = true
          this.connected = false
          this.phase = 'windup'
          this.timer = 390
          // Keep the second cleave parryable, with its own shorter telegraph.
        } else {
          this.phase = 'recover'
          this.timer = [820, 540, 390][this.stage - 1]
          this.setVelocityX(0)
        }
      }
    } else {
      if (this.knock <= 0) this.setVelocityX(0)
      if (this.phase === 'stunned') pose = 'hurt'
      if (this.timer <= 0) this.phase = 'patrol'
    }
    if ((this.x < 1720 && this.body.velocity.x < 0) || (this.x > 2070 && this.body.velocity.x > 0))
      this.setVelocityX(0)
    this.setFlipX(this.facing < 0).setTexture('champion-' + pose + (this.flash > 0 ? '-flash' : ''))
  }
}
