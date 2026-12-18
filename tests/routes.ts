import { advance, sites } from "../src/domain/world.ts";
import type { Action, World } from "../src/domain/world.ts";

export const wait = { kind: "wait" } as const;
export const moves = sites.flatMap((from) =>
	sites
		.filter((to) => to !== from)
		.map((to) => ({ kind: "move", from, to }) as const),
);
export const suns = sites.map((to) => ({ kind: "sun", to }) as const);
export const actions: Action[] = [
	...moves,
	...suns,
	...sites.map((at) => ({ kind: "weave", at }) as const),
];

export function route(w: World, path: "amber" | "blue", end = 10): World {
	const [first, second] = path === "amber" ? ["AB", "BC"] : ["CB", "BA"];
	const plan: Record<number, Action> = {
		1: moves.find((m) => m.from + m.to === first)!,
		3: { kind: "weave", at: sites.find((s) => s === w.forecast[0])! },
		5: moves.find((m) => m.from + m.to === second)!,
		7: { kind: "weave", at: sites.find((s) => s === w.forecast[1])! },
	};
	while (w.turn < end) w = advance(w, plan[w.turn + 1] ?? wait);
	return w;
}
