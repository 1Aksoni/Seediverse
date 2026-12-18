import Phaser from "phaser";
import {
	oval,
	light,
	line,
	shape,
	gradient,
	star,
	random,
} from "../view/art.ts";
import {
	dew,
	echoes,
	roots,
	wells,
	sequence,
	finished,
	type Journey,
	type Point,
} from "./story.ts";
import { valley } from "./valley.ts";
type C = CanvasRenderingContext2D;
export interface View {
	story: Journey;
	title: boolean;
	reduced: boolean;
	mood: "happy" | "sad" | "quiet";
	effect: Point;
	cast: number;
	restored: number;
	note: number;
}
export function frame(w: number, h: number) {
	const scale = Math.min(w / 535, h / 765);
	return { scale, y: (y: number) => h * 0.5 + (y - 425) * scale };
}
function lumi(c: C, x: number, y: number, k: number, t: number, v: View): void {
	c.save();
	c.translate(x, y + Math.sin(t * 2) * 6);
	c.scale(k, k);
	const happy = v.mood === "happy",
		sad = v.mood === "sad";
	light(c, 0, 0, 116, "#76ffdfa1");
	for (const d of [-1, 1]) {
		c.save();
		c.scale(d, 1);
		c.rotate(0.12 * Math.sin(t * 3));
		shape(
			c,
			"M4 -27Q8 -67 47 -74 Q48 -27 4 -20",
			gradient(c, -71, 47, "#b6ffb8", "#36d8b3", "#118bad"),
		);
		line(c, "M7 -26L38 -64M22 -45L22 -57", "#fffcc6", 2);
		oval(c, 14, 34, 8, 12, "#a7e7e9", -0.38);
		c.restore();
	}
	oval(c, 0, 19, 24, 25, gradient(c, 0, 44, "#99dee2", "#fffbce"));
	oval(c, 0, -6, 43, 38, gradient(c, -44, 78, "#fffce1", "#f4fff7", "#9de4ee"));
	for (const s of [-1, 1]) {
		oval(c, 26 * s, 5, 8, 4, "#ffaaa9ad");
		const a = s * 15;
		if (happy || t % 5 > 4.8) line(c, `M${a - 6} -4q6 -11 12 0`, "#253458", 3);
		else {
			oval(c, a, -6, 5, 8, "#152948");
			oval(c, a - 1, -9, 2, 2, "white");
		}
		if (sad) oval(c, a, 6, 2, 4, "#4fbce0");
		oval(c, s * 27, 23, 7, 13, "#e5ffff", s * (happy ? 1.7 : 0.45));
	}
	line(c, sad ? "M-4 11q4 -6 8 0" : "M-5 6q5 6 10 0", "#334665", 2.4);
	star(c, 0, -24, 9, "#ffaa41");
	if (v.story.cleared > 0 || v.title) {
		shape(c, "M-21 29L0 48L21 29L0 34Z", "#078a91");
		star(c, 0, 37, 8, "#fff4ad");
	}
	if (v.story.cleared >= 2 || v.title) {
		light(c, 0, -56, 28, "#ffcc74d4");
		star(c, 0, -57, 17, "#fff5a8");
	}
	if (v.story.cleared === 3) {
		shape(c, "M-25 -45L-31 -71L-11 -57L0 -83L11 -57L31 -71L25 -45Z", "#ffd67d");
		star(c, 0, -64, 10, "white");
	}
	c.restore();
}
function moth(c: C, x: number, y: number, t: number, k: number): void {
	c.save();
	c.translate(x, y);
	c.scale(k, k);
	light(c, 0, 0, 80, "#ffe77ba8");
	for (const s of [-1, 1]) {
		c.save();
		c.scale(s * (0.82 + 0.15 * Math.sin(t * 8)), 1);
		shape(
			c,
			"M0 2Q1 -32 43 -35Q50 -4 13 4Q41 3 25 26Q5 29 0 2",
			gradient(c, -35, 60, "#fffdbb", "#ff9f72", "#ec4f9d"),
		);
		line(c, "M3 0L37 -27M4 3L22 20", "#fff6db", 2);
		oval(c, 25, -16, 6, 6, "#fff7de");
		c.restore();
	}
	oval(c, 0, 2, 5, 16, "#673565");
	star(c, 0, -9, 9, "#fff");
	c.restore();
}
function flower(c: C, y: number, t: number): void {
	c.save();
	c.translate(0, y);
	c.rotate(0.045 * Math.sin(t * 1.6));
	line(c, "M0 63Q-15 114 0 167", "#79e8a0", 9);
	for (const s of [-1, 1]) {
		oval(c, 35 * s, 125, 19, 58, "#28ba8d", s * 0.98);
		line(c, `M0 146L${s * 78} 95`, "#abf8ad", 2);
	}
	light(c, 0, 0, 148, "#ffae4896");
	for (let i = 0; i < 10; i++) {
		c.rotate(0.6283);
		shape(
			c,
			"M0 0Q-41 -55 0 -92Q41 -55 0 0",
			gradient(c, -92, 92, "#fffbc1", "#ffaf87", "#a23a75"),
		);
		line(c, "M0 -10V-70", "#fff8c79e", 2);
	}
	oval(c, 0, 0, 29, 29, "#ffd557");
	star(c, 0, 0, 41, "#fffcd7");
	c.restore();
}
function renderWorld(c: C, v: View, t: number, age: number): void {
	const s = v.story,
		done = s.cleared > s.place;
	if (v.title) {
		lumi(c, 0, 491, 1.56, t, v);
		moth(c, 120 + 17 * Math.sin(t), 428 + 13 * Math.cos(2 * t), t, 0.8);
		return;
	}
	if (s.place === 0) {
		if (done) flower(c, 420, t);
		else {
			light(c, 0, 546, 108, "#ffd36088");
			shape(
				c,
				"M0 487C-97 594 90 598 0 487",
				gradient(c, 487, 90, "#fff9b5", "#ffb750", "#ad4f35"),
			);
			line(c, "M0 565Q-8 533 0 490M0 558L21 527M-2 545L-21 525", "#fffec8", 3);
			dew.forEach(([x, y], i) => {
				if (s.drops.some((n) => n === i)) return;
				light(c, x, y, 61, "#6fffffc4");
				c.save();
				c.translate(x, y + 5 * Math.sin(t * 2 + i));
				shape(
					c,
					"M0 -32C-66 38 65 38 0 -32",
					gradient(c, -32, 56, "#fff", "#9ffffa", "#259cc3"),
				);
				line(c, "M-11 -2Q-19 13 -6 15", "white", 3);
				c.restore();
			});
		}
	} else if (s.place === 1) {
		wells.forEach(([x, y], i) => {
			const lit = v.note === i;
			oval(c, x, y, 84, 31, "#172741");
			oval(c, x, y - 6, 82, 27, "#567478");
			oval(c, x, y - 6, 70, 22, lit ? "#fff8c4" : "#3fcad8");
			light(c, x, y - 13, 80, lit ? "#ffd756ed" : "#35fff67a");
			for (let j = 0; j < 3; j++) {
				c.beginPath();
				c.ellipse(
					x,
					y - 6,
					25 + ((t * 16 + j * 15) % 44),
					7 + ((t * 6 + j * 5) % 14),
					0,
					0,
					6.29,
				);
				c.strokeStyle = "#c0ffff";
				c.lineWidth = 1;
				c.stroke();
			}
		});
		if (!done) {
			moth(c, 0, 373, t, 1.14);
			if (s.notes < sequence.length) {
				for (const d of [-1, 1]) {
					c.save();
					c.scale(d, 1);
					for (let j = 0; j < 4; j++) {
						const path = `M${j * 14} 464Q${144 - j * 31} 367 ${j * 7} 282`;
						line(c, path, "#221830", 9);
						line(c, path, "#b26eb7", 2);
					}
					c.restore();
				}
			}
		}
	} else {
		for (let i = 0; i < roots.length; i++) {
			const [x, y] = roots[i]!;
			const count = s.growth[i]!;
			const path = `M${x} ${y}Q${x * 0.14} 535 0 350`;
			line(c, path, count ? "#f8c56c" : "#171733", 10);
			line(c, path, count ? "#fffbc1" : "#b556a8", 2);
			light(c, x, y, 70, count ? "#fbc87999" : "#a5349499");
			shape(
				c,
				`M${x} ${y - 48}l37 49 -37 43 -37 -43Z`,
				count ? "#895469" : "#352147",
			);
		}
		if (done)
			for (const [x, y] of roots) {
				for (let j = 0; j < 7; j++)
					oval(
						c,
						x + Math.cos(j * 0.898) * 16,
						y + Math.sin(j * 0.898) * 16,
						23,
						10,
						"#ffcb97",
						j * 0.898,
					);
				oval(c, x, y, 12, 12, "#e87765");
				star(c, x, y, 16, "#fff8ab");
			}
		light(c, 0, 345, 129, finished(s) ? "#ffd75cd4" : "#cd42968f");
		star(c, 0, 345, finished(s) ? 90 : 46, finished(s) ? "#fff7b7" : "#ed77bb");
	}
	if (!s.echoes.includes(s.place)) {
		const [x, y] = echoes[s.place]!;
		c.save();
		c.translate(x, y + Math.sin(t * 2) * 4);
		light(c, 0, 0, 46, "#ffbb58ab");
		line(c, "M0 -21L13 -10V10L0 21L-13 10V-10Z", "#ffe5ad", 2);
		oval(c, 0, 0, 8, 11, "#ffa649");
		star(c, 0, 0, 15, "#fffed2");
		c.restore();
	}
	const [lx, ly]: Point =
		s.place === 0
			? done
				? [-156, 351]
				: [0, 338]
			: s.place === 1
				? [-175, 369]
				: [-146, 305];
	lumi(c, lx, ly, s.place === 0 ? 1 : 0.8, t, v);
	if (s.cleared >= 2)
		moth(
			c,
			lx + 79 + Math.cos(t) * 18,
			ly - 27 + Math.sin(t * 3) * 15,
			t,
			0.66,
		);
	if (age < 0.8) {
		const [x, y] = v.effect;
		for (let i = 0; i < 25; i++) {
			const a = (6.28 * i) / 25;
			if (s.power === "rain" && s.place > 0) {
				const u = x + Math.cos(a) * 56,
					b = y - 220 + ((age * 370 + i * 27) % 240);
				line(c, `M${u} ${b}l-4 16`, "#a6ffff", 2);
			} else
				star(
					c,
					x + Math.cos(a) * age * 138,
					y + Math.sin(a) * age * 138,
					9 * (1 - age),
					"#fffcc7",
				);
		}
	}
}
export function mount(v: View): void {
	const host = document.querySelector<HTMLElement>("#space")!;
	const rand = random(82);
	const motes = Array.from(
		{ length: 135 },
		() => [rand() * 1850 - 925, rand() * 700, rand() * 6] as const,
	);
	class Valley extends Phaser.Scene {
		create(): void {
			const game = this.game;
			let last = -1;
			let before: HTMLCanvasElement, after: HTMLCanvasElement;
			const fit = () => {
				const ratio = Math.min(1.55, devicePixelRatio);
				game.scale.resize(
					Math.round(host.clientWidth * ratio),
					Math.round(host.clientHeight * ratio),
				);
			};
			const observer = new ResizeObserver(fit);
			observer.observe(host);
			fit();
			const draw = () => {
				const c = game.canvas.getContext("2d")!,
					w = host.clientWidth,
					h = host.clientHeight;
				if (!w || !h) return;
				const t = v.reduced ? 0 : this.time.now / 1000;
				const now = performance.now(),
					p = v.story.place;
				if (p !== last) {
					before = valley(p, false);
					after = valley(p, true);
					last = p;
				}
				const restored = v.story.cleared > p || v.title;
				const fade = restored
					? v.reduced
						? 1
						: Math.min(1, (now - v.restored) / 1650)
					: 0;
				c.save();
				c.setTransform(
					game.canvas.width / w,
					0,
					0,
					game.canvas.height / h,
					0,
					0,
				);
				const { scale } = frame(w, h);
				const dw = Math.max(2200 * scale, w);
				const drawLayer = (layer: HTMLCanvasElement) => {
					const seam = frame(w, h).y(p === 1 ? 505 : 575);
					c.drawImage(layer, 0, 0, 2200, 575, (w - dw) / 2, 0, dw, seam + 1);
					c.drawImage(
						layer,
						0,
						575,
						2200,
						275,
						(w - dw) / 2,
						seam,
						dw,
						h - seam,
					);
				};
				if (fade < 1) drawLayer(before);
				if (fade > 0) {
					c.globalAlpha = fade;
					drawLayer(after);
					c.globalAlpha = 1;
				}
				c.translate(w / 2, h / 2);
				c.scale(scale, scale);
				c.translate(0, -425);
				for (const [x, y, a] of motes) {
					const u = x + Math.cos(t + a) * 15,
						b = ((y + 700 - ((t * 8) % 700)) % 700) + 58;
					const r = 2 + Math.sin(a + t * 2);
					light(c, u, b, 12, "#ffe9805e");
					oval(c, u, b, r, r, "#fff4b7");
				}
				renderWorld(c, v, t, v.reduced ? 10 : (now - v.cast) / 1000);
				if (fade > 0 && fade < 1) {
					light(c, 0, 428, 880 * fade, "#fff3c6a6");
					for (let i = 0; i < 66; i++)
						star(
							c,
							Math.cos(i * 2.4) * fade * 775,
							414 + Math.sin(i * 2.4) * fade * 475,
							(1 - fade) * 14,
							"#ffec93",
						);
				}
				c.restore();
			};
			game.events.on(Phaser.Core.Events.POST_RENDER, draw);
			this.events.once("shutdown", () => {
				observer.disconnect();
				game.events.off(Phaser.Core.Events.POST_RENDER, draw);
			});
		}
	}
	new Phaser.Game({
		type: Phaser.CANVAS,
		parent: host,
		scene: Valley,
		audio: { noAudio: true },
		input: { mouse: false, keyboard: false, touch: false },
		banner: false,
	});
}
