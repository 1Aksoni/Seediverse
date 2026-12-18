import {
	canvas,
	gradient,
	light,
	line,
	oval,
	random,
	shape,
	star,
} from "../view/art.ts";
import type { Place } from "./story.ts";
type C = CanvasRenderingContext2D;
type R = () => number;

function pine(
	c: C,
	x: number,
	y: number,
	h: number,
	paint: string,
	r: R,
): void {
	c.fillStyle = paint;
	c.fillRect(x - h * 0.012, y - h, h * 0.024, h);
	for (let i = 0; i < 10; i++) {
		const w = (i + 1) * h * 0.016 * (0.7 + r() * 0.65);
		c.beginPath();
		c.moveTo(x, y - h + i * h * 0.071);
		c.lineTo(x - w, y - h * 0.79 + i * h * 0.074);
		c.lineTo(x, y - h * 0.84 + i * h * 0.074);
		c.lineTo(x + w, y - h * 0.79 + i * h * 0.074);
		c.fill();
	}
}
function tuft(
	c: C,
	x: number,
	y: number,
	radius: number,
	colors: string[],
	r: R,
): void {
	for (let i = 0; i < 85; i++) {
		const a = r() * 6.28,
			d = Math.sqrt(r()) * radius;
		oval(
			c,
			x + Math.cos(a) * d,
			y + Math.sin(a) * d * 0.58,
			2 + r() * radius * 0.16,
			2 + r() * radius * 0.09,
			colors[Math.floor(r() * colors.length)]!,
			r() * 3,
		);
	}
}
function bough(
	c: C,
	x: number,
	y: number,
	w: number,
	a: number,
	len: number,
	n: number,
	r: R,
	bloom: boolean,
	shade = false,
): void {
	const X = x + Math.cos(a) * len,
		Y = y + Math.sin(a) * len;
	const bend = (r() - 0.5) * len * 0.53;
	const path = `M${x} ${y}Q${(x + X) / 2 + bend} ${(y + Y) / 2} ${X} ${Y}`;
	line(c, path, shade ? "#081531" : "#28203e", w);
	if (w > 6) {
		c.save();
		c.translate(w * 0.32, -w * 0.17);
		line(c, path, shade ? "#15304a" : "#67405b", w * 0.17);
		c.restore();
	}
	if (n > 0) {
		bough(
			c,
			X,
			Y,
			w * 0.66,
			a - 0.22 - r() * 0.58,
			len * (0.7 + r() * 0.2),
			n - 1,
			r,
			bloom,
			shade,
		);
		bough(
			c,
			X,
			Y,
			w * 0.59,
			a + 0.22 + r() * 0.52,
			len * (0.67 + r() * 0.25),
			n - 1,
			r,
			bloom,
			shade,
		);
	} else if (bloom) {
		tuft(
			c,
			X,
			Y,
			28 + r() * 41,
			shade
				? ["#092239", "#133753", "#104447"]
				: ["#e47994", "#ffcb9a", "#ff9ca2", "#ad4b7d"],
			r,
		);
	}
}
function meadow(c: C, y: number, r: R, alive: boolean): void {
	for (let i = 0; i < 2400; i++) {
		const x = r() * 2000 - 1000,
			b = y + r() * 120 - 80 * Math.abs(Math.sin(x * 0.0026)),
			h = r() * 52 + 5;
		const colors = alive
			? ["#158481", "#3ca68a", "#246a72", "#144868", "#69ae79"]
			: ["#242246", "#2b3260", "#3c4579", "#182749"];
		const color = colors[i % colors.length]!;
		oval(c, x, b, h * 0.1, h * 0.52, color, r() * 1.8 - 0.9);
		if (alive && i % 7 === 0) {
			const petal = ["#ffc670", "#ff94b0", "#deecff", "#88fbff"][i % 4]!;
			for (let j = 0; j < 5; j++)
				oval(
					c,
					x + 4 * Math.cos(j * 1.256),
					b - h * 0.4 + 4 * Math.sin(j * 1.256),
					3,
					2,
					petal,
					j * 1.256,
				);
			oval(c, x, b - h * 0.4, 2, 2, "#fff6ba");
		}
	}
}
function arch(
	c: C,
	x: number,
	y: number,
	s: number,
	r: R,
	alive: boolean,
): void {
	c.save();
	c.translate(x, y);
	c.scale(s, s);
	for (let i = 0; i < 8; i++) {
		c.fillStyle = i % 2 ? "#243559" : "#2b4160";
		c.fillRect(-28, -i * 37 - 37, 56, 36);
		c.fillStyle = "#5aa2a786";
		c.fillRect(-25, -i * 37 - 37, 6, 36);
	}
	for (const z of [-304, -278, -8]) {
		c.fillStyle = "#182944";
		c.fillRect(-40, z, 80, 17);
		c.fillStyle = "#5da0ad";
		c.fillRect(-40, z, 80, 3);
	}
	if (alive) tuft(c, 0, -305, 55, ["#237168", "#378971", "#89ba7e"], r);
	for (let k = 0; k < 9; k++) {
		const a = k * 8 - 30,
			l = 40 + r() * 155;
		line(c, `M${a} -302q-8 32 3 ${l}`, alive ? "#45a889" : "#172140", 2);
		for (let j = 0; j < l / 10; j++)
			oval(
				c,
				a + (j % 2 ? 3 : -4),
				-300 + j * 10,
				3,
				7,
				alive ? "#5bb689" : "#243457",
				j % 2 ? 0.6 : -0.6,
			);
	}
	c.restore();
}
export function valley(place: Place, alive: boolean): HTMLCanvasElement {
	const c = canvas(2200, 850),
		r = random(786 + place * 57);
	c.translate(1100, 0);
	c.lineCap = "round";
	const colors = alive
		? ["#192459", "#886297", "#ffc09c", "#fff1c5"]
		: place === 1
			? ["#0c1749", "#254a77", "#4ba3a9", "#81d3bd"]
			: ["#090d32", "#302359", "#73548b", "#f2b0a0"];
	c.fillStyle = gradient(c, 0, 570, ...colors);
	c.fillRect(-1100, 0, 2200, 850);
	for (let i = 0; i < 970; i++) {
		const x = r() * 2100 - 1050,
			y = r() * 442;
		oval(c, x, y, r() * 1.7, r() * 1.6, "#fcfbffd1");
		if (i % 15 === 0) star(c, x, y, 3 + r() * 5, "#ffffffd9");
	}
	const mx = place === 1 ? -190 : 185;
	light(c, mx, 205, 270, "#ffdfa64f");
	light(c, mx, 205, 135, "#fffbd877");
	oval(c, mx, 205, 58, 58, gradient(c, 147, 116, "#fffae3", "#ffdc9e"));
	for (let i = 0; i < 70; i++) {
		const x = r() * 2000 - 1000,
			y = 155 + r() * 234;
		for (let k = 0; k < 9; k++)
			oval(c, x + 40 * k, y - r() * 17, 45 + r() * 68, r() * 11, "#ffddd512");
	}
	for (let layer = 0; layer < 4; layer++) {
		const paint = (
			alive
				? ["#b07490", "#75557d", "#373c63", "#1f3952"]
				: ["#574576", "#393768", "#272550", "#191d42"]
		)[layer]!;
		const hill = (x: number) =>
			379 +
			layer * 54 -
			88 * Math.sin(x * 0.007 + layer * 6.6) -
			52 * Math.cos(x * 0.018 + layer * 2.4);
		c.beginPath();
		c.moveTo(-1100, 700);
		for (let x = -1100; x <= 1100; x += 12) c.lineTo(x, hill(x) + r() * 23);
		c.lineTo(1100, 700);
		c.fillStyle = paint;
		c.fill();
		for (let x = -1100; x < 1100; x += 5 + r() * 16)
			pine(c, x, hill(x) + 38, r() * 84 + 18, paint, r);
		c.fillStyle = gradient(
			c,
			300 + layer * 68,
			170,
			"#aaaaff00",
			alive ? "#ffdbbe57" : "#82d2ff40",
		);
		c.fillRect(-1100, 300 + layer * 68, 2200, 204);
	}
	for (const side of [-1, 1]) {
		c.save();
		c.scale(side, 1);
		shape(
			c,
			"M275 647L318 437L393 422L446 335L589 325L611 201L1100 110V740Z",
			gradient(c, 260, 380, "#253156", "#14213d"),
		);
		for (let i = 0; i < 60; i++) {
			const x = 329 + r() * 640;
			pine(c, x, 490 - (x - 310) * 0.44, 55 + r() * 180, "#172241", r);
		}
		for (let i = 0; i < 20; i++) {
			const x = 322 + r() * 52;
			line(
				c,
				`M${x} 438q-20 60 -8 184`,
				gradient(c, 430, 180, "#c6fffaa5", "#49c5db77", "#a8fffa22"),
				2 + r() * 5,
			);
		}
		arch(c, place === 1 ? 276 : 430, 586, place === 1 ? 1.27 : 1, r, alive);
		arch(c, 584, 565, 1.44, r, alive);
		if (place === 1) {
			line(c, "M276 219Q272 102 100 59", "#263558", 49);
			line(c, "M276 200Q274 94 110 54", "#5a8eaa", 4);
		}
		c.restore();
	}
	c.fillStyle = gradient(
		c,
		575,
		275,
		alive ? "#73d9c7" : "#6d85bb",
		"#164a6a",
		"#101b3e",
	);
	c.fillRect(-1100, 575, 2200, 275);
	for (let i = 0; i < 970; i++) {
		const x = r() * 2050 - 1025,
			y = 578 + r() * 195;
		oval(
			c,
			x,
			y,
			r() * 65,
			1 + r(),
			Math.abs(x - mx) < 80 ? "#ffeeb24d" : "#99eeff34",
		);
	}
	if (place === 2) {
		for (let i = 0; i < 6; i++)
			bough(c, 0, 452, 52, -2.43 + i * 0.34, 153 + r() * 42, 4, r, alive);
		for (const side of [-1, 1]) {
			c.save();
			c.scale(side, 1);
			shape(
				c,
				"M-13 584C65 505 -38 428 6 281Q24 352 52 389Q38 531 271 546Q182 536 93 557L145 589Z",
				gradient(c, 310, 240, "#3e2747", "#522742", "#291e3c"),
			);
			for (let j = 0; j < 8; j++)
				line(
					c,
					`M${r() * 35} 371Q${r() * 36} 525 ${r() * 223} 558`,
					alive ? "#ffe18fac" : "#be77ce65",
					1 + r() * 3,
				);
			c.restore();
		}
	}
	if (place === 2 && alive) {
		for (let i = 0; i < 80; i++) {
			const x = r() * 680 - 340;
			tuft(
				c,
				x,
				96 + Math.cos(x * 0.013) * 28 + r() * 62,
				48 + r() * 48,
				["#e57991", "#ffbc94", "#db6a82", "#ffdc9c"],
				r,
			);
		}
	}
	if (place !== 1) {
		shape(
			c,
			"M-398 671Q-256 556 -134 575Q0 532 113 567Q317 558 386 672L341 772L-349 779Z",
			gradient(c, 550, 210, alive ? "#4a9278" : "#42456c", "#12223d"),
		);
		meadow(c, 623, r, alive);
	}
	for (const side of [-1, 1]) {
		c.save();
		c.scale(side, 1);
		for (let i = 0; i < 5; i++)
			bough(
				c,
				675 + i * 113,
				760,
				73,
				-1.72 + r() * 0.5,
				227,
				4,
				r,
				true,
				true,
			);
		shape(c, "M0 850Q305 787 396 646Q521 558 1100 532V850Z", "#0a1932");
		for (let i = 0; i < 84; i++) {
			const x = r() * 775 + 315;
			tuft(
				c,
				x,
				780 - (x - 300) * 0.34 - r() * 67,
				r() * 79 + 20,
				alive
					? ["#0c3844", "#13504b", "#106361"]
					: ["#111c40", "#172448", "#15354d"],
				r,
			);
		}
		for (let i = 0; i < 100; i++)
			tuft(
				c,
				350 + r() * 770,
				55 - r() * 115,
				70,
				["#09142f", "#10203f", "#121633"],
				r,
			);
		c.restore();
	}
	for (const side of [-1, 1]) {
		c.save();
		c.scale(side, 1);
		for (let i = 0; i < 90; i++) {
			const x = r() * 820 + 248;
			tuft(
				c,
				x,
				22 - (x < 470 ? 84 : 0) + Math.sin(x * 0.013) * 49,
				r() * 76 + 31,
				["#0a1933", "#0d2340", "#111d38"],
				r,
			);
		}
		c.restore();
	}
	const shade = gradient(c, 596, 254, "#060f2400", "#080e2470", "#070b20fa");
	c.fillStyle = shade;
	c.fillRect(-1100, 596, 2200, 254);
	for (let i = 0; i < 130; i++) {
		const x = r() * 1900 - 950,
			y = 700 + r() * 152;
		oval(c, x, y, 10, 30 + r() * 71, "#080f25c4", r() * 2 - 1);
	}
	return c.canvas;
}
