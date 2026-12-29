import { chromium } from 'playwright-core';
import { existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export async function browse(entry = 'index.html') {
  mkdirSync('checks', { recursive: true });
  const executablePath = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((x) => x && existsSync(x));
  const b = await chromium.launch({
    headless: true,
    executablePath,
    args: ['--enable-unsafe-swiftshader'],
  });
  const context = await b.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    offline: true,
    acceptDownloads: true,
  });
  const p = await context.newPage();
  p.setDefaultTimeout(6000);
  let errors = [];
  p.on('pageerror', (e) => {
    console.log('ERROR', e.message);
    errors.push(e.message);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 650));
      errors.push(m.text().slice(0, 400));
    }
  });
  await p.goto(pathToFileURL(entry).href, { timeout: 60000 });
  await p.waitForTimeout(450);
  return { b, p, errors };
}
