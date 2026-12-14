import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { initial, planner } from "./src/lib/planner.js";
const url = process.env.TEST_URL || "http://localhost:5197";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/google-chrome",
  chromiumSandbox: true,
});
try {
  const p = await browser.newPage({ viewport: { width: 375, height: 812 } });
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  await p.goto(url, { waitUntil: "networkidle" });
  p.on("console", (m) => console.log(m.text().slice(0, 100)));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const saved = () => p.getByText("Сохранено", { exact: true }).waitFor();
  await click("Магнит");
  for (let i = 0; i < 10; i++) await click("Дальше");
  await click("Собрать меню");
  await saved();
  await p.reload({ waitUntil: "networkidle" });
  await p.getByText("Меню на неделю").waitFor();
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await click("Список покупок");
  await p.locator("input[type=checkbox]").first().check();
  await saved();
  await p.reload({ waitUntil: "networkidle" });
  await click("Список покупок");
  assert.ok(await p.locator("input[type=checkbox]").first().isChecked());
  const q = await browser.newPage();
  q.setDefaultTimeout(4000);
  await q.goto(url);
  await q.getByText("Где ты покупаешь продукты?").waitFor();
  const state = {
    ...initial,
    page: 11,
    shop: 0,
    plan: planner(initial).build(),
    fav: [0],
  };
  await q.evaluate((s) => (localStorage.easy2 = JSON.stringify(s)), state);
  await q.reload();
  await q.getByText("Перенести меню").click();
  await q.getByText("Сохранено", { exact: true }).waitFor();
  await q.reload();
  await q.getByText("Меню на неделю").waitFor();
  assert.ok(await q.evaluate(() => !!localStorage.easy2));
  const stale = await q.evaluate(
    async (state) =>
      (
        await fetch("/api/plan", {
          method: "PUT",
          body: JSON.stringify({
            revision: 0,
            payload: { current: state, previous: null },
          }),
        })
      ).status,
    state,
  );
  assert.equal(stale, 409);
  console.log(
    "OK: stale write rejected, mobile, persistence, isolation, desktop import",
  );
} finally {
  await browser.close();
}
