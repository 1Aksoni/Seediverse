import "@fontsource/cinzel/latin-600.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-800.css";
import "./style.css";
import { icon } from "../view/icons.ts";
import { frame, mount, type View } from "./scene.ts";
import {
	dew,
	echoes,
	memories,
	finished,
	goals,
	initial,
	places,
	recipes,
	rewards,
	roots,
	sequence,
	step,
	wells,
	type Move,
	type Point,
} from "./story.ts";

const ui = document.querySelector<HTMLElement>("#ui")!;
const panel = document.querySelector<HTMLDialogElement>("#panel")!;
const v: View = {
	story: initial,
	title: true,
	reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
	mood: "quiet",
	effect: [0, 0],
	cast: -5000,
	restored: -5000,
	note: -1,
};
const ids = [0, 1, 2] as const;
const symbols = ["☾", "✦", "◇"];
const names = ["Moon", "Star", "Diamond"];
const notes = [392, 523, 659];
const heartLines = [
	"That bell in the grass… I tied it there so I could find my way home.",
	"Someone carved two names here. The Hollow scratched one out.",
	"The glasswing knows this tree. Look how she circles the old nest!",
];
const lines = [
	"The Hollow took every forest. When the last star went quiet, you found a seed that was still breathing.",
	"Oh! You can hear me? I’m Lumi. I think… I used to know this place.",
	"Guardian, there’s a heartbeat under the soil. Help me wake it.",
];
const mission = [
	"Three drops survived the Hollow. Look for the blue glow. That little lantern seems familiar, too.",
	"Someone’s singing inside those thorns. Touch the glasswing to hear its song.",
	"The roots have forgotten spring. Read their marks and choose Rain or Sunlight.",
];
const restored = [
	"I remember this scent! Wait… do you hear someone calling beyond the waterfall?",
	"She’s warming my paws! She wants us to follow her to the oldest tree in the valley.",
	"I know what happened here. I’m ready to show you.",
];
const fragments = [
	"The dew is warm. I can hear children laughing.",
	"I remember a little bell tied to a branch. Who put it there?",
	"There! The seed is glowing. Touch it to give it our dew.",
];
let intro = -1,
	muted = false,
	speech = "",
	listening = false,
	heard = false,
	tries = 0,
	showTune = false;
let reward = -1,
	delay = 0,
	beat = 0;
let audio: AudioContext | undefined;
function tone(freq = 523): void {
	if (muted || !window.AudioContext) return;
	audio ??= new AudioContext();
	if (audio.state === "suspended") void audio.resume();
	const o = audio.createOscillator(),
		g = audio.createGain(),
		t = audio.currentTime;
	o.frequency.value = freq;
	g.gain.setValueAtTime(0.001, t);
	g.gain.exponentialRampToValueAtTime(0.07, t + 0.024);
	g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
	o.connect(g);
	g.connect(audio.destination);
	o.start();
	o.stop(t + 1.35);
}
const button = (id: string, content: string, cls = "") =>
	`<button data-id="${id}" class="${cls}">${content}</button>`;
const small = (id: string, label: string, sym: Parameters<typeof icon>[0]) =>
	`<button data-id="${id}" class="round" aria-label="${label}" title="${label}">${icon(sym)}</button>`;
