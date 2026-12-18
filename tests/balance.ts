import {
	advance,
	forecasts,
	legal,
	outcome,
	start,
} from "../src/domain/world.ts";
import type { Action, Opening, World } from "../src/domain/world.ts";
import { actions, moves, route, suns, wait } from "./routes.ts";

function wins(w: World): boolean {
	return ["thriving", "mastery"].includes(outcome(w));
}

// Enumerate every legal script with at most two non-wait actions.
// Count scripts, not unique states or estimates of human win probability.
const costs = new Map<string, Map<string, number>>();
function compare(opening: Opening): void {
	const totals = [0, 1, 2].map(() => ({ legal: 0, wins: 0, mastery: 0 }));
	const successes = new Map<string, number>();
	function explore(w: World, count: number, key: string): void {
		if (w.turn === 10) {
			const row = totals[count]!;
			row.legal++;
			if (wins(w)) {
				row.wins++;
				successes.set(key, (successes.get(key) ?? 0) + 1);
			}
			if (outcome(w) === "mastery") {
				row.mastery++;
				const key = w.forecast + "-" + w.nectar;
				const byTrait = costs.get(key) ?? new Map<string, number>();
				byTrait.set(w.trait, Math.min(count, byTrait.get(w.trait) ?? Infinity));
				costs.set(key, byTrait);
			}
			return;
		}
		explore(advance(w, wait), count, key);
		if (count === 2) return;
		for (const a of actions) {
			if (legal(w, a))
				explore(
					advance(w, a),
					count + 1,
					key + (w.turn + 1) + JSON.stringify(a),
				);
		}
	}
	for (const f of forecasts) explore(start(f, opening), 0, "");
	const universal = [...successes.keys()].filter(
		(k) => successes.get(k) === forecasts.length,
	);
	console.log(
		JSON.stringify({
			opening,
			totals,
			universal: universal.length,
			example: universal[0],
		}),
	);
}

function recover(w: World, budget: number): boolean {
	if (w.turn === 10) return wins(w);
	if (recover(advance(w, wait), budget)) return true;
	return (
		budget > 0 &&
		actions.some((a) => legal(w, a) && recover(advance(w, a), budget - 1))
	);
}

for (const opening of [{ kind: "plain" } as const, ...suns.slice(1), ...moves])
	compare(opening);
console.table(
	Object.fromEntries(
		[...costs].sort().map(([key, values]) => [key, Object.fromEntries(values)]),
	),
);
for (const path of ["amber", "blue"] as const) {
	console.log(
		path,
		forecasts.map((f) => outcome(route(start(f), path))),
	);
}

// Sample varied histories, then exhaustively search their remaining turns.
for (const turn of [6, 8, 9]) {
	let failing = 0;
	let recovered = 0;
	let oneAction = 0;
	let n = 42;
	for (const forecast of forecasts) {
		for (let i = 0; i < 100; i++) {
			let w = start(forecast);
			while (w.turn < turn) {
				const choices: Action[] = [wait, ...actions.filter((a) => legal(w, a))];
				n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
				w = advance(w, choices[n % choices.length]!);
			}
			if (recover(w, 0)) continue;
			failing++;
			if (recover(w, 1)) oneAction++;
			if (recover(w, 10 - turn)) recovered++;
		}
	}
	console.log({ turn, failing, recovered, oneAction });
}
