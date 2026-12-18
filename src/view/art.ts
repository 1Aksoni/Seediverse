import type { Species } from "../domain/species.ts";
type C = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const tau = 2 * Math.PI;
export function random(seed: number): () => number {
	let n = seed;
	return () => {
		n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
		return n / 4294967296;
	};
}
export function canvas(width: number, height: number): C {
	const el = document.createElement("canvas");
	el.width = width;
	el.height = height;
	return el.getContext("2d")!;
}
export function oval(
	c: C,
	x: number,
	y: number,
	r: number,
	h: number,
	color: Paint,
	a = 0,
): void {
	c.fillStyle = color;
	c.beginPath();
	c.ellipse(x, y, r, h, a, 0, tau);
	c.fill();
}
export function line(c: C, d: string, color: Paint, size = 1): void {
	c.strokeStyle = color;
	c.lineWidth = size;
	c.stroke(new Path2D(d));
}
export function shape(c: C, d: string, color: Paint): void {
	c.fillStyle = color;
	c.fill(new Path2D(d));
}
export function light(
	c: C,
	x: number,
	y: number,
	r: number,
	color: string,
): void {
	const g = c.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, color);
	g.addColorStop(1, color.slice(0, 7) + "00");
	oval(c, x, y, r, r, g);
}
export function star(
	c: C,
	x: number,
	y: number,
	r: number,
	color: string,
): void {
	c.save();
	c.translate(x, y);
	c.scale(r, r);
	shape(
		c,
		"M0 -1 Q.08 -.08 .76 0 Q.08 .08 0 1 Q-.08 .08 -.76 0 Q-.08 -.08 0 -1",
		color,
	);
	c.restore();
}
export function gradient(
	c: C,
	y: number,
	h: number,
	...colors: string[]
): CanvasGradient {
	const g = c.createLinearGradient(0, y, 0, y + h);
	colors.forEach((s, i) => {
		g.addColorStop(i / (colors.length - 1), s);
	});
	return g;
}
function noise(seed: number): (x: number, y: number) => number {
	const rand = random(seed),
		grid = Float32Array.from({ length: 65536 }, rand);
	const at = (x: number, y: number) => grid[(x & 255) + 256 * (y & 255)]!;
	return (x, y) => {
		const a = Math.floor(x),
			b = Math.floor(y);
		let u = x - a,
			v = y - b;
		u = u * u * (3 - 2 * u);
		v = v * v * (3 - 2 * v);
		return (
			(at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v) +
			(at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v
		);
	};
}
export function sky(): HTMLCanvasElement {
	const c = canvas(1600, 1000),
		n = noise(724),
		rand = random(111);
	const data = c.createImageData(1600, 1000);
	for (let y = 0; y < 1000; y++)
		for (let x = 0; x < 1600; x++) {
			const i = (x + y * 1600) * 4,
				u = x / 240,
				v = y / 240;
			const f =
				n(u, v) * 0.5 +
				n(u * 3, v * 3) * 0.25 +
				n(u * 7, v * 7) * 0.14 +
				n(u * 16, v * 16) * 0.07 +
				n(u * 50, v * 50) * 0.04;
			const haze =
				Math.max(0, 1 - Math.abs(v + u * 0.38 - 3.5 + (f - 0.5) * 3) * 0.7) *
				f *
				f;
			const blue = Math.cos(u * 1.6) * 0.5 + 0.5;
			const dust = rand() * 3;
			data.data[i] = 7 + f * 15 + haze * (115 - 90 * blue) + dust;
			data.data[i + 1] = 10 + f * 12 + haze * (61 + 35 * blue) + dust;
			data.data[i + 2] = 31 + f * 38 + haze * 150 + dust;
			data.data[i + 3] = 255;
		}
	c.putImageData(data, 0, 0);
	for (let i = 0; i < 2600; i++) {
		const x = rand() * 1600,
			y = rand() * 1000,
			r = rand() ** 5 * 1.25 + 0.33;
		c.globalAlpha = 0.2 + rand() * 0.8;
		oval(c, x, y, r, r, i % 3 ? "#dbfaff" : "#ffe5ad");
		if (i % 42 === 0) {
			light(c, x, y, 13, "#9ccaff64");
			star(c, x, y, 2 + rand() * 5, "#fcffff");
		}
	}
	c.globalAlpha = 1;
	return c.canvas;
}
export function globe(): HTMLCanvasElement {
	const c = canvas(880, 880),
		n = noise(42),
		rand = random(23);
	const pixels = c.createImageData(880, 880);
	for (let j = 0; j < 880; j++)
		for (let i = 0; i < 880; i++) {
			const x = (i - 440) / 435,
				y = (j - 440) / 435,
				r = x * x + y * y;
			if (r > 1) continue;
			const z = Math.sqrt(1 - r),
				u = (4 * x) / (z + 0.65),
				v = (4 * y) / (z + 0.65);
			const f =
				n(u, v) * 0.54 +
				n(u * 3, v * 3) * 0.23 +
				n(u * 8, v * 8) * 0.13 +
				n(u * 21, v * 21) * 0.07 +
				rand() * 0.03;
			const a = Math.max(0, -0.5 * x - 0.7 * y + 0.52 * z),
				rim = (1 - z) ** 3;
			const b = 0.25 + a * 0.75,
				rock = f > 0.51,
				edge = Math.exp(-Math.abs(f - 0.51) * 95);
			const k = (j * 880 + i) * 4;
			pixels.data[k] =
				(rock ? 54 + f * 45 : 24) * b + edge * 60 * b + rim * 150 + 10;
			pixels.data[k + 1] =
				(rock ? 80 + f * 78 : 30 + f * 105) * b +
				edge * 94 * b +
				rim * 190 +
				10;
			pixels.data[k + 2] =
				(rock ? 92 + f * 60 : 93 + f * 94) * b + edge * 60 * b + rim * 190 + 31;
			pixels.data[k + 3] = 255;
		}
	c.putImageData(pixels, 0, 0);
	return c.canvas;
}
export function island(index: number): HTMLCanvasElement {
	const c = canvas(480, 320),
		rand = random(756 + index);
	c.scale(2.5, 2.5);
	c.translate(96, 50);
	const tint = ["#c4d960", "#8ddeb2", "#b3a1ed"][index]!;
	oval(c, 0, 29, 79, 28, "#10123874");
	for (let i = 0; i < 20; i++) {
		const x = rand() * 144 - 72,
			y = rand() * 32 + 9;
		const h = rand() * 26 + 15 - Math.abs(x) * 0.15;
		shape(
			c,
			`M${x - 13} ${y - 19}l26 0 -8 ${h} -10 7Z`,
			i % 2 ? "#353159" : "#332649",
		);
	}
	shape(
		c,
		"M-83 0Q-77 40 -23 45Q12 64 63 32L83 0Z",
		gradient(c, 0, 51, "#967d88", "#51406b", "#1a204a"),
	);
	for (let i = 0; i < 35; i++) {
		const x = rand() * 146 - 73,
			y = 13 + rand() * 18 - 8 * Math.abs(x / 70);
		shape(
			c,
			`M${x} ${y}l13 -7 -4 ${rand() * 23 + 10} -9 -6Z`,
			i % 2 ? "#e8b8cc21" : "#0d103844",
		);
	}
	oval(c, 0, 2, 84, 27, "#526464");
	oval(c, 0, -2, 84, 26, gradient(c, -27, 52, "#48848a", tint, "#50645a"));
	for (let i = 0; i < 140; i++) {
		const a = rand() * tau,
			x = Math.cos(a) * 74,
			y = Math.sin(a) * 20 - 4;
		oval(c, x, y, 4 + rand() * 8, 3 + rand() * 5, i % 3 ? tint : "#548679");
		oval(c, x, y - 3, 4, 1, "#fff9bc75");
		if (i % 4 === 0) line(c, `M${x} ${y}l-3 -9m3 9l4 -6`, tint, 1.4);
	}
	for (const side of [-1, 1]) {
		for (let j = 0; j < 4; j++) {
			const x = side * (49 + rand() * 19),
				h = rand() * 25 + 8;
			shape(
				c,
				`M${x - 6} -7l1 -${h} 6 -7 5 10 0 ${h}Z`,
				gradient(
					c,
					-h - 12,
					h + 12,
					"#fffde0",
					index === 2 ? "#c9a1ff" : "#76fded",
					"#295e86",
				),
			);
			line(c, `M${x} -9l1 -${h + 3}`, "#ffffff87", 1.6);
		}
	}
	return c.canvas;
}
export function flora(c: C, id: Species, t: number): void {
	c.save();
	c.rotate(0.04 * Math.sin(t * 2));
	c.lineCap = "round";
	if (id === "wickwing" || id === "glimmer" || id === "spoolbug") {
		const color =
			id === "wickwing" ? "#ffc15d" : id === "glimmer" ? "#fffce8" : "#6dbaff";
		light(c, 0, 0, 24, color + "8c");
		for (const s of [-1, 1]) {
			oval(c, s * 8, -6, 6, 10 + 4 * Math.sin(9 * t), color, s * 0.8);
			oval(c, s * 7, 3, 6, 4, "#ffcafa", s * 0.5);
		}
		oval(c, 0, 0, id === "spoolbug" ? 8 : 4, 7, "#283363");
		oval(c, 2, -2, 2, 2, "white");
		if (id === "glimmer") star(c, 0, 0, 18, "#ffffff");
	} else if (id === "cupmoss") {
		for (const x of [-29, 30, -14, 12, 0]) {
			const y = -58 + Math.abs(x) * 1.35;
			line(c, `M0 0Q${x} 0 ${x} ${y}`, "#204948", 4);
			oval(
				c,
				x,
				y,
				16,
				15,
				gradient(c, y - 16, 30, "#a1ffee", "#23cbb4", "#176888"),
			);
			oval(c, x, y - 8, 15, 7, "#b9ffca");
			oval(c, x, y - 9, 12, 5, "#238282");
			oval(c, x - 2, y - 8, 8, 2, "#83fffc");
		}
	} else if (id === "threadfern" || id === "mirrorfern") {
		const silver = id === "mirrorfern";
		for (let i = -2; i <= 2; i++) {
			c.save();
			c.rotate(i * 0.4);
			const h = 87 - 15 * Math.abs(i);
			line(c, `M0 0Q6 -27 0 -${h}`, silver ? "#fff5ce" : "#e7a2ff", 2);
			for (let j = 1; j < h / 8; j++)
				for (const s of [-1, 1])
					oval(
						c,
						2 + s * 5,
						-j * 8,
						2.6,
						10 - j * 0.55,
						silver
							? s < 0
								? "#79c4e5"
								: "#dcfffd"
							: s < 0
								? "#ae85ff"
								: "#f396f1",
						s * 0.95,
					);
			if (silver) star(c, 0, -h, 12, "white");
			c.restore();
		}
	} else {
		for (let i = -2; i <= 2; i++) {
			c.save();
			c.rotate(i * 0.44);
			const h = 99 - Math.abs(i) * 18;
			if (id === "sunbell") {
				line(c, `M0 0 Q-18 -${h} 4 -${h}Q16 -${h} 16 -${h - 13}`, "#a2db72", 3);
				oval(c, -2, -32, 7, 19, "#64c686", 0.8);
				c.translate(16, -h + 10);
				light(c, 0, 15, 32, "#ffca4080");
				shape(
					c,
					"M-15 19Q-10 15 -9 6Q0 -10 9 6Q10 15 15 19Z",
					gradient(c, 0, 20, "#ff862c", "#ffdd44", "#fff8ad"),
				);
				oval(c, 0, 20, 3, 5, "#fff5be");
			} else {
				c.scale(1, h / 100);
				shape(
					c,
					"M0 0Q-32 -44 0 -100Q34 -48 0 0",
					gradient(c, -100, 100, "#fffab5", "#46eed3", "#188790", "#135b5e"),
				);
				line(c, "M0 0L0 -99M0 -44l12 -19M0 -59l-10 -16", "#ddffa1", 1.6);
			}
			c.restore();
		}
	}
	c.restore();
}
