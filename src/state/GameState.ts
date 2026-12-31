const key = 'ashes-of-misr-save'
export const modes = ['Story', 'Standard', 'Trial'] as const
export const balance = [
  { hp: 8, charges: 3, dash: 690, parry: 195, pulse: 800, immunity: 1100, windup: 1.18 },
  { hp: 6, charges: 3, dash: 950, parry: 150, pulse: 1400, immunity: 750, windup: 1 },
  { hp: 4, charges: 2, dash: 1250, parry: 110, pulse: 1800, immunity: 550, windup: 0.88 },
]
export const relics = [
  ['Reed Band', 'Slower detection'],
  ['Desert Sandals', 'Faster dash recovery'],
  ['Traveler’s Cloak', 'Less wind and cold'],
  ['Bronze Bracer', 'Stronger guard breaks'],
  ['Salt Pendant', 'Shorter stumbles'],
]
type Save = {
  difficulty: number
  equipped: number[]
  reducedMotion: boolean
  approach: boolean
  scrolls: number[]
  staffUnlocked: boolean
  hasRun: boolean
  chapter: number
  cleared: number[]
  unlocked: number[]
  sound: boolean
  checkpoint: number
}
function load(): Save {
  const fresh = {
    difficulty: 1,
    equipped: [],
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    approach: true,
    scrolls: [],
    staffUnlocked: false,
    hasRun: false,
    chapter: 0,
    cleared: [],
    unlocked: [0],
    sound: true,
    checkpoint: 0,
  }
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null')
    if (
      data &&
      Array.isArray(data.cleared) &&
      Array.isArray(data.unlocked) &&
      Number.isInteger(data.chapter) &&
      data.chapter >= 0 &&
      data.chapter < 5
    ) {
      const scrolls: number[] = Array.isArray(data.scrolls)
        ? data.scrolls.filter((id: number) => Number.isInteger(id) && id >= 0 && id < 15)
        : []
      const gear: number[] = Array.isArray(data.equipped) ? data.equipped : []
      return {
        ...fresh,
        ...data,
        approach: data.approach === true || (data.approach === undefined && !data.checkpoint),
        difficulty: [0, 1, 2].includes(data.difficulty) ? data.difficulty : 1,
        scrolls: [...new Set(scrolls)],
        equipped: [...new Set(gear)]
          .filter((i) => Number.isInteger(i) && scrolls.includes(i * 3 + 1))
          .slice(0, 2),
        reducedMotion:
          typeof data.reducedMotion === 'boolean' ? data.reducedMotion : fresh.reducedMotion,
        cleared: data.cleared.filter((i: number) => Number.isInteger(i) && i >= 0 && i < 5),
        staffUnlocked: data.staffUnlocked === true || data.cleared.includes(2),
        hasRun:
          data.hasRun ?? (data.checkpoint > 0 || data.cleared.length > 0 || data.chapter !== 3),
      }
    }
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
  return fresh
}
export const state = load()
export const rules = () => balance[state.difficulty]
export function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    /* Keep the in-memory save. */
  }
}
export function start(chapter: number, checkpoint?: number, approach = checkpoint === undefined) {
  state.approach = approach
  state.hasRun = true
  state.chapter = chapter
  state.checkpoint = checkpoint ?? 0
  persist()
}
export function unlockStaff() {
  state.staffUnlocked = true
  persist()
}
export function finish(chapter: number) {
  if (chapter === 2) state.staffUnlocked = true
  for (const i of [chapter, (chapter + 1) % 5])
    if (!state.unlocked.includes(i)) state.unlocked.push(i)
  if (!state.cleared.includes(chapter)) state.cleared.push(chapter)
  start((chapter + 1) % 5)
}
