import Phaser from "phaser";
import { sites, type Action, type Site, type World } from "../domain/world.ts";
import type { Species } from "../domain/species.ts";
import {
	sky,
	globe,
	island,
	light,
	star,
	gradient,
	shape,
	oval,
	line,
	random,
	flora,
} from "./art.ts";

export const anchors = { A: [-120, -58], B: [120, -58], C: [0, 110] } as const;
export interface Visual {
	last: { before: World; action: Action } | null;
	world: World;
	preview: World | null;
	mode: "title" | "seed" | "playing" | "end";
	reduced: boolean;
	cursor: [number, number] | null;
	pulse: number;
}
type C = CanvasRenderingContext2D;
function satellite(c: C, x: number, y: number, size: number): void {
	c.save();
	c.translate(x, y);
	c.scale(size, size);
	c.rotate(-0.38);
	light(c, 0, 0, 120, "#b08fff36");
	oval(
		c,
		0,
		0,
		52,
		52,
		gradient(c, -52, 104, "#e2aece", "#916aaa", "#534481", "#292353"),
	);
	for (const dy of [-26, -17, 5, 12]) {
		line(c, `M-43 ${dy}q44 14 86 0`, "#ffd4cb40", 4);
	}
	for (let i = 0; i < 5; i++) {
		c.beginPath();
		c.ellipse(0, 0, 83 + i * 4, 13 + i, 0, -0.94, Math.PI + 0.94);
		c.strokeStyle = i % 2 ? "#c89bce40" : "#ffdab1af";
		c.lineWidth = 2;
		c.stroke();
	}
	c.restore();
}
function seed(c: C, t: number, planted: boolean, color: string): void {
	c.save();
	c.translate(0, planted ? 0 : -4 * Math.sin(t * 2));
	if (planted) c.scale(0.55, 0.55);
	light(c, 0, 0, 91, color + "97");
	for (const r of [37, 43]) {
		c.beginPath();
		c.arc(0, 0, r, 0, Math.PI * 2);
		c.strokeStyle = "#ffe7a89a";
		c.lineWidth = 1;
		c.stroke();
	}
	for (let i = 0; i < 4; i++)
		star(
			c,
			41 * Math.cos(t * 0.4 + i * 1.57),
			41 * Math.sin(t * 0.4 + i * 1.57),
			6,
			"#fffdd5",
		);
	shape(
		c,
		"M0 -31C-67 41 66 41 0 -31",
		gradient(c, -30, 56, "#fff9c4", color, "#bc6128"),
	);
	line(c, "M0 23Q-8 2 0 -28M-2 12Q14 3 8 -17M-3 7Q-14 1 -9 -14", "#fffbc9", 2);
	light(c, -6, -8, 18, "#ffffffcb");
	c.restore();
}
function terrace(
	c: C,
	img: HTMLCanvasElement,
	s: Site,
	v: Visual,
	t: number,
	age: number,
): void {
	const [x, y] = anchors[s],
		h = v.world.land[s],
		title = v.mode === "title";
	c.save();
	c.translate(x, y);
	c.drawImage(img, -96, -50, 192, 128);
	const water = h.water;
	oval(c, 0, 0, 61, 17, "#263053");
	if (water) {
		const a = 34 + water * 6;
		oval(c, 0, 0, a, 14, gradient(c, -14, 30, "#148db7", "#12cacf", "#a3ffea"));
		for (let i = 0; i < 6; i++)
			oval(c, Math.sin(t + i * 7) * 28, i * 4 - 10, 7, 1, "#d7ffffac");
		for (let i = 0; i < water; i++) {
			const x = (i - (water - 1) / 2) * 6 + 12;
			const end = 39 + 10 * Math.sin(t * 2 + i);
			line(
				c,
				`M${x} 11 q4 4 3 ${end}`,
				gradient(c, 10, end + 4, "#8cfff2", "#36cdedab", "#36ccff00"),
				6,
			);
			const p = (t * 1.3 + i * 0.35) % 1;
			oval(c, x + 3, 14 + p * end, 1.1, 3, "#d1ffffb5");
		}
	}
	if (v.world.weave === s || v.preview?.weave === s) {
		c.beginPath();
		c.ellipse(0, -9, 88, 37, 0, 0, Math.PI * 2);
		c.strokeStyle = "#ffda76";
		c.lineWidth = 3;
		c.stroke();
		for (let i = -3; i <= 3; i++)
			star(c, i * 21, -41 + i * i * 1.2, 6, "#ffdfa0");
	}
	c.translate(0, -8);
	const show: Record<Site, Species> = {
		A: "sunbell",
		B: "sailleaf",
		C: "mirrorfern",
	};
	const id = title
		? show[s]
		: h.active === "threadfern" && h.silver === 2
			? "mirrorfern"
			: h.active;
	if (id) {
		const scale =
			title || v.last?.before.land[s].active === id
				? 1
				: Math.min(1, 0.4 + age * 1.5);
		c.scale(scale, scale);
		flora(c, id, t + x);
	} else if (!h.previous && h.known.length) {
		line(
			c,
			"M-17 -1Q-18 -25 0 -23C27 -22 14 3 -1 -4Q-10 -10 -2 -14",
			"#c3b6cc",
			4,
		);
	} else if (h.previous) {
		line(c, "M0 0q-6 -9 2 -21", "#a4ffa2", 3);
		oval(c, -7, -15, 10, 4, "#81cb75", 0.5);
		oval(c, 6, -20, 10, 5, h.silver === 1 ? "#ffffff" : "#cfff7f", -0.55);
	}
	c.restore();
}

