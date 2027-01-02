// Exercise the production build without a server or external network traffic.
import assert from 'node:assert/strict';
import { origin, serveBuild } from './serve-build.mjs';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];

async function openSite(width, height, options = {}, path = '/') {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: 'dark',
    ...options,
  });
  await serveBuild(context, errors);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(origin + path);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function checkHome() {
  const desktop = await openSite(1280, 800);
  const stats = await desktop.locator('.stats').boundingBox();
  assert.ok(stats.y + stats.height <= 800, 'Career highlights fit on the first screen');
  for (const theme of ['dark', 'light']) {
    assert.equal(
      await desktop.locator('html').evaluate((el) => el.classList.contains('dark')),
      theme === 'dark'
    );
    const themeColors = await desktop
      .locator('meta[name="theme-color"]')
      .evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content')));
    assert.ok(themeColors.length > 0);
    assert.ok(themeColors.every((c) => c === (theme === 'dark' ? '#1b2017' : '#f6f1e5')));
    // Native downloads bypass Playwright request interception. Read the same URL
    // through the page to check the link and the actual built PDF in both themes.
    const pdf = await desktop.locator('nav a[download]').evaluate(async (link) => {
      const response = await fetch(link.href);
      return { url: response.url, signature: (await response.text()).slice(0, 5) };
    });
    assert.deepEqual(pdf, { url: origin + '/resume.pdf', signature: '%PDF-' });
    await desktop.locator('#themeToggle').click();
  }
  const person = JSON.parse(
    await desktop.locator('script[type="application/ld+json"]').textContent()
  );
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, 'Alejandro Blanco');
  assert.ok(person.sameAs.includes('https://github.com/alejmed'));
  assert.ok(person.sameAs.includes('https://www.linkedin.com/in/alejandro-blanco-b2b2b3210/'));
  assert.equal(
    await desktop.getByRole('link', { name: 'LinkedIn profile' }).getAttribute('href'),
    'https://www.linkedin.com/in/alejandro-blanco-b2b2b3210/'
  );
  assert.equal(
    await desktop.getByRole('link', { name: 'Get in touch' }).getAttribute('href'),
    'mailto:alejbmed@gmail.com'
  );
  await desktop.locator('.hero a[href="#work"]').click();
  const card = desktop.locator('#earnin-card .art');
  await card.scrollIntoViewIfNeeded();
  await card.locator('img').evaluate((image) => image.decode());
  assert.doesNotMatch(await card.innerText(), /live\s*pay/i);

  assert.equal(await desktop.locator('.work article:visible').count(), 3);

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
  assert.equal(await desktop.locator('#ai-workflow-title').innerText(), 'MobileAgenticWorkflow');
  const scenario = desktop.locator('#ai-workflow section:visible h4');
  assert.equal(await scenario.innerText(), 'One ride, two charges?');
  await desktop.locator('#ai-workflow').getByText('Test', { exact: true }).click();
  assert.equal(await scenario.innerText(), 'Two rides, same fare');
  await desktop.keyboard.press('ArrowRight');
  assert.equal(await scenario.innerText(), 'A question for review');

  // Every skill has a picture that loads, next to its name.
  const tools = desktop.locator('#skills .tools li');
  assert.ok((await tools.count()) > 20);
  // They load as they come near the screen, so scroll past them all first.
  for (const group of await desktop.locator('#skills .tools').all())
    await group.scrollIntoViewIfNeeded();
  await desktop.waitForFunction(() =>
    [...document.querySelectorAll('#skills .tools img')].every((img) => img.naturalWidth > 0)
  );
  assert.ok((await tools.allInnerTexts()).every((name) => name.trim()));

  // The label says what a click does, and changes once the job is open.
  const job = desktop.locator('#experience details').first();
  await job.getByText('Show details').click();
  await job.locator('li').first().waitFor();
  await job.getByText('Hide details').click();
  await job.locator('li').first().waitFor({ state: 'hidden' });
  assert.equal(await desktop.locator('#experience .edu a, a.edu').count(), 0);
  assert.equal(
    await desktop.locator('.contact a').first().getAttribute('href'),
    'mailto:alejbmed@gmail.com'
  );
}

