import { sites, type Site } from "../domain/world.ts";
function siteAt(x: number, y: number): Site | undefined {
	const id = document
		.elementFromPoint(x, y)
		?.closest<HTMLElement>("[data-site]")?.dataset.site;
	return sites.find((s) => s === id);
}
export function gestures(
	root: HTMLElement,
	onDrop: (from: string, to: Site) => void,
	drag: (point: [number, number] | null) => void,
): void {
	let start: { x: number; y: number; id: number; from: string } | null = null;
	let moved = false;
	root.addEventListener("pointerdown", (e) => {
		if (e.isPrimary) moved = false;
		const from = (e.target as Element).closest<HTMLElement>("[data-drag]")
			?.dataset.drag;
		if (!from || !e.isPrimary || e.button !== 0) return;
		start = { x: e.clientX, y: e.clientY, id: e.pointerId, from };
		moved = false;
		(e.target as Element)
			.closest("[data-drag]")
			?.setPointerCapture(e.pointerId);
	});
	root.addEventListener("pointermove", (e) => {
		if (!start || e.pointerId !== start.id) return;
		if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) moved = true;
		if (moved) drag([e.clientX, e.clientY]);
	});
	root.addEventListener("pointerup", (e) => {
		if (!start || start.id !== e.pointerId) return;
		const from = start.from;
		start = null;
		drag(null);
		const to = siteAt(e.clientX, e.clientY);
		if (moved && to) onDrop(from, to);
	});
	root.addEventListener("pointercancel", () => {
		start = null;
		drag(null);
	});
	root.addEventListener(
		"click",
		(e) => {
			if (moved && e.detail) {
				e.stopImmediatePropagation();
				moved = false;
			}
		},
		true,
	);
}
