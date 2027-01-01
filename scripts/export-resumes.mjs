import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { origin, serveBuild } from './serve-build.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const context = await browser.newContext({
    colorScheme: 'light',
    viewport: { width: 816, height: 1056 },
  });
  const errors = [];
  await serveBuild(context, errors);
  const page = await context.newPage();
  await page.emulateMedia({ media: 'print' });
  await page.goto(origin + '/resume/');
  await page.locator('.artwork').evaluate((img) => img.decode());
  if (errors.length) throw new Error('Missing assets: ' + errors.join(', '));

  const files = [];
  for (const edition of ['recruiter', 'portfolio']) {
    await page.evaluate(async (name) => {
      document.documentElement.dataset.edition = name;
      await document.fonts.ready;
    }, edition);
    const pdf = await page.pdf({ format: 'Letter', printBackground: true, tagged: true });
    if (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length !== 1) {
      throw new Error(edition + ' résumé must fit on one page');
    }
    files.push([edition === 'recruiter' ? 'resume.pdf' : 'resume-portfolio.pdf', pdf]);
  }
  for (const [file, pdf] of files) {
    for (const dir of ['public', 'dist']) writeFileSync(dir + '/' + file, pdf);
    console.log('Exported ' + file);
  }
} finally {
  await browser.close();
}
