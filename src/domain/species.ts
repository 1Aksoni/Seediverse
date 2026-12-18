export const plants = [
	{ id: "sunbell", lit: true, min: 1, max: 1, nectar: "amber" },
	{ id: "sailleaf", lit: true, min: 2, max: 4, nectar: "blue" },
	{ id: "threadfern", lit: false, min: 1, max: 2, nectar: null },
	{ id: "cupmoss", lit: false, min: 3, max: 4, nectar: null },
] as const;

export const mutation = {
	id: "mirrorfern",
	precursor: "cupmoss",
	host: "threadfern",
	water: 2,
	seasons: 2,
} as const;

export const specialists = [
	{
		id: "wickwing",
		nectar: "amber",
		flower: "sunbell",
		water: 1,
		partner: "cupmoss",
	},
	{
		id: "spoolbug",
		nectar: "blue",
		flower: "sailleaf",
		water: 3,
		partner: "threadfern",
	},
] as const;
export const bonus = {
	id: "glimmer",
	host: mutation.host,
	silver: mutation.seasons,
} as const;

type Plant = (typeof plants)[number];
export type Form = Plant["id"];
export type Nectar = Plant["nectar"];
export type Visitor = (typeof specialists)[number]["id"] | typeof bonus.id;
export type Species = Form | typeof mutation.id | Visitor;

export interface Habitat {
	readonly water: number;
	readonly known: readonly Form[];
	readonly previous: Form | null;
	readonly active: Form | null;
	readonly silver: number;
}

export function grow(old: Habitat, water: number, lit: boolean): Habitat {
	const form =
		plants.find((p) => p.lit === lit && water >= p.min && water <= p.max)?.id ??
		null;
	const known =
		form && old.previous === form && !old.known.includes(form)
			? [...old.known, form]
			: old.known;
	const qualifying = form === mutation.host && water === mutation.water;
	const silver =
		old.silver === mutation.seasons
			? old.silver
			: qualifying && (old.active === mutation.precursor || old.silver > 0)
				? old.silver + 1
				: 0;
	return {
		water,
		known,
		previous: form,
		active: form && known.includes(form) ? form : null,
		silver,
	};
}

export function visitors(sites: readonly Habitat[], nectar: Nectar): Visitor[] {
	const present: Visitor[] = specialists
		.filter(
			(s) =>
				nectar === s.nectar &&
				sites.some((h) => h.active === s.flower && h.water === s.water) &&
				sites.some((h) => h.active === s.partner),
		)
		.map((s) => s.id);
	if (
		present.length > 0 &&
		sites.some((h) => h.active === bonus.host && h.silver === bonus.silver)
	) {
		present.push(bonus.id);
	}
	return present;
}