function hit(
	id: string,
	label: string,
	[x, y]: Point,
	content = "",
	cls = "",
): string {
	const { scale, y: top } = frame(ui.clientWidth, ui.clientHeight);
	return `<button data-id="${id}" class="hit ${cls}" aria-label="${label}" style="left:calc(50% + ${x * scale}px);top:${top(y)}px">${content}</button>`;
}
function objects(): string {
	const s = v.story,
		p = s.place;
	if (s.cleared > p || intro >= 0) return "";
	if (!p)
		return (
			ids
				.map((i) =>
					s.drops.includes(i)
						? ""
						: hit("dew" + i, "Collect dew " + (i + 1), dew[i]!),
				)
				.join("") +
			hit(
				"plant",
				"Wake the starflower",
				[0, 535],
				"",
				s.drops.length === 3 ? "ready" : "",
			)
		);
	if (p === 1) {
		const open = s.notes === sequence.length;
		return (
			hit(
				open ? "release" : "listen",
				open ? "Free the glasswing" : "Listen to the glasswing",
				[0, 375],
				"",
				open ? "ready" : "",
			) +
			(open
				? ""
				: ids
						.map((i) =>
							hit(
								"pool" + i,
								names[i] + " pool",
								wells[i]!,
								symbols[i],
								v.note === i ? "sounding" : "pool",
							),
						)
						.join(""))
		);
	}
	if (finished(s))
		return hit(
			"remember",
			"Touch the heart of the tree",
			[0, 345],
			"",
			"ready",
		);
	return ids
		.map((i) => {
			const count = s.growth[i]!,
				recipe = recipes[i]!,
				spell = recipe[count];
			return hit(
				"root" + i,
				"Root " + (i + 1) + " " + (spell ?? "healed"),
				roots[i]!,
				spell ? icon(spell === "sun" ? "sun" : "move") : "✦",
				spell ? "rune" : "healed",
			);
		})
		.join("");
}
function progress(): string {
	const s = v.story;
	if (s.cleared > s.place) return "Restored";
	if (s.place === 0) return s.drops.length + " / 3 dewdrops";
	if (s.place === 1)
		return sequence
			.map((n, i) => (i < s.notes || showTune ? symbols[n] : "·"))
			.join("　");
	return s.growth.reduce((a, b) => a + b, 0) + " / 8 root marks";
}
function draw(): void {
	const s = v.story,
		p = s.place,
		done = p < s.cleared;
	const focus = (document.activeElement as HTMLElement)?.dataset.id;
	const nav = `<nav>${!v.title && intro < 0 ? small("journal", "Journey journal", "guide") : ""}<div></div>${small("mute", muted ? "Unmute" : "Mute", muted ? "mute" : "sound")}${small("settings", "Settings", "settings")}</nav>`;
	let html = "";
	if (v.title) {
		html = `<header class="brand"><div class="label">Seediverse</div><h1>The Last Seed</h1><p>Chapter I &nbsp; ✦ &nbsp; The Awakening</p></header><footer>${button("play", "Begin journey " + icon("arrow"), "primary")}</footer>`;
	} else {
		const info =
			intro >= 0 ? lines[intro] : speech || (done ? restored[p] : mission[p]);
		let controls = "";
		if (intro >= 0)
			controls = button(
				"continue",
				intro === 2 ? "Find the dew" : "Continue " + icon("arrow"),
				"primary",
			);
		else if (done)
			controls = button(
				"next",
				p === 2 ? "Read the memory" : places[p + 1] + " " + icon("arrow"),
				"primary",
			);
		else if (p === 1 && s.notes < 5)
			controls =
				button("listen", listening ? "Listen…" : "Hear song", "glass") +
				button("rain", icon("move") + " Rain", "spell active");
		else if (p === 2 && !finished(s))
			controls = ["rain", "sun"]
				.map((k) =>
					button(
						k,
						icon(k === "sun" ? "sun" : "move") +
							(k === "sun" ? " Sunlight" : " Rain"),
						"spell " + (s.power === k ? "active" : ""),
					),
				)
				.join("");
		const heading = intro >= 0 ? "The Awakening" : done ? places[p] : goals[p];
		html = `<header class="mission"><div class="label">${intro >= 0 ? "Chapter I" : `0${p + 1} · ${places[p]}`}</div><h2>${heading}</h2>${intro >= 0 ? "" : `<div class="progress">${progress()}</div>`}</header>
 ${objects()}
 ${intro < 0 && !s.echoes.includes(p) ? hit("echo", "Listen to the lantern", echoes[p]!, "", "lantern") : ""}
 ${intro < 0 && p > 0 ? button("back", "‹<span>Back</span>", "back") : ""}
 <footer><div class="dialogue" aria-live="polite"><b>${intro === 0 ? "The last seed" : "Lumi"}</b><span>${info}</span></div><div class="row">${controls}</div></footer>`;
	}
	ui.innerHTML = nav + html;
	if (focus)
		ui.querySelector<HTMLElement>(`[data-id="${focus}"]`)?.focus({
			preventScroll: true,
		});
}
function modal(title: string, body: string): void {
	panel.innerHTML =
		small("close", "Close", "close") + `<h2>${title}</h2>` + body;
	if (!panel.open) panel.showModal();
}
function showReward(i: number): void {
	const [name, unlock, text] = rewards[i]!;
	modal(
		name,
		`<div class="label">Achievement earned</div><h3>✦ ${unlock}</h3><p>${text}</p>` +
			button(
				"accept",
				i === 2 ? "Open the memory" : "Return to Lumi",
				"primary",
			),
	);
}
function memory(): void {
	modal(
		"The missing voice",
		`<p>In the amber of the tree, I see myself with a crown of leaves. I’m holding the last seed. Someone on the other side of a golden desert is calling my name.</p>
 <p>Then I hear my own voice whisper, “Let the Hollow in.”</p><p>Guardian… why would I say that?</p>${v.story.echoes.length === 3 ? "<p>All three lanterns answer in one voice. “Because I asked you to, little brother.”</p>" : ""}<div class="label">Chapter I complete</div><h3>Next · The Forgotten Desert</h3>` +
			button("close", "Explore the valley", "primary") +
			button("again", "Start over", "glass"),
	);
}
function journal(): void {
	modal(
		"Journey journal",
		`<p>Lantern memories · ${v.story.echoes.length} of 3</p>` +
			ids
				.map(
					(i) =>
						`<article><b>${places[i]}</b><p>${i < v.story.cleared ? rewards[i]![0] + " · " + rewards[i]![2] : i === v.story.cleared ? goals[i] : "Beyond the Hollow"}</p>${v.story.echoes.includes(i) ? "<p>" + memories[i] + "</p>" : ""}${i <= v.story.cleared ? button("visit" + i, "Visit", "glass") : ""}</article>`,
				)
				.join(""),
	);
}
function stopSong(): void {
	clearTimeout(beat);
	listening = false;
	v.note = -1;
}
function song(): void {
	if (listening) return;
	heard = true;
	listening = true;
	let index = 0;
	const play = () => {
		const id = sequence[index++];
		if (id === undefined) {
			stopSong();
			speech =
				"Cast Rain on the pools in the same order. You can listen again.";
			draw();
			return;
		}
		v.note = id;
		tone(notes[id]);
		speech = "♪ " + names[id] + " · " + index + " of 5";
		draw();
		beat = window.setTimeout(play, 825);
	};
	play();
}
function perform(move: Move, pos: Point = [0, 430]): void {
	const old = v.story;
	const s = step(old, move);
	v.story = s;
	speech = "";
	v.mood = "quiet";
	if (move.kind === "visit") {
		stopSong();
		panel.close();
		v.restored = -5000;
		ui.animate([{ opacity: 0.2 }, { opacity: 1 }], {
			duration: v.reduced ? 0 : 400,
		});
	} else if (move.kind === "magic") {
		speech =
			move.power === "rain"
				? "Rain is ready. Touch a pool or a thirsty root."
				: "Choose a root marked with a sun.";
		tone(move.power === "sun" ? 784 : 392);
	} else {
		if (move.kind === "pool") {
			if (!s.notes) {
				tries++;
				v.mood = "sad";
				showTune = tries >= 2;
				speech = showTune
					? "Follow the marks above, starting at the moon."
					: "The vines tightened. Let’s try again from the first note.";
			} else
				speech =
					s.notes === 5
						? "The thorns have opened! Touch her wings."
						: "That’s it! " + s.notes + " of 5 notes.";
			tone(notes[move.at]);
		} else if (s === old) {
			speech =
				move.kind === "plant"
					? "I need three drops to wake the flower."
					: "Look at the mark on the root. Try the matching power.";
			v.mood = "sad";
			tone(220);
		} else {
			v.mood = "happy";
			if (move.kind === "dew") speech = fragments[s.drops.length - 1]!;
			if (move.kind === "root")
				speech = finished(s)
					? "A heartbeat! Touch the golden light in the trunk."
					: s.growth[move.at] === recipes[move.at]?.length
						? heartLines[move.at]!
						: "The mark changed. What does the tree need now?";
			tone(440 + 65 * (s.drops.length + s.growth.reduce((a, b) => a + b, 0)));
		}
		if (s !== old) {
			v.effect = pos;
			v.cast = performance.now();
		}
		if (s.cleared > old.cleared) {
			v.restored = performance.now();
			reward = old.place;
			delay = window.setTimeout(
				() => {
					if (reward >= 0) {
						tone(880);
						showReward(reward);
					}
				},
				v.reduced ? 100 : 1850,
			);
		}
	}
	draw();
}
function handle(id: string): void {
	if (id === "close" || id === "accept") {
		panel.close();
		const last = reward;
		reward = -1;
		clearTimeout(delay);
		if (last === 2 && id === "accept") memory();
		return;
	}
	if (reward >= 0 && !panel.open) {
		clearTimeout(delay);
		showReward(reward);
		return;
	}
	switch (id) {
		case "play":
			v.title = false;
			intro = 0;
			tone();
			break;
		case "continue":
			intro = intro === 2 ? -1 : intro + 1;
			tone(587);
			break;
		case "mute":
			muted = !muted;
			if (muted && audio) void audio.suspend();
			else tone();
			break;
		case "settings":
			modal(
				"Settings",
				button(
					"motion",
					"Reduced motion · " + (v.reduced ? "On" : "Off"),
					"glass",
				) +
					button("again", "Restart chapter", "glass") +
					"<p>Relax and explore. There’s no timer. Progress lasts until you reload.</p>",
			);
			return;
		case "motion":
			v.reduced = !v.reduced;
			handle("settings");
			return;
		case "again":
			modal(
				"Begin again?",
				"<p>This clears this chapter’s progress.</p>" +
					button("restart", "Restart", "primary"),
			);
			return;
		case "restart":
			window.location.reload();
			return;
		case "echo": {
			const i = v.story.place;
			v.story = step(v.story, { kind: "echo" });
			v.mood = "quiet";
			tone(698);
			draw();
			modal(
				"Lantern memory",
				`<p>${memories[i]}</p><div class="label">${v.story.echoes.length} of 3 · found</div>` +
					button("close", "Keep the memory", "primary"),
			);
			return;
		}
		case "journal":
			journal();
			return;
		case "next":
			if (v.story.place === 2) memory();
			else perform({ kind: "visit", place: v.story.place === 0 ? 1 : 2 });
			return;
		case "back":
			perform({ kind: "visit", place: v.story.place === 2 ? 1 : 0 });
			return;
		case "plant":
			perform({ kind: "plant" }, [0, 520]);
			return;
		case "release":
			perform({ kind: "release" }, [0, 368]);
			return;
		case "remember":
			perform({ kind: "remember" }, [0, 345]);
			return;
		case "listen":
			song();
			return;
		case "rain":
		case "sun":
			if (!listening) perform({ kind: "magic", power: id });
			return;
		default:
			for (const at of ids) {
				if (id === "visit" + at) perform({ kind: "visit", place: at });
				if (id === "dew" + at) perform({ kind: "dew", at }, dew[at]);
				if (id === "pool" + at && !listening) {
					if (!heard) {
						song();
						return;
					}
					perform({ kind: "pool", at }, wells[at]);
				}
				if (id === "root" + at) perform({ kind: "root", at }, roots[at]);
			}
			return;
	}
	draw();
}
for (const el of [ui, panel])
	el.addEventListener("click", (e) => {
		const id = (e.target as Element).closest<HTMLElement>("[data-id]")?.dataset
			.id;
		if (id) handle(id);
	});
panel.addEventListener("cancel", () => {
	reward = -1;
	clearTimeout(delay);
});
window.addEventListener("resize", draw);
draw();
mount(v);
