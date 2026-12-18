# Seediverse development instructions

Applies to this repository and its descendants.

## Current authorization

Chapter 1 of The Last Seed is authorized on last-seed-awakening. Keep the original simulation and tests intact. No Chapter 2 implementation, storage, archive or commercial integrations. See AWAKENING.md.
 
Keep species data-driven and test both evolution paths. Real-time visual motion must never advance a turn. Design direct manipulation with equivalent tap and keyboard paths. Preserve every completed planet as a lightweight read-only record in the eventual MVP.

## Product rules

- Read [GAME_DESIGN.md](GAME_DESIGN.md) for player-facing rules, [SPECIES.md](SPECIES.md) for exact habitats and [ARCHITECTURE.md](ARCHITECTURE.md) for boundaries. Resolve conflicts explicitly and update affected documents together.
- Preserve the small, cozy, turn-based loop. Challenge additions that obscure consequences or increase solo maintenance. Keep future features outside MVP work.
- Use original artwork, sounds, names and writing. Record provenance and commercial rights for any third-party material, including fonts. Free access alone does not establish reuse rights.
- No paid dependencies, external AI APIs, backend, tracking or ad SDK in the MVP. Follow [MONETIZATION.md](MONETIZATION.md) for later experiments.

## Implementation standards after approval

- Use Phaser, Vite, HTML5 Canvas and TypeScript in strict mode. Enable noUncheckedIndexedAccess and exactOptionalPropertyTypes. Prefer readonly data, discriminated action unions, exhaustive handling and explicit return types at public boundaries.
- Use camelCase for values, PascalCase for types and kebab-case for modules. Keep stable content IDs independent from display names. Validate unknown input at boundaries. Avoid any, unchecked assertions, silent catches and disabling compiler checks.
- Preserve one state owner and one turn resolver. No Phaser, DOM, clock, browser storage or unseeded randomness in domain logic. Render from snapshots. Never infer game state from sprite positions.
- Centralize tuning and predicates. Document subtle invariants and reasons. Avoid speculative abstractions. Prefer small changes and reuse existing tooling. Review dependency size, license and maintenance before adding packages.
- Preserve saves with version checks and migration tests. Never silently erase progress. Keep keyboard, pointer and touch behavior equivalent. Preserve reduced motion, mute and text alternatives.

## Definition of done

For the browser project, maintain package scripts named typecheck, test, lint and build. During Phase 1 run typecheck, test and validate only. In later phases run relevant tests during work and all four scripts before a milestone handoff. Add a failing regression case for a bug when practical. For visual work inspect narrow portrait and wide landscape, keyboard navigation, touch, resize and hidden-tab resume. Record actual devices and any unavailable checks. Update docs when mechanics, budgets or scope change. Report changed files, verification, known limitations and remaining decisions. Never claim an unrun check passed.
