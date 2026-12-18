import assert from "node:assert/strict";
import test from "node:test";
import {
	initial,
	recipes,
	sequence,
	step,
	type Journey,
} from "../src/awakening/story.ts";
const ids = [0, 1, 2] as const;
function flower(): Journey {
	let s = initial;
	for (const at of ids) s = step(s, { kind: "dew", at });
	return step(s, { kind: "plant" });
}
test("collect unique dew and earn rain before leaving the glade", () => {
	for (const m of [
		{ kind: "plant" },
		{ kind: "visit", place: 1 },
		{ kind: "magic", power: "sun" },
		{ kind: "release" },
		{ kind: "remember" },
	] as const)
		assert.equal(step(initial, m), initial);
	const one = step(initial, { kind: "dew", at: 1 });
	assert.equal(step(one, { kind: "dew", at: 1 }), one);
	assert.equal(flower().cleared, 1);
	assert.equal(initial.drops.length, 0);
});
test("a broken melody can be retried and visits preserve progress", () => {
	let s = step(flower(), { kind: "visit", place: 1 });
	s = step(s, { kind: "pool", at: 0 });
	assert.equal(step(s, { kind: "pool", at: 1 }).notes, 0);
	assert.equal(step(s, { kind: "release" }), s);
	assert.equal(step(s, { kind: "visit", place: 0 }).notes, 1);
	assert.equal(step(s, { kind: "magic", power: "sun" }), s);
});
test("complete rescue, both powers and restoration in any root order", () => {
	let s = step(flower(), { kind: "visit", place: 1 });
	for (const at of sequence) s = step(s, { kind: "pool", at });
	s = step(s, { kind: "release" });
	assert.equal(s.cleared, 2);
	s = step(s, { kind: "visit", place: 2 });
	assert.equal(step(s, { kind: "root", at: 0 }), s);
	assert.equal(step(s, { kind: "remember" }), s);
	for (const at of [2, 0, 1] as const)
		for (const power of recipes[at] ?? []) {
			s = step(step(s, { kind: "magic", power }), { kind: "root", at });
		}
	assert.equal(step(s, { kind: "remember" }).cleared, 3);
});

test("lantern memories are optional and only found once in each clearing", () => {
	const one = step(initial, { kind: "echo" });
	assert.equal(step(one, { kind: "echo" }), one);
	assert.deepEqual(one.echoes, [0]);
	assert.equal(one.cleared, 0);
	assert.equal(flower().echoes.length, 0);
});