export function mount(v: Visual): void {
	const bg = sky(),
		surface = globe(),
		isles = sites.map((_, i) => island(i));
	const rand = random(783);
	const stars = Array.from(
		{ length: 92 },
		() => [rand(), rand(), rand() * 5 + 2] as const,
	);
	const host = document.getElementById("space")!;
	let rect: DOMRect | undefined;
	class Cosmos extends Phaser.Scene {
		create(): void {
			const game = this.game;
			const fit = () => {
				const dpr = Math.min(devicePixelRatio, 1.6);
				game.scale.resize(
					Math.round(host.clientWidth * dpr),
					Math.round(host.clientHeight * dpr),
				);
				rect = document.getElementById("stage")?.getBoundingClientRect();
			};
			const observer = new ResizeObserver(fit);
			observer.observe(host);
			const measure = () => {
				rect = document.getElementById("stage")?.getBoundingClientRect();
			};
			window.addEventListener("reframe", measure);
			fit();
			const paint = () => {
				const c = game.canvas.getContext("2d")!;
				const w = host.clientWidth,
					h = host.clientHeight;
				if (!rect || !w || !h) return;
				const t = v.reduced ? 0 : this.time.now / 1000;
				const age = v.reduced
					? 5
					: Math.max(0, (performance.now() - v.pulse) / 1000);
				c.save();
				c.setTransform(
					game.canvas.width / w,
					0,
					0,
					game.canvas.height / h,
					0,
					0,
				);
				const size = Math.max(w, h * 1.6);
				c.drawImage(bg, (w - size) / 2, (h - size / 1.6) / 2, size, size / 1.6);
				for (const [x, y, r] of stars) {
					c.globalAlpha = 0.5 + 0.45 * Math.sin(t * 1.3 + x * 300);
					star(c, x * w, y * h, r, "#fff4cb");
				}
				c.globalAlpha = 1;
				satellite(
					c,
					w * 0.145,
					h * (w < 650 ? 0.205 : 0.31) + Math.sin(t * 0.32) * 4,
					Math.min(w, h) / 820,
				);
				const moon = Math.min(w, h) * 0.031;
				light(c, w * 0.865, h * 0.69, moon * 2.4, "#4dfaff37");
				oval(
					c,
					w * 0.865,
					h * 0.69,
					moon,
					moon,
					gradient(
						c,
						h * 0.69 - moon,
						moon * 2,
						"#acebe6",
						"#367399",
						"#1b204c",
					),
				);
				const scale = Math.min(rect.width, rect.height) / 500;
				c.translate(rect.x + rect.width / 2, rect.y + rect.height / 2);
				c.scale(scale, scale);
				c.translate(0, Math.sin(t * 0.95) * 3);
				light(c, 0, 0, 320, "#47edffbd");
				for (let i = 0; i < 2; i++) {
					c.beginPath();
					c.ellipse(0, 0, 283 + i * 12, 139 + i * 8, -0.4, 0, Math.PI * 2);
					c.strokeStyle = i ? "#bba0fa40" : "#fce7b25c";
					c.lineWidth = 1;
					c.stroke();
				}
				c.drawImage(surface, -194, -194, 388, 388);
				const [sx, sy] = anchors[v.preview?.sun ?? v.world.sun];
				const sunX = sx * 1.49 - 22,
					sunY = sy - 97;
				const dx = sx === 0 ? -184 : sunX,
					dy = sx === 0 ? 98 : sunY;
				light(c, dx, dy, 130, "#ffc453a8");
				shape(
					c,
					`M${dx} ${dy} L${sx - 69} ${sy} L${sx + 69} ${sy}Z`,
					"#ffdb8438",
				);
				oval(c, dx, dy, 20, 20, "#fff4ba");
				light(c, dx, dy, 47, "#ffdf60");
				for (let i = 0; i < 12; i++) {
					const a = t * 0.15 + (i * Math.PI) / 6;
					oval(
						c,
						dx + Math.cos(a) * 29,
						dy + Math.sin(a) * 29,
						5,
						1.2,
						"#fff4ae",
						a,
					);
				}
				for (let i = 0; i < 7; i++) {
					const x = ((t * 6 + i * 74) % 510) - 255,
						y = Math.sin(i * 45) * 156;
					for (let j = 0; j < 4; j++)
						oval(c, x + j * 15, y - (j % 2) * 6, 22, 8 + j, "#def6ff24");
				}
				c.save();
				c.shadowColor = "#ffad31";
				c.shadowBlur = 7;
				for (const s of sites) {
					const [x, y] = anchors[s];
					for (let k = -1; k <= 1; k++) {
						line(
							c,
							`M0 0 Q${x * 0.9 + 31 * k} ${y * 0.2 + 18 * k} ${x} ${y}`,
							k ? "#ffdc81" : "#fff1ba",
							k ? 1.4 : 3,
						);
					}
					const p = (t * 0.56) % 1;
					star(c, x * p, y * p, 7, "#ffe89a");
				}
				c.restore();
				sites.forEach((s, i) => {
					terrace(c, isles[i]!, s, v, t, age);
				});
				const last = v.last;
				if (last && age < 0.7) {
					if (last.action.kind === "move") {
						const [ax, ay] = anchors[last.action.from],
							[bx, by] = anchors[last.action.to];
						for (let j = 0; j < 7; j++) {
							const p = Math.max(0, Math.min(1, age * 2.1 - j * 0.06));
							const x = ax + (bx - ax) * p,
								y = ay + (by - ay) * p - 56 * Math.sin(Math.PI * p);
							light(c, x, y, 18, "#52fffca6");
							oval(c, x, y, 7 - j, 8 - j, "#aeffff");
						}
					}
					if (v.world.turn === 4 || v.world.turn === 8) {
						for (let i = 0; i < 11; i++) {
							const x = age * 820 - 315 - (i % 4) * 35,
								y = i * 24 - 130;
							line(c, `M${x} ${y}q29 -8 73 0`, "#ddffffa8", 2);
						}
					}
				}
				seed(
					c,
					t,
					v.mode === "playing" || v.mode === "end",
					v.world.nectar === "blue" ? "#59dfff" : "#ffd052",
				);
				const guests: readonly Species[] =
					v.mode === "title" ? ["wickwing", "spoolbug"] : v.world.present;
				guests.forEach((id, i) => {
					c.save();
					c.translate(
						89 * Math.sin(t * 0.74 + i * 3),
						-112 + Math.cos(t * 1.6 + i * 2) * 28 + i * 101,
					);
					flora(c, id, t);
					c.restore();
				});
				for (let i = 0; i < 40; i++) {
					const a = i * 43 + t * 0.08,
						r = 175 + Math.sin(i * 61) * 50;
					star(
						c,
						r * Math.cos(a),
						r * Math.sin(a),
						2 + Math.sin(t * 2 + i) * 1.8,
						"#fff9c2",
					);
				}
				if (age < 0.75) {
					for (let i = 0; i < 23; i++) {
						const a = i * 4.78;
						star(
							c,
							Math.cos(a) * age * 243,
							Math.sin(a) * age * 243,
							7 * (1 - age),
							"#fff4ad",
						);
					}
				}
				c.restore();
				if (v.cursor) {
					c.save();
					c.scale(game.canvas.width / w, game.canvas.height / h);
					const [x, y] = v.cursor;
					light(c, x, y, 32, "#78ffffbb");
					oval(c, x, y, 8, 10, "#90ffee");
					c.restore();
				}
			};
			game.events.on(Phaser.Core.Events.POST_RENDER, paint);
			this.events.once("shutdown", () => {
				observer.disconnect();
				window.removeEventListener("reframe", measure);
				game.events.off(Phaser.Core.Events.POST_RENDER, paint);
			});
		}
	}
	new Phaser.Game({
		type: Phaser.CANVAS,
		parent: host,
		scene: Cosmos,
		backgroundColor: "#090d26",
		audio: { noAudio: true },
		input: { mouse: false, touch: false, keyboard: false },
		banner: false,
		fps: { target: 60 },
	});
}
