import Phaser from 'phaser'
import { bone } from '../config'
import { type, image } from './Finish'
export function label(s: Phaser.Scene, x: number, y: number, t: string, color = bone, gap = 1) {
  const key = `type-${color}-${gap}-${t}`
  if (!s.textures.exists(key)) {
    type(t, gap > 1 ? 17 : 15, gap === 1 ? 1 : gap + 1, color, color, gap > 1).save(s, key)
  }
  const text = image(s, x, y, key).setOrigin(0.5, 0).setScrollFactor(0).setDepth(110)
  if (text.displayWidth > 300) text.setScale(300 / text.width)
  return text
}

// Wrap at a word boundary without embedding presentation breaks in the lore.
export function wrap(text: string, max: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    if (line && line.length + word.length + 1 > max) {
      lines.push(line)
      line = ''
    }
    line += (line ? ' ' : '') + word
  }
  if (line) lines.push(line)
  return lines
}
