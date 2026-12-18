import {
	sites,
	outcome,
	next,
	type Action,
	type Site,
	type World,
} from "./domain/world.ts";
import type { Species } from "./domain/species.ts";
export const guide: Record<Species, [string, string]> = {
	sunbell: [
		"Sunbell",
		"Hold 1 drop in sun for two seasons. A first bloom fixes amber nectar.",
	],
	sailleaf: [
		"Sailleaf",
		"Hold 2–4 drops in sun for two seasons. A first bloom fixes blue nectar.",
	],
	cupmoss: ["Cupmoss", "Keep 3–4 drops in shade for two seasons."],
	threadfern: ["Threadfern", "Keep 1–2 drops in shade for two seasons."],
	mirrorfern: [
		"Mirrorfern",
		"Drain living Cupmoss to 2 drops. Hold there in shade for two seasons, including the drain.",
	],
	wickwing: ["Wickwing", "Amber nectar, a Sunbell and living Cupmoss."],
	spoolbug: [
		"Spoolbug",
		"Blue nectar, a Sailleaf with exactly 3 drops and any fern. At 4 drops its fan closes.",
	],
	glimmer: [
		"Glimmer",
		"Bring a specialist visitor and a living Mirrorfern together.",
	],
};
export const nameOf = (id: Species): string => guide[id][0];
export function form(w: World, s: Site): Species | null {
	const h = w.land[s];
	return h.silver === 2 && h.active === "threadfern" ? "mirrorfern" : h.active;
}
export function forecast(w: World): string {
	return [4, 8]
		.map((t, i) => {
			const s = sites.find((k) => k === w.forecast[i])!;
			return `<span class="${w.turn >= t ? "past" : ""}">S${t} · ${s} → ${next[s]}</span>`;
		})
		.join(" &nbsp; ");
}
export function changes(w: World, p: World, action: Action): string {
	const messages: string[] = [];
	if (p.turn === 4 || p.turn === 8) {
		const source = sites.find((s) => s === p.forecast[p.turn === 4 ? 0 : 1])!;
		const protectedSite = action.kind === "weave" ? action.at : w.weave;
		const before =
			w.land[source].water +
			(action.kind === "move"
				? Number(action.to === source) - Number(action.from === source)
				: 0);
		messages.push(
			protectedSite === source
				? "Gust blocked by roots"
				: p.land[source].water < before
					? `Gust moves a drop ${source} → ${next[source]}`
					: "Gust passes without a transfer",
		);
	}
	if (!w.nectar && p.nectar)
		messages.push(`${p.nectar === "amber" ? "Amber" : "Blue"} nectar fixed`);
	for (const s of sites) {
		const before = form(w, s),
			after = form(p, s);
		if (before && before !== after) messages.push(`${nameOf(before)} sleeps`);
		if (after && after !== before)
			messages.push(
				nameOf(after) + (w.seen.includes(after) ? " wakes" : " blooms"),
			);
		if (p.land[s].silver === 1) messages.push("Silver bud on " + s);
	}
	for (const id of w.present)
		if (!p.present.includes(id)) messages.push(nameOf(id) + " leaves");
	for (const id of p.present)
		if (!w.present.includes(id)) messages.push(nameOf(id) + " arrives");
	if (p.turn >= 9) {
		const finish = outcome({ ...p, turn: 10 });
		messages.unshift(
			p.turn === 10
				? "Finish " + finish
				: "One turn left · currently " + finish,
		);
	}
	if (!messages.length && !w.turn)
		return "Shoots emerge · hold for a second season to bloom";
	return messages.join(" · ") || "Habitats stay stable";
}
export function hint(w: World): string {
	if (!w.turn)
		return "Drag a drop from A to B, or tap two pools. Watch both habitats change.";
	if (w.turn === 1)
		return "Choose Wait to let shoots bloom. Your first flower sets the nectar.";
	if (w.turn === 3 || w.turn === 7)
		return "Gust this turn! Weave on the source plant to hold its water, or let it flow.";
	if (w.turn >= 8)
		return "Preview the finish. Keep two habitats blooming and a visitor present.";
	if (w.present.length === 2)
		return "Keep all three habitats alive with both visitors for the final season.";
	if (sites.some((s) => w.land[s].silver === 1))
		return "Wait in shade with two drops to grow a Mirrorfern.";
	if (w.present.length && sites.some((s) => w.land[s].active === "cupmoss"))
		return "Try draining Cupmoss to two drops. Keep it shaded for a silver surprise.";
	if (w.nectar === "amber") return guide.wickwing[1];
	if (w.nectar === "blue") return guide.spoolbug[1];
	return "Keep sunlight on one watered habitat for two seasons.";
}
