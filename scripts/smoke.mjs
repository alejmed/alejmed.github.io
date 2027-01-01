// Exercise the production build without a server or external network traffic.
import assert from 'node:assert/strict';
import { origin, serveBuild } from './serve-build.mjs';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];

async function openSite(width, height, options = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: 'dark',
    ...options,
  });
  await serveBuild(context, errors);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

try {
  const desktop = await openSite(1280, 800);
  const stats = await desktop.locator('.stats').boundingBox();
  assert.ok(stats.y + stats.height <= 800, 'Career highlights fit on the first screen');
  for (const theme of ['dark', 'light']) {
    assert.equal(
      await desktop.locator('html').evaluate((el) => el.classList.contains('dark')),
      theme === 'dark'
    );
    // Native downloads bypass Playwright request interception. Read the same URL
    // through the page to check the link and the actual built PDF in both themes.
    const pdf = await desktop.locator('nav a[download]').evaluate(async (link) => {
      const response = await fetch(link.href);
      return { url: response.url, signature: (await response.text()).slice(0, 5) };
    });
    assert.deepEqual(pdf, { url: origin + '/resume.pdf', signature: '%PDF-' });
    await desktop.locator('#themeToggle').click();
  }
  await desktop.locator('.hero a[href="#work"]').click();
  const card = desktop.locator('#earnin-card .art');
  await card.scrollIntoViewIfNeeded();
  await card.locator('img').evaluate((image) => image.decode());
  assert.doesNotMatch(await card.innerText(), /live\s*pay/i);
  await desktop.locator('.choices button').nth(1).click();
  const ledger = desktop.locator('#account-activity');
  const filter = ledger.getByLabel('Filter transactions');
  const sort = ledger.getByLabel('Sort transactions');
  const rows = ledger.locator('li[data-cents]');
  assert.equal(await rows.count(), 5);
  await ledger.getByRole('button', { name: 'View all' }).click();
  await ledger.getByRole('dialog').waitFor();
  assert.equal(await rows.count(), 16);
  await ledger
    .locator('li img')
    .evaluateAll((logos) => Promise.all(logos.map((img) => img.decode())));
  await filter.selectOption('out');
  await sort.selectOption('largest');
  assert.equal(await rows.first().getAttribute('data-cents'), '-167820');
  await filter.selectOption('pending');
  assert.equal(await rows.count(), 1);
  assert.equal(await ledger.locator('.balance strong').innerText(), '$2,483.16');
  assert.match(await rows.first().innerText(), /Target/);
  assert.doesNotMatch(await ledger.locator('.balance').innerText(), /ledger balance/i);
  await desktop.keyboard.press('Escape');
  await ledger.locator('dialog').waitFor({ state: 'hidden' });
  await ledger.locator('.expand').waitFor();
  assert.equal(await filter.inputValue(), 'pending');
  await filter.selectOption('all');
  await sort.selectOption('newest');
  await desktop.locator('.choices button').nth(1).focus();
  await desktop.keyboard.press('ArrowRight');
  await desktop.locator('#ai-workflow').waitFor();
  assert.equal(await desktop.locator('.work article:visible').count(), 1);
  assert.equal(await desktop.locator('#ai-workflow-title').innerText(), 'MobileAgenticWorkflow');
  const scenario = desktop.locator('#ai-workflow section:visible h4');
  assert.equal(await scenario.innerText(), 'Show a card refund');
  await desktop.locator('#ai-workflow').getByText('Test', { exact: true }).click();
  assert.equal(await scenario.innerText(), 'Check both platforms');
  await desktop.keyboard.press('ArrowRight');
  assert.equal(await scenario.innerText(), 'Share the change');

  await desktop.locator('summary').first().click();
  await desktop.locator('details[open] li').first().waitFor();
  assert.equal(
    await desktop.locator('.contact a').first().getAttribute('href'),
    'mailto:alejmedina@duck.com'
  );

  const phone = await openSite(390, 844, { reducedMotion: 'reduce', colorScheme: 'light' });
  await phone.locator('.menu').click();
  await phone.keyboard.press('Escape');
  assert.equal(await phone.locator('.menu').getAttribute('aria-expanded'), 'false');
  await phone.locator('.menu').click();
  await phone.locator('#links a[href="/#skills"]').click();
  await phone.locator('#links').waitFor({ state: 'hidden' });
  assert.equal(
    await phone.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    'auto'
  );
  const descriptions = new Set();
  for (const path of [
    '',
    'experience',
    'projects',
    'skills',
    'education',
    'resume',
    'contact',
    'built-with',
  ]) {
    await phone.goto(origin + '/' + (path ? path + '/' : ''));
    await phone.evaluate(() => document.fonts.ready);
    assert.equal(await phone.locator('main h1').count(), 1, path);
    const description = await phone.locator('meta[name="description"]').getAttribute('content');
    assert.ok(!descriptions.has(description), path + ' needs its own description');
    descriptions.add(description);
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
    assert.equal(await phone.locator('a[download]').first().getAttribute('href'), '/resume.pdf');
  }

  await phone.goto(origin + '/resume/');
  const editions = await phone.locator('.download').evaluateAll((links) =>
    Promise.all(
      links.map(async (link) => {
        const response = await fetch(link.href);
        return [new URL(link.href).pathname, (await response.text()).slice(0, 5)];
      })
    )
  );
  assert.deepEqual(editions, [
    ['/resume.pdf', '%PDF-'],
    ['/resume-portfolio.pdf', '%PDF-'],
  ]);
  assert.match(await phone.locator('.resume').innerText(), /MobileAgenticWorkflow/);

  const basic = await openSite(320, 660, { javaScriptEnabled: false });
  assert.equal(await basic.locator('.work article:visible').count(), 3);
  assert.ok(await basic.locator('.studio img').isVisible());
  const workflow = basic.locator('#ai-workflow .harness');
  for (const step of ['Build', 'Test', 'Review']) {
    await workflow.getByText(step, { exact: true }).click();
    const text = workflow.locator('label, section:visible :is(p, dt, dd)');
    assert.ok(
      await text.evaluateAll((nodes) =>
        nodes.every(
          (node) =>
            parseFloat(getComputedStyle(node).fontSize) >= 16 &&
            node.scrollWidth <= node.clientWidth
        )
      ),
      step + ' should stay readable at 320px'
    );
  }
  assert.deepEqual(errors, []);
  console.log('Passed desktop, phone and JavaScript-disabled portfolio checks.');
} finally {
  await browser.close();
}
