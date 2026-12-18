import { grow, mutation, plants, visitors } from "./species.ts";
import type { Habitat, Nectar, Species, Visitor } from "./species.ts";

export const sites = ["A", "B", "C"] as const;
export type Site = (typeof sites)[number];
export const next: Record<Site, Site> = { A: "B", B: "C", C: "A" };
export const forecasts = ["AB", "AC", "BA", "BC", "CA", "CB"] as const;
type Forecast = (typeof forecasts)[number];
type Move = { readonly kind: "move"; readonly from: Site; readonly to: Site };
type Sun = { readonly kind: "sun"; readonly to: Site };
export type Opening = Move | Sun | { readonly kind: "plain" };
export type Action =
	| Move
	| Sun
	| { readonly kind: "weave"; readonly at: Site }
	| { readonly kind: "wait" };
export type Trait = "plain" | "dawn" | "dew";

export interface World {
	readonly forecast: Forecast;
	readonly trait: Trait;
	readonly tended: readonly Site[];
	readonly turn: number;
	readonly sun: Site;
	readonly weave: Site | null;
	readonly nectar: Nectar;
	readonly land: Readonly<Record<Site, Habitat>>;
	readonly seen: readonly Species[];
	readonly present: readonly Visitor[];
}

export function forecastFor(seed: number): Forecast {
	if (!Number.isSafeInteger(seed) || seed < 0)
		throw new RangeError("Invalid seed");
	return forecasts[seed % forecasts.length]!;
}

export function start(
	forecast: Forecast,
	opening: Opening = { kind: "plain" },
): World {
	if (opening.kind === "move" && opening.from === opening.to)
		throw new Error("Invalid opening");
	function soil(at: Site): Habitat {
		const delta =
			opening.kind !== "move"
				? 0
				: at === opening.from
					? -1
					: at === opening.to
						? 1
						: 0;
		return {
			water: 2 + delta,
			known: [],
			previous: null,
			active: null,
			silver: 0,
		};
	}
	return {
		forecast,
		tended: [],
		turn: 0,
		sun: opening.kind === "sun" ? opening.to : "A",
		trait:
			opening.kind === "move"
				? "dew"
				: opening.kind === "sun"
					? "dawn"
					: "plain",
		weave: null,
		nectar: null,
		land: { A: soil("A"), B: soil("B"), C: soil("C") },
		seen: [],
		present: [],
	};
}

export function legal(w: World, action: Action): boolean {
	if (w.turn >= 10) return false;
	switch (action.kind) {
		case "wait":
			return true;
		case "sun":
			return action.to !== w.sun;
		case "weave":
			return w.turn < 8 && action.at !== w.weave && !!w.land[action.at].active;
		case "move":
			return (
				action.from !== action.to &&
				w.land[action.from].water > 0 &&
				w.land[action.to].water < 4
			);
	}
}

export function advance(w: World, action: Action): World {
	if (!legal(w, action)) throw new Error("Illegal action");
	const turn = w.turn + 1;
	const sun = action.kind === "sun" ? action.to : w.sun;
	const weave = action.kind === "weave" ? action.at : w.weave;
	const water = { A: w.land.A.water, B: w.land.B.water, C: w.land.C.water };
	if (action.kind === "move") {
		water[action.from]--;
		water[action.to]++;
	}
	const source =
		turn === 4 ? w.forecast[0] : turn === 8 ? w.forecast[1] : undefined;
	const gust = sites.find((s) => s === source);
	if (gust && weave !== gust && water[gust] > 0 && water[next[gust]] < 4) {
		water[gust]--;
		water[next[gust]]++;
	}
	const update = (s: Site): Habitat => grow(w.land[s], water[s], s === sun);
	const land = { A: update("A"), B: update("B"), C: update("C") };
	const nectar =
		w.nectar ?? plants.find((p) => p.id === land[sun].active)?.nectar ?? null;
	const present = visitors(Object.values(land), nectar);
	const seen = new Set(w.seen);
	for (const h of Object.values(land)) {
		if (h.active) seen.add(h.active);
		if (h.silver === mutation.seasons) seen.add(mutation.id);
	}
	for (const id of present) seen.add(id);
	// Only a manually started, uninterrupted mutation is cultivated.
	const tended = sites.filter(
		(s) =>
			land[s].silver > 0 &&
			(w.tended.includes(s) ||
				(land[s].silver === 1 && action.kind === "move" && action.from === s)),
	);
	return {
		...w,
		tended,
		turn,
		sun,
		weave: gust ? null : weave,
		land,
		nectar,
		present,
		seen: [...seen],
	};
}

export function outcome(
	w: World,
): "growing" | "resting" | "thriving" | "mastery" {
	if (w.turn < 10) return "growing";
	const coverage = sites.filter((s) => w.land[s].active).length;
	if (
		coverage === 3 &&
		w.present.length === 2 &&
		w.tended.some(
			(s) =>
				w.land[s].active === mutation.host &&
				w.land[s].silver === mutation.seasons,
		)
	)
		return "mastery";
	return coverage >= 2 && w.present.length > 0 ? "thriving" : "resting";
}

export function offers(w: World): readonly Trait[] {
	switch (outcome(w)) {
		case "growing":
			return [];
		case "resting":
			return ["plain"];
		default:
			return ["plain", "dawn", "dew"];
	}
}

export function successor(
	parent: World,
	forecast: Forecast,
	opening: Opening,
): World {
	const child = start(forecast, opening);
	if (!offers(parent).includes(child.trait))
		throw new Error("Trait unavailable");
	return child;
}
