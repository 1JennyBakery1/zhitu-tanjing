import { browse } from './browser.mjs';
import { scenes } from '../src/catalog.js';
const { b, p } = await browse();
try {
  await p.screenshot({ path: 'checks/home.png' });
  console.log(
    await p
      .locator('body')
      .innerText()
      .then((s) => s.slice(0, 550)),
  );
  await p.locator('[data-theme-choice=dark]').click();
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'checks/night.png' });
  await p.locator('[data-theme-choice=light]').click();
  await p.click('[data-open=earth]');
  for (let d of scenes) {
    await p.locator(`[data-id="${d.id}"]`).click();
    await p.waitForTimeout(275);
    await p.locator('.stage').screenshot({ path: `checks/${d.id}.png` });
    console.log(d.id);
  }
} finally {
  await b.close();
}
