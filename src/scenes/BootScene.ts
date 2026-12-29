import Phaser from 'phaser'
import { wanderer } from '../art/TitleArt'
import { cover, logotype } from '../art/Cover'
import { Pixels } from '../art/Pixels'
import { bone, gold } from '../config'
declare const __ART_FILES__: string[]
import { makeActors, actors, FW, FH } from '../art/Actors'
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot')
  }
  preload() {
    for (const name of [...actors, 'tiles']) {
      if (!__ART_FILES__.includes(name + '.png')) continue
      const tile = name === 'tiles'
      this.load.spritesheet('sheet-' + name, import.meta.env.BASE_URL + 'assets/' + name + '.png', {
        frameWidth: tile ? 64 : FW,
        frameHeight: tile ? 24 : FH,
      })
    }
  }
  create() {
    logotype().save(this, 'seal')
    cover().save(this, 'title-art')
    for (let i = 0; i < 8; i++) wanderer(i).save(this, 'hero' + i)
    for (const key of ['on', 'off', 'help']) {
      const p = new Pixels(17, 15)
      if (key === 'help') {
        p.rect(1, 3, 15, 9, bone)
        p.rect(2, 4, 13, 7, '#12101a')
        for (let y = 5; y <= 7; y += 2) for (let x = 3; x < 14; x += 3) p.rect(x, y, 2, 1, bone)
        p.rect(5, 9, 7, 1, bone)
      } else {
        p.poly([2, 6, 5, 6, 9, 2, 9, 13, 5, 9, 2, 9], bone)
        if (key === 'on') {
          p.rect(10, 6, 1, 3, bone)
          p.line(12, 4, 14, 6, bone)
          p.line(14, 8, 12, 10, bone)
          p.dot(14, 7, bone)
        } else {
          p.line(11, 6, 14, 9, gold)
          p.line(11, 9, 14, 6, gold)
        }
      }
      p.save(this, key)
    }
    const screen = new Pixels(17, 15)
    for (const x of [1, 15])
      for (const y of [2, 12]) {
        screen.line(x, y, x + (x === 1 ? 4 : -4), y, bone)
        screen.line(x, y, x, y + (y === 2 ? 3 : -3), bone)
      }
    screen.save(this, 'fullscreen')
    const spark = new Pixels(11, 11)
    spark.disc(5, 5, 3, '#eb5121')
    spark.rect(5, 0, 1, 11, gold)
    spark.rect(0, 5, 11, 1, gold)
    spark.disc(5, 5, 1, '#fff6c9')
    spark.save(this, 'spark')
    makeActors(this)
    this.scene.start('title')
  }
}
