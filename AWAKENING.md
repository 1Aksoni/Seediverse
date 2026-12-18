# Seediverse — The Last Seed

## Chapter I · The Awakening

The player is the guardian who hears the last seed breathe. Lumi remembers the valley in fragments. Each rescue brings back something personal. This branch explores that premise independently of the ten-season strategy prototype on main at 0a78ec5. The earlier architecture, game design and roadmap documents describe that prototype.

## Play

Use Node 24. Run npm ci once for a new checkout, then npm run dev -- --host 127.0.0.1 and visit the URL Vite prints. Follow Lumi's dialogue. Click, tap or use Tab and Enter. Open the book to revisit unlocked clearings and lantern memories. Settings offer reduced motion and restart. The speaker toggles sound. A refresh starts a new session.

One valley has three connected scenes. Exploration uses visits between scenes and direct interaction with objects. It has no free walking, timer, ads, accounts or saved progress.

| Mission | Interaction | Achievement and consequence |
|---|---|---|
| Starfall Glade | Recover three drops and give them to the seed | First Breath opens the starflower, gives Lumi a rain mantle and unlocks Rain |
| The Singing Pools | Listen to the glasswing, repeat its five notes with rain and touch its wings | You Are Not Alone frees a companion who brings Sunlight |
| Heartwood | Alternate powers according to root marks and awaken the heart | The Miracle brings the canopy back into bloom and gives Lumi a crown and a memory |

A missed melody can be retried without penalty. Symbols and words convey notes when sound is off. After two misses the full sequence stays visible. Root progress is independent and the wrong power leaves it intact. A lantern in each scene adds optional context. Finding all three reveals an extra voice in the closing memory. The Forgotten Desert appears only as a story hook.

## Implementation

The branch entry point is src/awakening/main.ts. It coordinates story choices, audio, controls and the journal. story.ts implements pure chapter transitions. scene.ts animates Lumi, the glasswing and restoration through Phaser Canvas. valley.ts builds original procedural scenery cached in two states per clearing. The interface uses style.css and the project's existing local fonts and icon utilities. No new dependencies or reference artwork were imported.

Use npm test, npm run typecheck, npm run lint and npm run build. With the development server running on 127.0.0.1 port 5173, npm run browser launches installed Chrome. It exercises both endings and captures screenshots in screenshots/awakening. The original ecosystem tests remain active. Its browser script belongs to the earlier entry point on main.

## Playtest questions

The intended first visit is 3–5 minutes. Experienced players can finish more quickly. Measure real sessions without showing the solutions. Ask five first-time players to tell you who Lumi is, what the rescue changed and what they think the last memory means. Record unprompted exploration, time to first interaction, melody retries with sound off, interest in replaying for lanterns and desire to visit the desert. Check portrait and landscape on real phones, particularly reach and legibility of the three roots. Test slower devices for scene-generation pauses. Decide whether the next iteration needs deeper puzzles or more time with Lumi before considering another chapter.
