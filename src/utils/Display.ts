import type Phaser from 'phaser'
import type { GameScene } from '../scenes/GameScene'
import { quiet } from './AudioSynth'
const coarse = matchMedia('(pointer: coarse)')
const portrait = matchMedia('(orientation: portrait)')
export const needsRotation = () => coarse.matches && portrait.matches
export function fullscreen() {
  if (document.fullscreenEnabled && !document.fullscreenElement)
    void document.documentElement.requestFullscreen().catch(() => {
      /* Embedded browsers can restrict fullscreen. Keep FIT. */
    })
}
export function toggleScreen() {
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  else fullscreen()
}
export function playScreen() {
  if (!coarse.matches) fullscreen()
}
export function setupDisplay(game: Phaser.Game) {
  const prompt = document.getElementById('rotate')!
  let blocked = false
  function resize() {
    const rotate = needsRotation()
    prompt.hidden = !rotate
    if (rotate !== blocked) {
      blocked = rotate
      const scene = game.scene.getScene('game') as GameScene | undefined
      if (rotate) {
        scene?.touch?.reset()
        scene?.input?.keyboard?.resetKeys()
        game.pause()
      } else game.resume()
    }
    quiet(rotate || document.hidden)
    if (!rotate) requestAnimationFrame(() => game.scale.refresh())
  }
  const key = (e: KeyboardEvent) => {
    if (needsRotation()) {
      e.stopImmediatePropagation()
      return
    }
    if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
      e.preventDefault()
      e.stopImmediatePropagation()
      toggleScreen()
    }
  }
  window.addEventListener('keydown', key, true)
  portrait.addEventListener('change', resize)
  coarse.addEventListener('change', resize)
  document.addEventListener('visibilitychange', resize)
  document.addEventListener('fullscreenchange', resize)
  game.events.once('ready', resize)
  if (game.isBooted) resize()
}