// The example moves on with its Next button, a click on a step or the arrow keys.
async function checkWorkflow() {
  const page = await openSite(1280, 800, {}, '/projects/#ai-workflow');
  const workflow = page.locator('.harness');
  const next = workflow.locator('button');
  const shows = async (task, label) => {
    await workflow.locator('section:visible').getByText(task, { exact: true }).waitFor();
    assert.equal((await next.innerText()).trim(), label);
  };
  await shows('One ride, two charges?', 'Next: Test');
  const amounts = workflow.locator('.fare:visible b');
  assert.deepEqual(await amounts.allTextContents(), ['−$21.80', '−$25.80']);
  await workflow.locator('.compare').getByText('After', { exact: true }).click();
  assert.deepEqual(await amounts.allTextContents(), ['−$25.80']);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await amounts.count(), 2);
  await page.keyboard.press('ArrowRight');
  await shows('One ride, two charges?', 'Next: Test');
  await next.click();
  await shows('Two rides, same fare', 'Next: Review');
  assert.deepEqual(
    (await workflow.locator('tbody td').allInnerTexts()).map((text) => text.trim()),
    ['2 rides', '1 ride', '1 ride', '2 rides']
  );
  await next.click();
  await shows('A question for review', 'Start again');
  await next.click();
  await shows('One ride, two charges?', 'Next: Test');
  assert.equal(await amounts.count(), 2, 'Restart restores the duplicate');
  await workflow.getByText('Review', { exact: true }).click();
  await shows('A question for review', 'Start again');
  await page.keyboard.press('ArrowLeft');
  await shows('Two rides, same fare', 'Next: Review');
}

async function checkProjectTabs() {
  const page = await openSite(1280, 800, {}, '/projects/');
  const tabs = page.locator('.choices button');
  assert.equal(await page.locator('.work article:visible').count(), 1);
  await tabs.nth(1).focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('#ai-workflow').waitFor();
  assert.equal(await page.locator('.work article:visible').count(), 1);
}

async function checkSectionLinks() {
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
  ]) {
    for (const id of ['work', 'experience', 'skills']) {
      const page = await openSite(width, height, {}, '/#' + id);
      await page.waitForFunction((id) => {
        const top = document.getElementById(id).getBoundingClientRect().top;
        return Math.abs(top - document.querySelector('nav').offsetHeight) < 3;
      }, id);
      await page.context().close();
    }
  }
}

// The tree sways in the breeze, holds still with reduced motion and still turns when asked.
async function checkTree() {
  const open = async (options) => {
    const page = await openSite(1280, 800, options, '/contact/');
    await page.addInitScript(() => {
      window.draws = 0;
      const draw = WebGL2RenderingContext.prototype.drawArraysInstanced;
      WebGL2RenderingContext.prototype.drawArraysInstanced = function (...args) {
        window.draws++;
        draw.apply(this, args);
      };
    });
    await page.goto(origin + '/');
    await page.waitForFunction(() => window.draws > 0);
    return page;
  };
  const moving = await open({});
  await moving.waitForFunction(() => window.draws > 30);
  const still = await open({ reducedMotion: 'reduce' });
  const count = async () => {
    await still.waitForTimeout(300);
    return still.evaluate(() => window.draws);
  };
  const settled = await count();
  assert.equal(await count(), settled, 'The tree holds still with reduced motion');
  await still.locator('.studio button').click();
  assert.ok((await count()) > settled, 'The tree turns when the button is pressed');
}

