import { haptic } from '../scenes/Court'
import Phaser from 'phaser'
import type { GameScene } from '../scenes/GameScene'
import type { Kind } from '../levels/levelData'
import type { Pose } from '../art/Actors'
import { sound } from '../utils/AudioSynth'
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
    this.hp = this.maxHp = kind === 'champion' ? 36 : kind === 'raider' || kind === 'hound' ? 2 : 3
    const floor = worldScene.level.floors.find(([l, , w]) => x >= l && x < l + w)!
    this.minX = floor[0] + 11
    this.maxX = floor[0] + floor[2] - 11
    this.glint = worldScene.add.image(x, y, 'spark').setDepth(14).setVisible(false)
  }
  stun(ms: number) {
    this.phase = 'stunned'
    this.timer = ms
    this.setVelocityX(0)
    this.glint.setVisible(false)
  }
  damage(n: number, d: number, heavy: boolean) {
    if (!this.active) return
    this.hp = Math.max(0, this.hp - n)
    this.flash = 80
    this.knock = 90
    this.setVelocityX(d * (this.kind === 'champion' ? 36 : 90))
    const s = this.worldScene
    s.impact(this.x, this.y - (this.kind === 'hound' ? 7 : 16), heavy)
    sound('hit')
    if (this.kind !== 'champion' && this.phase !== 'stunned') this.stun(heavy ? 360 : 160)
    if (!this.hp) {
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
    if (this.kind === 'champion' && this.worldScene.court) {
      this.championTick(dt, t)
      return
    }
    const s = this.worldScene,
      p = s.hero,
      dx = p.x - this.x,
      dist = Math.abs(dx),
      mage = this.kind === 'sorcerer',
      boss = this.kind === 'champion',
      hound = this.kind === 'hound',
      raider = this.kind === 'raider',
      reach = hound ? 56 : mage ? 175 : boss ? 43 : 34
    this.timer -= dt
    this.flash -= dt
    this.knock -= dt
    this.glint.setVisible(false)
    if (this.knock <= 0) this.setVelocityX(0)
    if (boss && dist < 196) this.activeBoss = true
    let pose: Pose = Math.floor(t / 470) % 2 ? 'breathe' : 'idle'
    if (this.phase === 'patrol') {
      this.facing = dx < 0 ? -1 : 1
      if (dist < reach && Math.abs(this.y - p.y) < 32) {
        this.phase = 'windup'
        this.timer = hound ? 350 : raider ? 400 : boss ? 380 : mage ? 650 : 450
        this.connected = false
      } else if (dist < (boss ? 192 : 107) && !mage) {
        this.setVelocityX(this.facing * (hound ? 48 : boss ? 37 : 23))
        pose = Math.floor(t / 130) % 2 ? 'step' : 'stride'
      }
    } else if (this.phase === 'windup') {
      pose = 'coil'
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
        this.timer = hound ? 264 : 169
        if (mage) {
          s.serpent(this.x, this.y, this.facing)
          sound('serpent')
        } else sound('lunge')
      }
    } else if (this.phase === 'attack') {
      pose = 'thrust'
      if (!mage) {
        this.setVelocityX(this.facing * (hound ? 195 : boss ? 103 : 78))
        if (
          !this.connected &&
          dx * this.facing >= -7 &&
          dist <= (hound ? 15 : boss ? 39 : 32) &&
          Math.abs(p.y - this.y) < (hound ? 10 : 18)
        ) {
          this.connected = true
          if (p.guard()) {
            this.stun(1050)
            this.knock = 95
            this.setVelocityX(-this.facing * 75)
          } else p.hurt(this.facing)
        }
      }
      if (this.timer <= 0) {
        this.phase = 'recover'
        this.timer = boss ? 490 : 725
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
    const enraged = this.hp < this.maxHp / 2
    const dx = p.x - this.x,
      dist = Math.abs(dx)
    let pose: Pose = Math.floor(t / 470) % 2 ? 'idle' : 'breathe'
    if (this.phase === 'patrol') {
      this.facing = dx < 0 ? -1 : 1
      if (dist < 150) {
        this.attackKind = (['cleave', 'lunge', 'slam'] as const)[this.attackIndex++ % 3]
        this.phase = 'windup'
        this.timer = this.attackKind === 'slam' ? 800 : 620
        this.connected = this.secondCleave = this.landed = false
      } else {
        this.setVelocityX(this.facing * 34)
        pose = 'stride'
      }
    } else if (this.phase === 'windup') {
      this.setVelocityX(0)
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
          s.cameras.main.shake(150, 0.003)
          s.serpent(this.x - 10, 140, -1, true)
          s.serpent(this.x + 10, 140, 1, true)
          sound('rockfall')
        }
      } else this.setVelocityX(this.facing * (this.attackKind === 'lunge' ? 150 : 38))
      if (
        !this.connected &&
        dist < (this.attackKind === 'lunge' ? 39 : 47) &&
        Math.abs(p.y - this.y) < 24 &&
        dx * this.facing > -8
      ) {
        this.connected = true
        if (p.guard()) {
          this.stun(1150)
          this.setVelocityX(-this.facing * 40)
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
          this.timer = enraged ? 540 : 820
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
