# Gates: Trial of Iron

OWNS: src/**, tests/**, package.json, README.md

Scope: Implement the ten Trial of Iron recommendations in sequence. Keep the Chronicler fictional, the sacred ascent peaceful and existing saves usable.

- [x] G1: Difficulty selection and equipment survive reload; posture, parries, enemy responses, three classes, both minibosses, combat feedback and three Champion phases work in play.
  CHECK: node tests/trial.mjs
  EXPECT: Trial checks passed
  EVIDENCE: Trial checks passed, including an input-driven duel from the final lantern through phases I, II and III.
- [x] G2: Both routes across all five chapters remain traversable with the new encounters and environmental hazards.
  CHECK: node tests/routes.mjs (repeat with Story and Trial arguments)
  EXPECT: All routes passed
  EVIDENCE: All 30 route and difficulty combinations passed, including both checkpoints per route.
- [x] G3: All five closing sequences and chapter-specific mechanics pass the browser suite.
  CHECK: node tests/playthrough.mjs all
  EXPECT: SEA PASS
  EVIDENCE: All five chapter suites passed through SEA PASS, including ending navigation and mobile controls.
- [x] G4: All scrolls and touch interactions remain usable.
  CHECK: node tests/story.mjs
  EXPECT: Title, touch and three scrolls: 5
  EVIDENCE: Title, touch and three scrolls: 5. Menu suite also passed legacy Continue, sound, rotation and touch controls.
- [x] G5: Production TypeScript and asset build succeeds.
  CHECK: npm.cmd run build
  EXPECT: built in
  EVIDENCE: TypeScript passed and Vite built 42 modules.
