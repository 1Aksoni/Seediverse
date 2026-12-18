import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
	await Promise.all(
		[false, true].map(async (mobile) => {
			const page = await browser.newPage({
				viewport: mobile
					? { width: 390, height: 844 }
					: { width: 1366, height: 850 },
				hasTouch: mobile,
				isMobile: mobile,
			});
			page.setDefaultTimeout(5000);
			page.on("pageerror", (e) => {
				errors.push(e.message);
				console.log(e);
			});
			page.on("console", (m) => {
				if (m.type() === "error") errors.push(m.text());
			});
			await page.goto("http://127.0.0.1:5173");
			await page.waitForSelector("#space canvas");
			await page.evaluate(() => document.fonts.ready);
			const loc = (id) =>
				page.locator('[data-id="' + id + '"]:visible').first();
			const click = (id) => (mobile ? loc(id).tap() : loc(id).click());
			const play = async (...ids) => {
				for (const id of ids) await click(id);
			};
			const shot = async (name) => {
				await page.waitForTimeout(360);
				await page.screenshot({
					path:
						"screenshots/awakening/" + (mobile ? "phone-" : "") + name + ".png",
				});
			};
			await shot("title");
			await play("play", "continue", "continue", "continue");
			await shot("glade");
			if (!mobile) await play("echo", "close");
			await play("dew0", "dew2", "dew1", "plant", "accept");
			await shot("bloom");
			await click("next");
			await shot("pools");
			if (!mobile) await play("echo", "close");
			await click("listen");
			await page.waitForFunction(() =>
				document.body.innerText.includes("Cast Rain"),
			);
			await play(
				"pool2",
				"pool0",
				"pool2",
				"pool1",
				"pool2",
				"pool0",
				"release",
				"accept",
				"next",
			);
			await shot("tree");
			if (!mobile) await play("echo", "close");
			await play(
				"rain",
				"root0",
				"root2",
				"root2",
				"sun",
				"root0",
				"root1",
				"root2",
				"rain",
				"root1",
				"sun",
				"root1",
				"remember",
			);
			await page.waitForSelector('[data-id="accept"]');
			await shot("reward");
			await click("accept");
			assert.match(
				await page.locator("dialog").innerText(),
				/Forgotten Desert/,
			);
			assert.equal(
				(await page.locator("dialog").innerText()).includes("little brother"),
				!mobile,
			);
			await click("close");
			await shot("restored");
			await play("journal", "visit0", "next", "next");
			await page.close();
			console.log(mobile ? "touch" : "mouse", "chapter complete");
		}),
	);
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
