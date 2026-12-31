import { haptic } from '../scenes/Court'
import Phaser from 'phaser'
import { state, rules } from '../state/GameState'
import { speed, jump, grace } from '../config'
import { sound } from '../utils/AudioSynth'
import type { Pose } from '../art/Actors'
import type { GameScene } from '../scenes/GameScene'
export type PlayerMode =
  | 'Crouch'
  | 'Idle'
  | 'Run'
  | 'Jump'
  | 'Fall'
  | 'Slash'
  | 'StaffStrike'
  | 'Dash'
  | 'Parry'
  | 'Hurt'
  | 'Dead'
export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body
  mode: PlayerMode = 'Idle'
  hp = rules().hp
  facing = 1
  combo = 0
  comboTime = 0
  invuln = 0
  coyote = 0
  jumpBuffer = 0
  elapsed = 0
  lock = 0
  charges = rules().charges
  recharge = 0
  relic = 0
  steps = 0
  parryCooldown = 0
  slashBuffer = 0
  struck = false
  parries = 0
  keys: Record<string, Phaser.Input.Keyboard.Key>
  constructor(
    public worldScene: GameScene,
    x: number,
    y: number,
  ) {
    super(worldScene, x, y, 'traveler-idle')
    this.setScale(0.5)
    worldScene.add.existing(this)
    worldScene.physics.add.existing(this)
    this.setOrigin(0.5, 1).setSize(20, 42).setOffset(70, 54).setDepth(12)
    this.keys = worldScene.input.keyboard!.addKeys('A,D,LEFT,RIGHT,S,DOWN') as typeof this.keys
  }
  get right() {
    return (
      this.keys.D.isDown || this.keys.RIGHT.isDown || this.worldScene.touch?.held('right') || false
    )
  }
  get left() {
    return (
      this.keys.A.isDown || this.keys.LEFT.isDown || this.worldScene.touch?.held('left') || false
    )
  }
  get crouching() {
    return (
      [0, 2].includes(this.worldScene.chapter) &&
      (this.keys.S.isDown || this.keys.DOWN.isDown || this.worldScene.touch?.held('hide'))
    )
  }
  pose(pose: Pose) {
    this.setTexture('traveler-' + pose)
    this.setFlipX(this.facing < 0)
  }
  enter(mode: PlayerMode, duration: number) {
    this.mode = mode
    this.elapsed = 0
    this.lock = duration
    this.struck = false
  }
  command(k: string) {
    if (!this.hp || this.worldScene.busy) return
    if (this.worldScene.chapter === 0 && ['KeyJ', 'KeyZ', 'KeyK', 'KeyX', 'KeyL'].includes(k))
      return
    if ([2, 4].includes(this.worldScene.chapter) && ['KeyJ', 'KeyZ', 'KeyK', 'KeyX'].includes(k))
      return
    if (['KeyW', 'ArrowUp', 'Space'].includes(k)) this.jumpBuffer = grace
    if (['KeyJ', 'KeyZ'].includes(k)) this.slashBuffer = 145
    if (this.lock > 0 || this.worldScene.freeze > 0) return
    if (['KeyK', 'KeyX'].includes(k) && this.parryCooldown <= 0) {
      this.enter('Parry', 315)
      this.parryCooldown = 415
      this.setVelocityX(0)
    }
    if (['ShiftLeft', 'ShiftRight', 'KeyC'].includes(k) && this.charges > 0) {
      this.charges--
      this.enter('Dash', 165)
      this.invuln = Math.max(this.invuln, 220)
      this.setVelocity(this.facing * 210, 0)
      sound('dash')
    }
    if (k === 'KeyL' && this.worldScene.chapter >= 2 && state.staffUnlocked && this.relic <= 0) {
      // The crossing pulse is a running action, not a combat animation lock.
      // Keep a buffered jump available even when casting on a crumbling reef.
      if (this.worldScene.sea) {
        this.relic = 800
        this.worldScene.pulse()
        sound('pulse')
        return
      }
      this.enter('StaffStrike', 300)
      this.relic = rules().pulse
      this.setVelocityX(0)
      sound('pulse')
    }
  }
  restore() {
    this.hp = rules().hp
    this.charges = rules().charges
    this.recharge = 0
  }
  hurt(from: number, damage = 1) {
    if (this.invuln > 0 || !this.hp) return
    this.hp = Math.max(0, this.hp - damage)
    this.invuln = rules().immunity
    this.enter(this.hp ? 'Hurt' : 'Dead', 205)
    this.setVelocity(from * 75, -93)
    this.worldScene.hurtFlash()
    this.worldScene.impact(this.x, this.y - 10, false)
    sound('hurt')
    if (!this.hp) this.worldScene.die()
  }
  guard() {
    if (this.mode !== 'Parry' || this.elapsed > rules().parry) return false
    this.invuln = 360
    this.parries++
    this.worldScene.impact(this.x + this.facing * 10, this.y - 12, true)
    this.worldScene.parryBurst(this.x + this.facing * 10, this.y - 12)
    this.lock = 65
    sound('parry')
    haptic()
    return true
  }
  tick(dt: number, t: number) {
    const b = this.body,
      s = this.worldScene
    this.elapsed += dt
    this.lock = Math.max(0, this.lock - dt)
    this.invuln -= dt
    this.comboTime -= dt
    this.relic -= dt
    this.parryCooldown -= dt
    this.steps -= dt
    if (this.charges < rules().charges) {
      this.recharge += dt
      if (this.recharge >= rules().dash * (state.equipped.includes(1) ? 0.75 : 1)) {
        this.charges++
        this.recharge = 0
      }
    }
    this.setAlpha(
      state.reducedMotion
        ? this.invuln > 0
          ? 0.78
          : 1
        : this.invuln > 0 && Math.floor(t / 60) % 2
          ? 0.57
          : 1,
    )
    const dir = s.sea ? 1 : Number(this.right) - Number(this.left)
    const on = b.blocked.down || b.touching.down
    this.coyote = on ? (s.sea ? 120 : grace) : Math.max(0, this.coyote - dt)
    if (!this.lock) {
      if (dir) this.facing = dir
      if (this.jumpBuffer > 0 && this.coyote > 0) {
        this.setVelocityY(-jump)
        this.jumpBuffer = this.coyote = 0
        sound('jump')
        s.dust(this.x, this.y)
      }
      if (this.slashBuffer > 0) {
        this.combo = this.comboTime > 0 ? (this.combo % 3) + 1 : 1
        this.slashBuffer = 0
        this.comboTime = 580
        this.enter('Slash', this.combo === 3 ? 320 : 226)
        this.setVelocityX(this.facing * 23)
        sound('slash', this.combo)
      } else {
        if (this.crouching && on && b.velocity.y >= 0) {
          this.setVelocityX(dir * 22 - (s.tuwa?.push ?? 0) * (state.equipped.includes(2) ? 0.6 : 1))
          this.mode = 'Crouch'
          this.pose('crouch')
          this.slashBuffer = 0
          return
        }
        const wind =
          (s.tuwa ? s.tuwa.push : (s.madyan?.gust ?? 0) * (on ? 8 : 20)) *
          (state.equipped.includes(2) ? 0.6 : 1)
        this.setVelocityX(
          Phaser.Math.Linear(
            b.velocity.x,
            dir * (s.sea ? s.sea.pace + (this.right ? 8 : this.left ? -24 : 0) : speed) - wind,
            Math.min(1, dt * 0.018),
          ),
        )
        this.mode = b.velocity.y < 0 ? 'Jump' : !on ? 'Fall' : dir ? 'Run' : 'Idle'
        if (this.mode === 'Run' && this.steps <= 0) {
          this.steps = 235
          sound('step')
        }
      }
    }
    this.jumpBuffer -= dt
    this.slashBuffer -= dt
    switch (this.mode) {
      case 'Dash':
        this.setVelocity(this.facing * 210, 0)
        if (Math.floor(this.elapsed / 38) !== Math.floor((this.elapsed - dt) / 38))
          s.dust(this.x, this.y)
        this.pose('dash')
        break
      case 'Parry':
        this.pose('guard')
        break
      case 'Hurt':
        this.pose('hurt')
        break
      case 'StaffStrike':
        this.pose('cast')
        if (this.elapsed > 75 && !this.struck) {
          s.pulse()
          this.struck = true
        }
        break
      case 'Slash': {
        const wind = this.combo === 3 ? 103 : 58
        this.pose(
          this.elapsed < wind
            ? 'coil'
            : this.combo === 1
              ? 'cut'
              : this.combo === 2
                ? 'rise'
                : 'finish',
        )
        if (this.elapsed >= wind && !this.struck) {
          s.slash(this.combo)
          this.struck = true
        }
        if (this.elapsed > wind + 32) this.setVelocityX(0)
        break
      }
      case 'Run':
        this.pose(Math.floor(t / 100) % 2 ? 'step' : 'stride')
        break
      case 'Idle':
        this.pose(Math.floor(t / 500) % 2 ? 'idle' : 'breathe')
        break
      case 'Jump':
        this.pose('jump')
        break
      case 'Fall':
        this.pose('fall')
        break
    }
  }
}
