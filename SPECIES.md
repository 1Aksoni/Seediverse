# Seediverse field guide

Eight proposed MVP discoveries. The central seed is a permanent part of the world and does not count. Letters A, B and C label terraces. A lit terrace receives direct sun. The other two are shaded. Use conditions after weather as specified in [the game design](GAME_DESIGN.md).

## Local forms

| Stable ID | Name and silhouette | Habitat | Undiscovered clue |
|---|---|---|---|
| sunbell | Sunbell, amber hanging bells | Lit, 1 drop | Leave a single drop in the sun. |
| sailleaf | Sailleaf, broad striped fans | Lit, 2–4 drops | Give sunlight to a well-watered patch. |
| threadfern | Threadfern, forked violet fronds | Shade, 1–2 drops | Look beneath the beam on damp ground. |
| cupmoss | Cupmoss, stacked turquoise bowls | Shade, 3–4 drops | Pool water in the shade. |
| mirrorfern | Mirrorfern, silver spiral tips | A Threadfern variant earned through the sequence below | Let a full cup drain slowly in shade. |

Each ordinary form has a permanent established flag per terrace for this world. An absent form needs two consecutive matching seasons there. A mismatch resets its unfinished streak. Established forms immediately wake on a match and otherwise sleep. Zero drops always means bare ground. Only one plant profile can be active per terrace. Keep all sleeping forms inspectable but render at most one dormant outline when bare.

**Mirrorfern** requires an active Cupmoss followed immediately on that terrace by exactly two drops in shade for two consecutive seasons. Any interruption cancels the pending sequence. The second matching season establishes Threadfern if needed and unlocks Mirrorfern locally. Record both guide entries. From then on the local Threadfern always displays as Mirrorfern when active, including after sleep. It counts as one fern for coverage and host checks. The mutation survives no world reset, though its guide entry persists. Show a silver bud on the first qualifying season.

## Visitors

Evaluate globally after all plants settle. Each qualifying visitor arrives immediately, leaves when its condition fails and returns on a later match. At most one representative per species. No consumption, breeding or hidden growth bonuses. Visitors indicate success and unlock discoveries.

| Stable ID | Visitor and behavior | Required active hosts | Clue |
|---|---|---|---|
| wickwing | Wickwing, a folded gold kite that dips into bells then drinks from cups | Amber nectar, Sunbell and Cupmoss | A thirsty bell needs a shaded reservoir. |
| spoolbug | Spoolbug, a blue wheel that rolls along the root between hosts | Blue nectar, Sailleaf holding exactly three drops (at four the fan folds over its landing surface) and any fern | Fill a blue fan with three drops beside a fern. |
| glimmer | Glimmer, a pale floating bead that reflects the canopy | Mirrorfern and either specialist visitor | A silver spiral reflects a visiting specialist. |

The first established Sunbell fixes amber nectar in the central seed. A first Sailleaf fixes blue instead. Only one terrace is lit so ties cannot occur. The shared rootstock keeps that chemistry even after dormancy. Both flower types can grow later. A specialist can feed only on compatible nectar. Show the upcoming commitment before the second match, tint the core afterward and explain the other visitor’s needs in the guide. No world can record both specialists. Glimmer is the mastery visitor on either branch.

This is a habitat network with one-way dependencies. The MVP tests whether players enjoy assembling relationships. Predation and feedback loops would make causes harder to read. Dawn and Dew eligibility uses active plants at the final snapshot only.

## Reachability examples

Use the first forecast, A then B, with A lit. Each numbered season is one action. These paths are covered by the Phase 1 tests.

- **Wet and dry** — 1 route A to B, 2 wait. At 1/3/2 the hosts are Sunbell, Cupmoss and Threadfern. Wickwing arrives. 3 weave A, 4 wait. The gust is blocked.
- **Amber mastery** — continue from above. On 5 route B to C, on 6 wait. B mutates and C becomes Cupmoss. Protect B on 7 and wait through 10. Wickwing and Glimmer finish together.
- **Blue mastery** — 1 route C to B, 2 wait, 3 weave A, 4 wait. Sailleaf fixes blue. On 5 route B to A, then wait on 6. B mutates beside a full Sailleaf. Protect B on 7 and wait through 10. Spoolbug and Glimmer finish together.
- **Recovery** — repeat the first two amber seasons and wait on 3 and 4. A empties. Route B to A on 5 to restore Sunbell and Wickwing.
- **Interruption** — turn the sun to B on season 6 of the blue route. The mutation fails. A fresh active Cupmoss is required.

## Phase 2 cultivation rule

A wild Mirrorfern and a cultivated Mirrorfern are one species. Both attract Glimmer. Mastery recognizes the player's stewardship of a living silver colony. Mark a site as tended only if a player transfer out of that site starts the silver bud sequence. The state after that season's gust must qualify. Interrupted buds lose the mark. Mature tended forms keep the mark while dormant but must be active at the finish. The inherited opening is applied to bare soil and cannot start this sequence. All worked mastery examples above still apply. The exact three-drop Spoolbug requirement is unchanged.
