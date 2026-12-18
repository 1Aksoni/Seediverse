# Seediverse architecture

Phase 2 runs on Vite and Phaser 3. The live implementation map is in [README.md](README.md). The table below describes the target structure as responsibilities grow. Persistence and the archive are future designs only.

## Runtime and ownership

Vite builds static HTML, CSS and strict TypeScript modules. Phaser owns one HTML5 canvas for the planet and animation. DOM targets share the same anchors. Browser Web Audio produces short tones. Start with Phaser's Canvas renderer and measure it on target phones. Native HTML controls and guide panels sit alongside the canvas for focus, readable text and responsive layout. No backend, tracking, remote assets, paid libraries or AI services. Select and pin compatible maintained versions at setup, record licenses and commit a lockfile.

| Proposed path | Responsibility |
|---|---|
| src/main.ts | Compose dependencies, hydrate once and mount |
| src/domain/ | State types, legal actions, turn resolution, habitat rules, outcomes, inheritance, seeded forecast |
| src/content/ | Species definitions, clue text, palette metadata and stable IDs |
| src/application/ | Session controller, preview, commit, reset and subscriptions |
| src/scenes/ | Boot and Planet scenes, actor pools, effects and sound |
| src/ui/ | Semantic controls, guide, outcome, settings and responsive styles |
| src/platform/ | LocalStorage adapter, validation, migration and visibility handling |
| public/assets/ | Original local textures and sound with provenance records |
| tests/ | Domain fixtures, storage integration and browser flows |

Keep a single scene alive across turns. Guide and outcome are UI states. Avoid an entity component framework, physics engine, global event bus and third-party store.

## State model

The session controller alone owns the current immutable snapshot. Views subscribe to committed snapshots and transient selection changes. Separate these lifetimes.

- **Profile** holds schema version, rules version, next world number, guide entries with first discovery world, mute and motion preferences, completed planet archive and current session.
- **Session** has a phase (planting, growing or complete), world number, seed, forecast, chosen opening trait, nectar branch, committed season count, lit terrace, three terrace records, optional weave source and discoveries this run. The completed session remains available until the next world begins. Lock the successor forecast at completion before trait selection and save the next planting state immediately on selection so reloading cannot reroll weather.
- **Terrace** holds drops, established ordinary IDs, current candidate and streak, mutation earned flag and pending silver bud. Determine prior active Cupmoss from the previous snapshot. Derive current hosts, visitor presence, objectives and trait offers from state. A portrait recipe stores final visible forms, drops, beam, visitor IDs, palette seed and gust marks, never image data.
- **Transient** includes selected action, focus, previews, animation progress and audio nodes. Never serialize these or Phaser objects.

## Turn pipeline

1. Both DOM and canvas input produce the same typed intent. Reject illegal phases, stale season IDs, invalid transfers and duplicate commits. Opening actions are separate from season actions.
2. A pure resolver receives snapshot and action and returns a new snapshot plus ordered presentation events. Use the order in [GAME_DESIGN.md](GAME_DESIGN.md) and predicates in [SPECIES.md](SPECIES.md). Loop across all terraces per stage. Never mutate a neighbor while evaluating plants.
3. Preview calls the same resolver without persistence, sound, guide writes or advancement of random state. Mask names of undiscovered forms. Commit once, merge discoveries, persist the resulting profile, notify views and play the events. Storage failure leaves the live state playable.
4. Scene objects reconcile to the latest snapshot even if tweens are skipped, the tab hides or a resize occurs. Clear stale selections after commit. The render loop never advances ecological time.

Generate a world seed once on world creation. Use a documented fixed seed modulo six mapping to AB, AC, BA, BC, CA, CB for later gusts and an independent cosmetic stream. Persist the forecast itself. No randomness in turn resolution. Fixed seeds and action lists must reproduce the same domain snapshots across devices under the same rules version.

## Persistence and resilience

Use one namespaced LocalStorage key, seediverse.profile, with a versioned JSON envelope. Save on planting, each commit, preference changes, abandonment and next-world creation. Budget 32 KiB for live state plus a target of 2 KiB per completed planet. Append one immutable record per generation in the same save as completion. Deduplicate on generation. Store name, appearance recipe with art version, discovered IDs, ecosystem outcome and final habitats, generation, inherited trait and a short timeline of branch, gust effects, first discoveries and finish. Render only visible archive cards. Revisit from recorded appearance without replaying old rules or running background simulations. Measure serialization at 100 and 500 planets. Never silently evict records. On quota failure retain the pending snapshot in memory and warn before leaving. No writes per frame. Validate parsed types, IDs, ranges, drop sum, forecast, phase and cross-field invariants before use. Apply sequential tested migrations to a copy. For incompatible rules preserve guide and preferences where safe and explain any required world restart before consent.

On denied storage or quota failure show a persistent session-only notice and offer retry. Preserve unreadable or newer saves untouched, offer temporary play and require confirmation before replacement. Never clear unrelated keys. Assume one active tab. On external save changes pause commits and offer reload to reduce accidental overwrites. Clearing site data loses progress. No cross-device recovery.

## Rendering and performance

Use normalized terrace anchors with shared draw and hit-test transforms. Resize to the container, respect safe areas and cap backing resolution initially at 2× CSS dimensions. Cache the static planet and sky, reuse actor sprites and limit active particles to 24. Prefer pre-drawn highlights to canvas filters. Stop ambient work while hidden. Dispose scene listeners, timers and tweens on teardown. Downshift particles and resolution before reducing input responsiveness.

Provisional budgets include initial compressed transfer under 3 MB, interactive within 5 seconds at 10 Mbps with 100 ms latency, 60 fps target and at least 30 fps during effects on the agreed baseline phone. Check frame times over repeated gusts, heap after ten world resets, cold loads and storage latency. Main risks are high pixel density, translucent overdraw, synchronous saves and retained listeners. Profile before introducing workers or additional rendering layers.

## Verification

Plan free tooling for strict type checks, unit tests, production builds and browser smoke tests. Test invariant preservation across generated legal sequences, deterministic replay, every species fixture, preview equivalence, final-turn order, failed writes, reload at each phase and migration failures. Check actual touch and audio behavior on iOS Safari and Android Chrome plus desktop Chrome, Firefox and Safari. Browser and hardware targets are assumptions pending approval. See [ROADMAP.md](ROADMAP.md) for release gates.

## Planet interaction

Pointer capture maps a drop, sun or root gesture to logical anchors. Cancellation or release outside a target clears the preview. Species taps inspect hosts. Tap pairs and keyboard controls emit identical intents. Only explicit Grow commits. Phaser animates circulating water, wind, swaying foliage, roaming visitors and clouds in real time independently of the turn. Reduce ambient motion on request. Archive scenes read frozen records only.

## Phase 2 runtime notes

The Phaser scene paints cached procedural sky, globe and terrace canvases plus animated detail on the post-render event. Art uses a separate deterministic noise field. The scene receives committed and preview snapshots, never writes simulation data and reuses one scene across worlds. A 500-unit square maps visual locations to HTML hit targets. Pointer events support capture, paired taps and cancellation. Dialogs and browser controls handle keyboard focus. Audio uses one lazily created context. Reduced motion fixes ambient time and skips bursts.

Session state lives in main.ts. A preview runs the pure advance function once. Grow promotes that exact result. Restart discards the pending selection and inherited opening, retains session discoveries and uses the same forecast. Generation one uses AB. The next forecast is indexed by the completed generation number for reproducible tests. This cycles six forecasts. No session state survives reload. Tended habitat IDs are included in world state and must be considered by future save validation.
