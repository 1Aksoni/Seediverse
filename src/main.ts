import "@fontsource/cinzel/latin-600.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-800.css";
import "./style.css";
import {
	advance,
	forecastFor,
	legal,
	offers,
	outcome,
	sites,
	start,
	successor,
	type Action,
	type Opening,
	type Site,
	type World,
} from "./domain/world.ts";
import type { Species } from "./domain/species.ts";
import { changes, forecast, form, guide, hint, nameOf } from "./feedback.ts";
import { icon } from "./view/icons.ts";
import { gestures } from "./view/input.ts";
import { anchors, mount, type Visual } from "./view/planet.ts";
import { flora } from "./view/art.ts";

const ui = document.querySelector<HTMLElement>("#ui")!;
const panel = document.querySelector<HTMLDialogElement>("#panel")!;
const v: Visual = {
	last: null,
	mode: "title",
	world: start("AB"),
	preview: null,
	cursor: null,
	pulse: -1000,
	reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
const journal = new Set<Species>();
let tool: Action["kind"] | "inspect" = "move";
let donor: Site | undefined;
let choice: Action | null = null;
let message = "",
	notice = "",
	muted = false,
	generation = 1;
let audio: AudioContext | undefined;
function ring(hz = 523): void {
	if (muted || !window.AudioContext) return;
	audio ??= new AudioContext();
	if (audio.state === "suspended") void audio.resume();
	const o = audio.createOscillator(),
		g = audio.createGain();
	const t = audio.currentTime;
	o.frequency.value = hz;
	g.gain.setValueAtTime(0.001, t);
	g.gain.exponentialRampToValueAtTime(0.055, t + 0.025);
	g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
	o.connect(g);
	g.connect(audio.destination);
	o.start();
	o.stop(t + 0.9);
}
const small = (id: string, label: string, symbol: Parameters<typeof icon>[0]) =>
	`<button class="round" data-id="${id}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`;
const tabs = [
	["move", "Water"],
	["sun", "Sun"],
	["weave", "Roots"],
	["wait", "Wait"],
] as const;
function targets(w: World): string {
	return (
		sites
			.map((s) => {
				const [x, y] = anchors[s],
					h = w.land[s],
					p = v.preview?.land[s],
					id = form(w, s);
				const label = `${s}, ${h.water} drops, ${s === w.sun ? "sun" : "shade"}, ${id ? nameOf(id) : "soil"}`;
				return `<button data-id="${s}" class="habitat ${s === donor ? "picked" : ""}" data-drag="${s}" data-site="${s}" style="left:${50 + x / 5}%;top:${50 + y / 5}%" aria-label="${label}">
    <span>${s} ${w.sun === s ? icon("sun") : ""} ${icon("move")}${h.water}${p && p.water !== h.water ? " → " + p.water : ""}${w.weave === s ? icon("weave") : ""}</span></button>`;
			})
			.join("") +
		`<button class="core" data-id="weave" data-drag="weave" aria-label="Drag roots to a habitat"></button>
 <button class="orb" data-id="sun" data-drag="sun" style="left:${w.sun === "C" ? 13.2 : w.sun === "A" ? 9.84 : 81.36}%;top:${w.sun === "C" ? 69.6 : 19}%" aria-label="Drag sunlight"></button>`
	);
}
function render(): void {
	const w = v.world,
		title = v.mode === "title",
		playing = v.mode === "playing",
		seed = v.mode === "seed";
	const focus = (document.activeElement as HTMLElement)?.dataset.id;
	const headline = title
		? `<header><h1>Seediverse</h1><div class="tag">One Seed, Infinite Worlds</div></header>`
		: `<header><div class="eyebrow">Generation ${generation}${w.nectar ? " · " + w.nectar + " nectar" : ""}</div><h2>${seed ? "A new beginning" : playing ? "Season " + (w.turn + 1) + " <em>/ 10</em>" : outcome(w)}</h2>
 <button class="forecast" data-id="forecast">${icon("wind")} ${forecast(w)}</button></header>`;
	const instructions = message || hint(w);
	const controls = `<div class="tools">${tabs.map(([id, label]) => `<button data-id="${id}" data-drag="${id}" aria-pressed="${tool === id}" ${id === "weave" && w.turn >= 8 ? "disabled" : ""}>${icon(id)}${label}</button>`).join("")}
 <button class="primary" data-id="grow" ${v.preview ? "" : "disabled"}>Grow ${icon("arrow")}</button></div>`;
	const bottom = title
		? `<button class="primary play" data-id="play">${icon("play")} Play</button>`
		: seed
			? `<div class="hint">Touch the golden seed to awaken your planet.</div>`
			: playing
				? `<div class="hint" aria-live="polite">${notice ? `<strong>${notice}</strong> ` : ""}${instructions} ${choice ? '<button class="link" data-id="cancel">Undo</button>' : ""}</div>${controls}`
				: `<div class="hint">${notice} ${w.seen.length} species · ${w.present.length} visitors<br>${outcome(w) === "mastery" ? "Your cultivated Mirrorfern shines beside two visitors." : outcome(w) === "thriving" ? "Life has taken root. Pass a trait to your next seed." : "Your seed survives. Your discoveries travel with you."}</div><button data-id="next" class="primary">Next generation ${icon("arrow")}</button> <button data-id="restart" class="link">Restart</button>`;
	ui.className = v.mode;
	ui.innerHTML = `<nav>${!title ? small("guide", "Field guide", "guide") + small("inspect", "Inspect habitat", "wait") : ""}<div></div>${small("mute", muted ? "Unmute" : "Mute", muted ? "mute" : "sound")}${small("settings", "Settings", "settings")}</nav>${headline}
 <section><div id="stage">${playing ? targets(w) : seed ? '<button class="plant" data-id="plant" aria-label="Plant seed"></button>' : ""}</div></section>
 <footer>${bottom}</footer>`;
	if (focus)
		ui.querySelector<HTMLElement>(`[data-id="${focus}"]`)?.focus({
			preventScroll: true,
		});
	window.dispatchEvent(new Event("reframe"));
}
function reset(): void {
	donor = undefined;
	choice = null;
	v.preview = null;
	message = "";
	notice = "";
	tool = "move";
}
function preview(action: Action): void {
	const w = v.world;
	choice = null;
	v.preview = null;
	notice = "";
	if (!legal(w, action)) {
		message =
			action.kind === "weave"
				? "Choose an active, unprotected plant before a gust."
				: action.kind === "sun"
					? "Choose a shaded habitat."
					: "Move water from a different pool with space at the destination.";
	} else {
		choice = action;
		v.preview = advance(w, action);
		const label =
			action.kind === "move"
				? `Water ${action.from} → ${action.to}`
				: action.kind === "weave"
					? "Protect " + action.at
					: action.kind === "sun"
						? "Light " + action.to
						: "Wait";
		message = label + " · " + changes(w, v.preview, action);
		ring(440);
	}
	render();
}
function modal(title: string, body: string): void {
	panel.innerHTML =
		small("close", "Close", "close") + `<h2>${title}</h2>` + body;
	if (!panel.open) panel.showModal();
}
function inspect(s: Site): void {
	const w = v.world,
		h = w.land[s],
		id = form(w, s);
	modal(
		"Habitat " + s,
		`<p>${h.water} of 4 drops · ${w.sun === s ? "Sunlight" : "Shade"}${w.weave === s ? " · Protected" : ""}</p><h3>${id ? nameOf(id) : h.previous ? "Growing " + nameOf(h.previous) : "Bare soil"}</h3>
 <p>${h.previous ? guide[h.previous][1] : "Bring water to restore life."}</p>
 <p>Sleeping · ${
		h.known
			.filter((k) => k !== h.active)
			.map(nameOf)
			.join(", ") || "None"
 }</p><p>${h.silver === 1 ? "A silver bud! Keep two drops in shade." : ""}</p>
 <button class="primary" data-id="guide">Field guide</button>`,
	);
}
function fieldGuide(): void {
	const ids = Object.keys(guide) as Species[];
	modal(
		"Field guide",
		`<p>${journal.size} of 8 discovered this session. First bloom sets the nectar for this world.</p>` +
			ids
				.map(
					(id) =>
						`<article><canvas width="110" height="112"></canvas><div><b>${journal.has(id) ? nameOf(id) : "Undiscovered"}${v.world.present.some((s) => s === id) ? " · visiting" : ""}</b><br>${guide[id][1]}</div></article>`,
				)
				.join(""),
	);
	panel.querySelectorAll("canvas").forEach((el, i) => {
		const id = ids[i]!,
			c = el.getContext("2d")!;
		if (!journal.has(id)) el.style.filter = "brightness(.4) grayscale(1)";
		c.translate(55, i >= 5 ? 56 : 105);
		if (i >= 5) c.scale(2, 2);
		flora(c, id, 0);
	});
}
function begin(w: World): void {
	panel.close();
	reset();
	v.last = null;
	v.world = w;
	v.mode = "seed";
	render();
}
function inheritance(): void {
	const f = forecastFor(generation);
	const available = offers(v.world);
	const button = (id: string, text: string) =>
		`<button class="option" data-id="${id}">${text}</button>`;
	modal(
		"Choose your seed",
		`<p>Next gusts · ${forecast(start(f))}</p>` +
			button("plain", "Plain · two drops each, sun on A") +
			(available.includes("dawn")
				? `<h3>Dawn · choose the first light</h3>${sites.map((s) => button("dawn" + s, "Sun on " + s)).join("")}
 <h3>Dew · move a free drop</h3>${sites.flatMap((a) => sites.filter((b) => a !== b).map((b) => button("dew" + a + b, a + " → " + b))).join("")}`
				: "<p>A thriving finish unlocks Dawn and Dew.</p>"),
	);
}
function select(s: Site): void {
	if (tool === "inspect") {
		inspect(s);
		return;
	}
	if (tool === "sun") {
		preview({ kind: "sun", to: s });
		return;
	}
	if (tool === "weave") {
		preview({ kind: "weave", at: s });
		return;
	}
	if (tool === "wait") {
		inspect(s);
		return;
	}
	if (donor && s !== donor) {
		const from = donor;
		donor = undefined;
		preview({ kind: "move", from, to: s });
		return;
	}
	if (donor === s) {
		donor = undefined;
		inspect(s);
		render();
		return;
	}
	reset();
	if (!v.world.land[s].water)
		message = "This pool is dry. Choose another source.";
	else {
		donor = s;
		message = "Now choose a destination. Tap " + s + " again to inspect.";
	}
	render();
}
function act(id: string): void {
	const w = v.world;
	const site = sites.find((s) => s === id);
	if (site) {
		select(site);
		return;
	}
	switch (id) {
		case "play":
			ring();
			begin(start("AB"));
			return;
		case "plant":
			v.mode = "playing";
			v.pulse = performance.now();
			ring(660);
			break;
		case "mute":
			muted = !muted;
			if (muted && audio) void audio.suspend();
			else ring();
			break;
		case "settings":
			modal(
				"Settings",
				`<button class="option" data-id="motion">Reduced motion · ${v.reduced ? "On" : "Off"}</button><button class="option" data-id="help">How to play</button>${v.mode !== "title" ? '<button class="option" data-id="restart">Restart world</button>' : ""}<p>Progress lasts until you reload this page.</p>`,
			);
			return;
		case "motion":
			v.reduced = !v.reduced;
			act("settings");
			return;
		case "help":
			modal(
				"How to play",
				'<p>Move one drop, shift sunlight, protect an active plant or wait. Tap a tool and a habitat, or drag across the planet. Grow commits the preview.</p><p>Hold conditions twice to bloom. Keep two habitats active and one visitor at the end of season ten to thrive.</p><p>For mastery, personally drain active Cupmoss to two drops and keep it shaded for two seasons including that turn. Finish with that Mirrorfern, three active habitats and two visitors.</p><button class="option" data-id="guide">Field guide</button>',
			);
			return;
		case "forecast":
			modal(
				"Stellar winds",
				`<p>${forecast(w)}</p><p>After your action on seasons 4 and 8, a gust moves one drop along the arrow if space allows. Weave on a living source plant to block it. Roots expire after the gust.</p>`,
			);
			return;
		case "guide":
			fieldGuide();
			return;
		case "close":
			panel.close();
			return;
		case "restart":
			modal(
				"Restart world?",
				'<p>Replay this forecast with a plain seed. Your field guide stays intact.</p><button class="primary" data-id="confirm">Restart</button>',
			);
			return;
		case "confirm":
			begin(start(w.forecast));
			return;
		case "next":
			inheritance();
			return;
		case "cancel":
			reset();
			break;
		case "move":
		case "sun":
		case "weave":
		case "inspect":
		case "wait":
			reset();
			tool = id;
			if (id === "wait") {
				preview({ kind: "wait" });
				return;
			}
			message = {
				move: "Choose a pool, then another to receive a drop.",
				sun: "Select a shaded pool to move the sun.",
				weave:
					"Select a living plant to protect its water through the next gust.",
				inspect: "Choose a habitat to inspect its plants and water.",
			}[id];
			break;
		case "grow": {
			if (!choice || !v.preview) return;
			const p = v.preview;
			const found = p.seen.filter((s) => !journal.has(s));
			for (const s of found) journal.add(s);
			const feedback = changes(w, p, choice);
			v.last = { before: w, action: choice };
			v.world = p;
			reset();
			v.pulse = performance.now();
			ring(found.length ? 784 : 392);
			if (found.length)
				notice = "Discovered " + found.map(nameOf).join(", ") + "!";
			if (p.turn === 10) v.mode = "end";
			else if (p.turn > 1) {
				const updates = feedback
					.split(" · ")
					.filter((part) => /sleeps|wakes|leaves|Gust|Silver bud/.test(part));
				if (updates.length)
					message = updates.join(" · ") + (found.length ? "" : " · " + hint(p));
			}
			break;
		}
		default: {
			let opening: Opening = { kind: "plain" };
			const to = sites.find((s) => s === id.at(-1)),
				from = sites.find((s) => s === id.at(-2));
			if (id.startsWith("dawn") && to) opening = { kind: "sun", to };
			else if (id.startsWith("dew") && from && to)
				opening = { kind: "move", from, to };
			else if (id !== "plain") return;
			const child = successor(w, forecastFor(generation), opening);
			generation++;
			begin(child);
			return;
		}
	}
	render();
}
gestures(
	ui,
	(from, to) => {
		if (v.mode !== "playing") return;
		reset();
		if (from === "sun" || from === "weave") {
			tool = from;
			select(to);
		} else {
			const source = sites.find((s) => s === from);
			if (source) preview({ kind: "move", from: source, to });
			else select(to);
		}
	},
	(p) => {
		v.cursor = p;
	},
);
for (const root of [ui, panel])
	root.addEventListener("click", (e) => {
		const id = (e.target as Element).closest<HTMLElement>("button")?.dataset.id;
		if (id) act(id);
	});
window.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && !panel.open) act("cancel");
});
render();
mount(v);
