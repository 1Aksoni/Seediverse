# Seediverse delivery plan

One developer, one playable milestone at a time. These are exit criteria, not calendar estimates. All test thresholds are proposed decision aids for small formative studies. Use voluntary observation and handwritten notes. No analytics integration is required.

## 0 — Direction approved

Hybrid play, direct interaction, branching nectar and a persistent personal universe are MVP requirements.

## 1 — Headless gameplay validation • approved

Initialize strict TypeScript tooling. Implement the deterministic ten-season domain and data-driven species only. Test both lineages, collection limits, recovery, forecast variations, trait openings, conservation and replay. Compare fixed and adaptive strategies and report the limits of the search. Record balance issues and stop for owner approval. Automated results cannot establish enjoyment.

## 2 — Playable graphical prototype • review gate

Wire the tested domain to Phaser and Vite. Build a directly manipulable planet, ambient motion, species inspection, forecast, preview, outcome and restart with simple shapes.

- Complete ten turns on phone and desktop without developer tools. Preview and commit agree. Invalid moves cost nothing.
- Automated checks cover water conservation, capacity, sunlight, establishment, sleep, revival, protected and blocked gusts, fixed-seed replay and final scoring.
- A new player can plant and make a meaningful first move in 15 seconds and see growth within one minute. Measure against 5–10 minutes. Observe five new players. Aim for four predicting a gust and three voluntarily starting another world with a different plan. Resolve confusing controls before expanding.

## 3 — Complete the MVP loop

Expose the guide and traits, local resume and My Universe. Verify that multiple named resting and thriving planets retain appearance, discoveries, condition, generation, inherited trait and event history after reload. Revisiting must leave live state unchanged. Include settings and accessible controls.

- Reproduce every species fixture and check the two trait openings, plain fallback, abandonment and no stacking. Recheck paths after any balance change.
- Reload at planting, mid-turn selection and outcome without duplicate rewards. Simulate denied storage, malformed and newer saves. Preserve existing data.
- Enumerate the six later gust pairs and test for a single trivial winning strategy. In a second five-player session, at least three start another world and name a different experiment. If discovery ends too early, test mutually competing goals before authoring more content.

## 4 — Polish and release candidate

Finish original art, sound, responsive layout, onboarding and performance work. Keep ads disabled.

- Test at 320 × 568 CSS pixels, tablet landscape and desktop, with real touch coverage on both target mobile platforms. Verify readable forecasts, focus order, text equivalents, mute, reduced motion, tab restoration and rotation.
- Record results against [performance budgets](ARCHITECTURE.md). Check ten resets for growing listener counts or retained scenes. Resolve crashes, progress loss and input blockers.
- Pass type checks, lint, automated tests and production build. Smoke-test a static deployment, verify asset rights and review name availability before public launch. Document any unsupported devices.
- Invite testers back after a few days. Record voluntary returns and reasons. A small sample informs design and cannot establish commercial demand.

## 5 — Optional expansion

Prioritize the most common unmet player need. Test one addition at a time against the ad-free baseline. Candidates include alternate objectives, a new habitat pair or deeper inheritance. Introduce a new resource only if players can predict its effect and it changes viable strategies. Consider [sponsorship](MONETIZATION.md) only after repeat play is demonstrated and separately approved.

If capacity shrinks, cut ambient variations and decorative portrait details first. Preserve previews, recovery, mobile usability, save integrity and a reason to replay.

## Phase 1 evidence and open balance decisions

Run on Node 24 with npm ci, npm run typecheck, npm test and npm run validate. The first three commands install locked development tools, check strict types and run ten tests. The last command runs the balance study against current rules. The following results are historical and predate the Phase 2 changes. No browser, art, storage or live player testing was part of this phase.

