import test from "node:test";
import assert from "node:assert/strict";
import {
	advance,
	forecastFor,
	forecasts,
	legal,
	offers,
	outcome,
	sites,
	start,
	successor,
} from "../src/domain/world.ts";
import type { World } from "../src/domain/world.ts";
import { actions, moves, route, wait } from "./routes.ts";

test("two complementary mastery routes for every forecast", () => {
	for (const forecast of forecasts) {
		const worlds = [
			route(start(forecast), "amber"),
			route(start(forecast), "blue"),
		];
		for (const w of worlds) {
			assert.equal(outcome(w), "mastery");
			assert.deepEqual(offers(w), ["plain", "dawn", "dew"]);
			assert.throws(() => advance(w, wait));
		}
		assert.equal(new Set(worlds.flatMap((w) => w.seen)).size, 8);
	}
});

test("changing the flower cannot change the nectar", () => {
	let w = route(start("AB"), "amber", 4);
	w = advance(w, { kind: "move", from: "B", to: "A" });
	w = advance(w, { kind: "move", from: "C", to: "A" });
	assert.equal(w.land.A.active, "sailleaf");
	assert.equal(w.land.B.silver, 2);
	assert.equal(w.nectar, "amber");
	assert.deepEqual(w.present, []);
});

test("a silver bud needs uninterrupted shade and a new precursor to retry", () => {
	let w = route(start("AC"), "blue", 5);
	assert.equal(w.land.B.silver, 1);
	w = advance(w, { kind: "sun", to: "B" });
	w = advance(w, { kind: "sun", to: "A" });
	w = advance(w, wait);
	assert.equal(w.land.B.silver, 0);
});

test("unprotected gust causes dormancy and one transfer recalls the visitor", () => {
	const w = advance(advance(route(start("AB"), "amber", 2), wait), wait);
	assert.equal(w.land.A.water, 0);
	assert.equal(w.land.A.active, null);
	assert.deepEqual(w.present, []);
	assert.throws(() => advance(w, moves[0]!));
	const recovered = advance(w, { kind: "move", from: "B", to: "A" });
	assert.deepEqual(recovered.present, ["wickwing"]);
});

test("action resolves before weather, full destination blocks gust and weave expires", () => {
	let w = advance(advance(advance(start("AB"), wait), wait), wait);
	w = advance(w, { kind: "move", from: "B", to: "A" });
	assert.equal(w.land.A.water, 2);
	const full = route(start("AB"), "amber", 2);
	const protectedWorld = advance(
		advance(full, { kind: "move", from: "C", to: "B" }),
		wait,
	);
	assert.equal(protectedWorld.land.A.water, 1);
	assert.equal(route(start("AB"), "amber", 4).weave, null);
});

test("resting worlds allow a plain restart and openings spend no season", () => {
	let w = start("AB");
	assert.deepEqual(offers(w), []);
	while (w.turn < 10) w = advance(w, wait);
	assert.equal(outcome(w), "resting");
	assert.deepEqual(offers(w), ["plain"]);
	const dawn = start("AB", { kind: "sun", to: "C" });
	const dew = start("AB", { kind: "move", from: "A", to: "C" });
	assert.equal(dawn.sun, "C");
	assert.equal(dew.land.C.water, 3);
	assert.equal(dew.turn, 0);
	assert.deepEqual(dew.seen, []);
});

test("seed mapping, replay, immutability and invariants across 1200 generated worlds", () => {
	assert.deepEqual(
		Array.from({ length: 6 }, (_, index) => forecastFor(index)),
		forecasts,
	);
	assert.throws(() => forecastFor(-1));
	for (let seed = 0; seed < 1200; seed++) {
		let w: World = start(forecastFor(seed));
		let n = seed;
		while (w.turn < 10) {
			n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
			const options = [...actions, wait].filter((a) => legal(w, a));
			const choice = options[n % options.length]!;
			const before = structuredClone(w);
			const next = advance(w, choice);
			assert.deepEqual(w, before);
			assert.deepEqual(advance(before, choice), next);
			assert.equal(
				sites.reduce((sum, s) => sum + next.land[s].water, 0),
				6,
			);
			assert.ok(
				sites.every((s) => next.land[s].water >= 0 && next.land[s].water <= 4),
			);
			assert.ok(next.seen.length <= 7);
			assert.ok(
				!(next.seen.includes("wickwing") && next.seen.includes("spoolbug")),
			);
			w = next;
		}
	}
});

test("flooded fans close to Spoolbug, which returns when the flower drains", () => {
	const w = route(start("AB"), "blue", 6);
	const flooded = advance(w, { kind: "move", from: "C", to: "A" });
	assert.equal(flooded.land.A.active, "sailleaf");
	assert.deepEqual(flooded.present, []);
	const restored = advance(flooded, { kind: "move", from: "A", to: "C" });
	assert.ok(restored.present.includes("spoolbug"));
});

test("inheritance requires a successful parent and starts a fresh local ecology", () => {
	const opening = { kind: "sun", to: "B" } as const;
	let w = start("AB");
	assert.throws(() => successor(w, "AC", opening));
	while (w.turn < 10) w = advance(w, wait);
	assert.throws(() => successor(w, "AC", opening));
	assert.deepEqual(successor(w, "AC", { kind: "plain" }), start("AC"));
	const child = successor(route(start("AB"), "amber"), "AC", opening);
	assert.equal(child.trait, "dawn");
	assert.equal(child.nectar, null);
	assert.deepEqual(child.seen, []);
});

test("Dawn and Dew each enable a distinct early plan under a known forecast", () => {
	function passive(w: World): World {
		while (w.turn < 10) w = advance(w, wait);
		return w;
	}
	const dawn = passive(start("AB", { kind: "sun", to: "C" }));
	assert.equal(outcome(dawn), "thriving");
	assert.equal(dawn.present.length, 2);
	assert.equal(dawn.nectar, "blue");
	assert.ok(moves.every((m) => passive(start("AB", m)).present.length < 2));
	const dew = passive(start("AC", { kind: "move", from: "A", to: "C" }));
	assert.equal(outcome(dew), "thriving");
	assert.equal(dew.present.length, 2);
	assert.equal(dew.nectar, "amber");
	assert.ok(
		sites.every(
			(to) => passive(start("AC", { kind: "sun", to })).present.length < 2,
		),
	);
});

test("weaving needs a living anchor and interrupted silver loses cultivation", () => {
	const weave = { kind: "weave", at: "A" } as const;
	assert.ok(!legal(start("AB"), weave));
	const bloom = route(start("AB"), "amber", 2);
	assert.ok(legal(bloom, weave));
	assert.ok(!legal(advance(advance(bloom, wait), wait), weave));
	const bud = route(start("AB"), "blue", 5);
	assert.deepEqual(bud.tended, ["B"]);
	assert.deepEqual(advance(bud, { kind: "sun", to: "B" }).tended, []);
});
test("no passive mastery with any opening or forecast", () => {
	for (const f of forecasts)
		for (const opening of [
			undefined,
			...moves,
			...sites.map((to) => ({ kind: "sun", to }) as const),
		]) {
			let w = start(f, opening);
			while (w.turn < 10) w = advance(w, wait);
			assert.notEqual(outcome(w), "mastery");
		}
});
