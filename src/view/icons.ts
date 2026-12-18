const paths = {
	sound: "M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
	mute: "M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6",
	settings:
		"M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11 M8 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M14 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M6 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
	guide: "M12 6Q8 3 2 5v14q6-2 10 1q4-3 10-1V5q-6-2-10 1v14",
	move: "M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0C19 10 14 6 12 2ZM8 15q0 3 3 3",
	weave:
		"M12 22V9Q2 10 3 2q8 0 9 7q2-7 9-7q0 8-9 7M12 12l-6 4-3 5m9-9 6 4 3 5M7 16l1 5m9-5-1 5",
	sun: "M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
	wait: "M3 12q6-9 18 0-12 9-18 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
	wind: "M2 8h11a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3",
	play: "M8 4l12 8-12 8z",
	close: "M5 5l14 14M5 19 19 5",
	arrow: "M3 12h17m-7-7 7 7-7 7",
};
export function icon(name: keyof typeof paths): string {
	return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${name === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
