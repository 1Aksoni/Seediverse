import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
	for (const mobile of [false, true]) {
		const page = await browser.newPage({
			viewport: mobile
				? { width: 390, height: 844 }
				: { width: 1366, height: 850 },
			hasTouch: mobile,
			isMobile: mobile,
		});
		page.setDefaultTimeout(3500);
		page.on("pageerror", (err) => {
			errors.push(err.message);
			console.error(err.message);
		});
		page.on("console", (m) => {
			if (m.type() === "error") errors.push(m.text());
		});
		await page.goto("http://127.0.0.1:5173/");
		await page.waitForSelector("#space canvas");
		await page.evaluate(() => document.fonts.ready);
		const loc = (id) => page.locator('[data-id="' + id + '"]:visible').first();
		const tap = async (id) => (mobile ? loc(id).tap() : loc(id).click());
		const shot = async (name) => {
			await page.waitForTimeout(700);
			await page.screenshot({
				path: "screenshots/" + (mobile ? "mobile-" : "") + name + ".png",
			});
		};
		await shot("title");
		await tap("play");
		await tap("plant");
		const cdp = await page.context().newCDPSession(page);
		const drag = async (source, to) => {
			const dest = loc(to);
			if (!mobile) {
				await source.dragTo(dest);
				return;
			}
			const point = async (el) => {
				const b = await el.boundingBox();
				return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
			};
			const send = (type, touchPoints) =>
				cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
			await send("touchStart", [await point(source)]);
			await send("touchMove", [await point(dest)]);
			await send("touchEnd", []);
		};
		await drag(page.locator(".orb"), "C");
		assert.match(await page.locator(".hint").innerText(), /Light C/);
		await tap("cancel");
		await tap("inspect");
		await tap("B");
		await tap("close");
		await tap("move");
		await drag(loc(mobile ? "C" : "A"), "B");
		await shot("preview");
		for (let n = 1; n <= 10; n++) {
			if (n === 3) await drag(page.locator(".core"), "A");
			else if (n === 7) {
				await tap("weave");
				await tap("B");
			} else if (n === 5) {
				await tap("B");
				await tap(mobile ? "A" : "C");
			} else if (n !== 1) await tap("wait");
			console.log(n, await page.locator(".hint").innerText());
			if (n === 10)
				assert.match(await page.locator(".hint").innerText(), /mastery/);
			await tap("grow");
			if (n === 6) await shot("world");
		}
		assert.equal(
			(await page.locator("header h2").innerText()).toLowerCase(),
			"mastery",
		);
		await shot("outcome");
		await tap("guide");
		await shot("guide");
		await tap("close");
		await tap("next");
		await tap(mobile ? "dewAB" : "dawnB");
		await tap("plant");
		await tap("mute");
		await tap("mute");
		await tap("settings");
		await tap("motion");
		await tap("close");
		const counts = async () => {
			await cdp.send("HeapProfiler.collectGarbage");
			return cdp.send("Memory.getDOMCounters");
		};
		const initial = await counts();
		for (let i = 0; i < 10; i++) {
			await tap("settings");
			await tap("restart");
			await tap("confirm");
			await tap("plant");
		}
		console.log("DOM before and after 10 restarts", initial, await counts());
		await page.keyboard.press("Tab");
		await page.keyboard.press("Escape");
		for (const [width, height] of [
			[320, 568],
			[568, 320],
			[812, 375],
			[768, 1024],
		]) {
			await page.setViewportSize({ width, height });
			await page.waitForTimeout(200);
			for (const id of ["A", "B", "C", "grow", "guide", "settings"]) {
				const b = await loc(id).boundingBox();
				assert.ok(
					b &&
						b.x >= -1 &&
						b.y >= -1 &&
						b.x + b.width <= width + 1 &&
						b.y + b.height <= height + 1,
					JSON.stringify({ id, width, height, b }),
				);
			}
		}
		console.log(mobile ? "Touch blue" : "Mouse amber", "passed");
		await page.close();
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