// Nothing on the homepage may drift, fade or cover something else because of scrolling.
async function checkPlainScroll() {
  for (const [width, height] of [
    [1280, 800],
    [2048, 1198],
    [390, 844],
  ]) {
    const page = await openSite(width, height);
    await page.waitForTimeout(1000); // The intro plays once on load.
    const read = (y) =>
      page.evaluate(async (y) => {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const parts =
          '#work h2, article, article :is(h3, p, dl, img, li), .intro, .object, .stats > div, details, .edu, .skill, #contact :is(h2, p, .actions)';
        return [...document.querySelectorAll(parts)].map((el) => {
          const style = getComputedStyle(el);
          const top = Math.round(el.getBoundingClientRect().top + scrollY);
          return [el.tagName + '.' + el.className, top, style.opacity, style.transform].join(' ');
        });
      }, y);
    const start = await read(0);
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= end; y += height / 3) assert.deepEqual(await read(y), start);
    const cards = await page.locator('#work article').evaluateAll((all) =>
      all.map((card) => {
        const box = card.getBoundingClientRect();
        return [box.top, box.bottom];
      })
    );
    assert.ok(cards[0][1] < cards[1][0] && cards[1][1] < cards[2][0], 'Projects never overlap');
  }
}

async function checkPhone() {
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
  for (const path of ['', 'experience', 'projects', 'skills', 'resume', 'contact', 'built-with']) {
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
  const artwork = await phone.locator('.artwork').evaluate((img) => ({
    src: img.getAttribute('src'),
    width: img.getAttribute('width'),
    height: img.getAttribute('height'),
  }));
  assert.deepEqual(artwork, { src: '/tree-resume.webp', width: '320', height: '320' });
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
  assert.equal(
    await phone.locator('.resume a[href*="linkedin.com"]').getAttribute('href'),
    'https://www.linkedin.com/in/alejandro-blanco-b2b2b3210/'
  );

  await phone.goto(origin + '/404.html');
  assert.equal(await phone.locator('meta[name="robots"]').getAttribute('content'), 'noindex');
  assert.equal(await phone.locator('meta[name="description"]').count(), 1);
  assert.equal(await phone.locator('link[rel="canonical"]').count(), 0);
  assert.match(await phone.locator('main h1').innerText(), /Page not found/);
  assert.equal(await phone.getByRole('link', { name: 'Back to home' }).getAttribute('href'), '/');
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  const crawl = await phone.evaluate(async () => {
    const [robots, sitemap] = await Promise.all([
      fetch('/robots.txt').then((r) => r.text()),
      fetch('/sitemap.xml').then((r) => r.text()),
    ]);
    return { robots, sitemap };
  });
  assert.match(crawl.robots, /Sitemap:\s+https:\/\/alejmed\.github\.io\/sitemap\.xml/);
  assert.match(crawl.sitemap, /<loc>https:\/\/alejmed\.github\.io\/<\/loc>/);
}

async function checkWithoutJavaScript() {
  const basic = await openSite(320, 660, { javaScriptEnabled: false });
  assert.equal(await basic.locator('.work article:visible').count(), 3);
  assert.ok(await basic.locator('.studio img').isVisible());
  const workflow = basic.locator('#ai-workflow .harness');
  for (const step of ['Build', 'Test', 'Review']) {
    await workflow.getByText(step, { exact: true }).click();
    if (step === 'Build') {
      await workflow.locator('.compare').getByText('After', { exact: true }).click();
      assert.equal(await workflow.locator('.fare:visible').count(), 1);
    }
    const text = workflow.locator(
      'label:visible, section:visible :is(p, th, td, small, b, strong)'
    );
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
}

try {
  await Promise.all([
    checkHome(),
    checkProjectTabs(),
    checkWorkflow(),
    checkSectionLinks(),
    checkTree(),
    checkPlainScroll(),
    checkPhone(),
    checkWithoutJavaScript(),
  ]);
  assert.deepEqual(errors, []);
  console.log(
    'Passed desktop, tree, workflow, scroll, section link, phone and JavaScript-disabled checks.'
  );
} finally {
  await browser.close();
}
