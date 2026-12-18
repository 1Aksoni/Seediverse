# Seediverse — The Last Seed

This branch opens **Chapter I · The Awakening**. [Read the chapter guide](AWAKENING.md) for controls, tests, implementation and playtest notes. [View the opening scene](screenshots/awakening/title.png).

Run npm ci on a fresh checkout, then npm run dev -- --host 127.0.0.1. Progress is session-only.

---

## Original prototype on main · One Seed, Infinite Worlds

The following instructions describe the preserved Phase 2 game at commit 0a78ec5.


Phase 2 browser prototype. Use Node 24 and npm. From this directory run

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the URL printed by Vite, normally http://127.0.0.1:5173/. For an existing installation skip npm ci. Progress is held in this tab and resets on reload.

## First world

Press Play, touch the golden seed and drag water from A to B. Grow commits the preview. Choose Wait and Grow to establish the first flowers. Try weaving on A before the first gust. Use the book to learn habitats and the eye to inspect a terrace. Tap the wind forecast for timing. The settings menu includes instructions and restart. There is no clock penalty.

Drag between reservoirs, drag the sun to move light, or drag from the central seed to protect a living colony. Alternatively choose a tool and tap the corresponding habitat buttons. Use Tab and Enter for buttons and Escape to dismiss a dialog or clear a preview. The journal spans generations until reload. At season ten pick a new seed. A thriving world offers two extra opening choices.

## Project map

| Path | Role |
|---|---|
| index.html, src/style.css | Responsive shell and interface |
| src/main.ts | Session, menus, choices, audio and turn commits |
| src/domain/world.ts, species.ts | Pure TypeScript simulation and ecological data |
| src/feedback.ts | Guide, hints and turn summaries |
| src/view/planet.ts, art.ts | Phaser scene and original Canvas illustration |
| src/view/input.ts, icons.ts | Pointer gestures and original interface icons |
| tests/ | Domain tests, balance enumeration and Chrome flows |
| screenshots/ | Captures of real play sessions |
| public/licenses/ | Phaser, EventEmitter3 and locally bundled Cinzel and Nunito notices |

## Verification

Run npm run typecheck, npm test, npm run validate, npm run lint and npm run build. For browser coverage, start Vite on 127.0.0.1 port 5173 and run npm run browser from another terminal. It uses a local Google Chrome installation via Playwright Core and refreshes screenshots. The mobile run uses emulated touch. No browser download, backend, remote asset request or account is required at runtime.

## Playtest plan

Observe five first-time players on their own phones and computers without coaching. Measure time to first seed interaction, visible growth and completion against 15 seconds, one minute and 5–10 minutes. Ask players to predict a gust and which plant will sleep before Grow. Record whether they notice the nectar commitment, discover a recovery, understand mastery and choose another generation voluntarily. Aim for four correct gust predictions and three voluntary replays. Ask what they remember about their world. Use an actual iPhone and a mid-range Android device before judging frame rate, drag comfort or audio.
