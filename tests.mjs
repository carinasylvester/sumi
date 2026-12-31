import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4180 } });
const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.setDefaultTimeout(3500);
    await p.goto(server.resolvedUrls.local[0]);
    const el = (s) => p.locator(s),
      click = (s) => el(s).click();
    await click(".slides button:last-child");
    assert.equal(await el(".slides span").innerText(), "02");
    for (const link of ["philosophy", "menu", "omakase", "visit"]) {
      if (width < 850) await click(".toggle");
      await click('nav [href="#' + link + '"]');
      assert(p.url().endsWith("#" + link));
    }
    const images = new Set();
    for (const cat of await el("#menu .cats button").all()) {
      await cat.click();
      assert.equal(await el(".dish").count(), 4);
      for (const btn of await el(".dish button").all()) {
        await btn.click();
        const photo = el(width <= 700 ? ".detail img" : "#menu figure img");
        await photo.evaluate(async (image) => {
          image.loading = "eager";
          await image.decode();
        });
        images.add(await photo.getAttribute("src"));
        assert.equal(
          await photo.getAttribute("alt"),
          await btn
            .locator("span")
            .first()
            .evaluate((s) => s.firstChild.textContent),
        );
        assert.match(await el(".detail").innerText(), /Ingredients/);
      }
    }
    assert.equal(images.size, 32);
    for (const item of await el("details").all()) {
      await item.locator("summary").click();
      assert(await item.locator("p").isVisible());
      await item.locator("summary").click();
    }
    await click("#menu .cats button:first-child");
    await click("#menu .between button");
    for (const [i, count] of [3, 3, 0].entries()) {
      const input = el(".filters input").nth(i);
      await input.check();
      assert.equal(await el(".dish").count(), count);
      await input.uncheck();
    }
    await el(".filters input").last().fill("soy, egg");
    assert.equal(await el(".dish").count(), 2);
    await click("#menu p .under");
    for (const season of await el(".seasons button").all()) {
      await season.click();
      assert.equal(
        await el(".seasons h2").innerText(),
        await season.innerText(),
      );
    }
    await click(".plan:nth-of-type(2)");
    for (const c of await el(".course").all()) {
      await c.click();
      assert(await c.locator("small").isVisible());
    }
    await click("#omakase .solid");
    assert.match(await el(".summary").innerText(), /470/);
    await click('[aria-label="Next month"]');
    await click('[aria-label="Previous month"]');
    for (let j = 0; j < 6; j++) await click('[aria-label="Add guest"]');
    assert(await el('[aria-label="Add guest"]').isDisabled());
    const slots = el(".options").last().locator("button");
    await slots.filter({ hasText: "Waitlist" }).first().click();
    await click("dialog .solid");
    assert.match(await el("dialog h3").innerText(), /waitlist/);
    await click("dialog .solid");
    await click("header .outline");
    await click('[aria-label="Remove guest"]');
    const free = slots.filter({ hasNotText: "Waitlist" }).first();
    const count = Number(
      (await free.locator("small").innerText()).split(" ")[0],
    );
    const time = (await free.innerText()).split("\n")[0];
    await free.click();
    await el("textarea").fill("No sesame");
    await click("dialog .solid");
    assert.match(await el("dialog h3").innerText(), /confirmed/);
    await click("dialog .solid");
    await click("header .outline");
    assert.equal(
      parseInt(
        await slots.filter({ hasText: time }).locator("small").innerText(),
      ),
      count - 1,
    );
    await p.keyboard.press("Escape");
    assert(!(await el("dialog").isVisible()));
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log("Passed at", width);
  }
} finally {
  await browser.close();
  await server.close();
}
