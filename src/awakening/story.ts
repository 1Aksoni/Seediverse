export type Place = 0 | 1 | 2;
export type Power = "rain" | "sun";
export type Point = readonly [number, number];
export const places = ["Starfall Glade", "The Singing Pools", "Heartwood"];
export const goals = [
	"Wake the starflower",
	"Free the glasswing",
	"Heal the ancient tree",
];
export const rewards = [
	["First Breath", "Rain", "Call a shower over a singing pool."],
	[
		"You Are Not Alone",
		"Sunlight & a friend",
		"The glasswing carries sunlight to the roots.",
	],
	[
		"The Miracle",
		"Lumi’s crown & a memory",
		"The valley remembers the night the Hollow came.",
	],
] as const;
export const echoes: readonly Point[] = [
	[-172, 287],
	[165, 335],
	[180, 318],
];
export const memories = [
	"A voice from the dew — “Lumi, my little light, leave the window open. I’ll be home before the starflower closes.”",
	"A voice from the water — “If the path disappears, follow the glasswings. They know the way across the sand.”",
	"A voice from the bark — “The Hollow can take a name. It can’t take the promise we made.”",
];
export const dew: readonly Point[] = [
	[-182, 424],
	[160, 334],
	[197, 538],
];
export const wells: readonly Point[] = [
	[-187, 546],
	[0, 598],
	[187, 546],
];
export const roots: readonly Point[] = [
	[-184, 487],
	[0, 572],
	[184, 487],
];
export const sequence: readonly Place[] = [0, 2, 1, 2, 0];
export const recipes: readonly (readonly Power[])[] = [
	["rain", "sun"],
	["sun", "rain", "sun"],
	["rain", "rain", "sun"],
];
export interface Journey {
	readonly place: Place;
	readonly cleared: number;
	readonly echoes: readonly Place[];
	readonly drops: readonly Place[];
	readonly notes: number;
	readonly growth: readonly number[];
	readonly power: Power;
}
export const initial: Journey = {
	place: 0,
	cleared: 0,
	echoes: [],
	drops: [],
	notes: 0,
	growth: [0, 0, 0],
	power: "rain",
};
export type Move =
	| { kind: "echo" }
	| { kind: "visit"; place: Place }
	| { kind: "dew" | "pool" | "root"; at: Place }
	| { kind: "plant" | "release" | "remember" }
	| { kind: "magic"; power: Power };
export function step(s: Journey, m: Move): Journey {
	if (m.kind === "echo")
		return s.echoes.includes(s.place)
			? s
			: { ...s, echoes: [...s.echoes, s.place] };
	if (m.kind === "visit")
		return m.place <= s.cleared ? { ...s, place: m.place } : s;
	if (m.kind === "magic")
		return s.cleared >= (m.power === "rain" ? 1 : 2)
			? { ...s, power: m.power }
			: s;
	if (s.place !== s.cleared) return s;
	switch (m.kind) {
		case "dew":
			return s.place === 0 && !s.drops.includes(m.at)
				? { ...s, drops: [...s.drops, m.at] }
				: s;
		case "plant":
			return s.place === 0 && s.drops.length === 3 ? { ...s, cleared: 1 } : s;
		case "pool":
			if (s.place !== 1 || s.notes === sequence.length || s.power !== "rain")
				return s;
			return { ...s, notes: m.at === sequence[s.notes] ? s.notes + 1 : 0 };
		case "release":
			return s.place === 1 && s.notes === sequence.length
				? { ...s, cleared: 2, power: "sun" }
				: s;
		case "root": {
			if (s.place !== 2 || recipes[m.at]?.[s.growth[m.at] ?? 0] !== s.power)
				return s;
			return { ...s, growth: s.growth.map((g, i) => (i === m.at ? g + 1 : g)) };
		}
		case "remember":
			return s.place === 2 && finished(s) ? { ...s, cleared: 3 } : s;
	}
}
export function finished(s: Journey): boolean {
	return recipes.every((r, i) => r.length === s.growth[i]);
}
