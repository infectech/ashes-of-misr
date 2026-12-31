const key = 'ashes-of-misr-save'
type Save = {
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
    )
      return {
        ...fresh,
        ...data,
        approach: data.approach === true || (data.approach === undefined && !data.checkpoint),
        scrolls: Array.isArray(data.scrolls) ? data.scrolls.filter(Number.isInteger) : [],
        staffUnlocked: data.staffUnlocked === true || data.cleared.includes(2),
        hasRun:
          data.hasRun ?? (data.checkpoint > 0 || data.cleared.length > 0 || data.chapter !== 3),
      }
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
  return fresh
}
export const state = load()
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