- **Replay and discovery** — 1,200 seeded action histories checked 12,000 transitions for deterministic replay, immutability, water bounds and collection limits. The single permanent nectar field makes the two specialist IDs mutually exclusive. The two worked routes together discover all eight under every forecast. This establishes a two-world minimum for completion. Return motivation is unmeasured.
- **Balance revision** — allowing a four-drop fan to feed Spoolbug produced 12 fixed plain-seed scripts winning all six forecasts with at most two non-wait actions. Requiring exactly three drops reduced this to zero for plain and each tested inherited opening. Show the fan folding at four so players can infer why.
- **Scope of search** — exhaustively tested fixed scripts with zero, one or two non-wait turns per opening and forecast. For plain seeds, 2 of 6 wait-only runs, 132 of 624 legal one-action runs and 4,883 of 27,306 two-action runs won, including mastery. These are script counts, not player win rates. No claim of optimality across all ten-action policies.
- **Remaining shortcut** — plain BC reaches mastery by waiting and CB thrives. AB, the first world, rests. Both adaptive routes reach mastery on all forecasts with two transfers and two targeted weaves. Protection is too predictable to assume long-term depth. Test a variant where roots anchor only an established colony and compare voluntary unprotected gusts before adding systems.
- **Recovery** — sample 100 generated histories per forecast at each checkpoint. Exclude those that win by waiting. Search all legal continuations until finding a win or exhausting the remaining turns. After season 6, 490/490 could recover. After 8, 493/496 could recover. After 9, 255/505 could recover. These are independent samples. Give a clear preview before the last two turns. Resting outcomes keep the planet and guide.
- **Inheritance** — compare the minimum non-wait actions for mastery across the two changed Dawn positions and six Dew transfers. Under AB, Dawn on C achieves blue mastery with zero further interventions while Dew needs at least one. Under AC, Dew A to C achieves amber mastery without further interventions while changing the sun needs two. Show the forecast before trait choice. Passive victories also show how much leverage these openings have.
- **Approval gate** — decide whether occasional effortless thriving fits cozy play and whether mastery should require a more deliberate choice. Human testing of timing, branch comprehension, recovery, attachment and replay remains for the approved browser phase.

## Phase 2 verification and remaining limits

The playable build is ready for owner review. Phase 3 remains unapproved. Use [README.md](README.md) for setup, project structure, screenshots location and the human study.

- Domain checks passed 12/12. The inherited passive-mastery fixture now checks two visitors and thriving, retaining its trait comparison. The interrupted bud test uses AC to avoid weaving a bare site. Added explicit tests for living anchors, interrupted cultivation and passive outcomes across all six forecasts and all openings.
- Plain waiting thrives on two forecasts and never earns mastery. Of 582 legal single-intervention scripts, 120 win including five mastery finishes. Of 23,154 two-intervention scripts, 4,108 win including 324 mastery finishes. No fixed plain strategy with at most two interventions wins all forecasts. Deliberately draining a cup at the right time can still deliver mastery with just one intervention. Both adaptive paths master every forecast. Weaving established sites remains powerful.
- Repeating the Phase 1 recovery study gives 481/481 recoverable after turn six, 504/508 after eight and 282/517 after nine. Review final-turn comprehension with humans.
- Local Chrome completed both ten-turn mastery routes, desktop mouse on amber and emulated touch on blue. Checked previews, gestures, guide, inheritance, restart and control bounds at 320×568, 568×320, 812×375 and 768×1024 in addition to 1366×850 and 390×844. No captured console errors or uncaught exceptions. Ten restart cycles per mode retained 57 event listeners with no DOM node growth after garbage collection. This is a limited leak check.
- Strict types and production build passed. Vite warns about a roughly 1.24 MB minified JS bundle (345 KB gzip). Biome exits successfully with 35 warnings for assertion and CSS style conventions and 27 informational suggestions. Cold procedural texture generation, per-frame Canvas painting and battery use need real phone measurements. No physical iOS/Android, Safari, Firefox, assistive technology, long-duration heap or human pacing results yet.
- The prototype uses the field guide to inspect visitors. Direct creature taps with host highlighting, richer sound and distinct inherited visual themes remain polish ideas. Local progress is intentionally session-only.
