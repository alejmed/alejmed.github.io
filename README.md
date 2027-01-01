# alejmed.github.io

Personal portfolio site for Alejandro Blanco, built with [Astro](https://astro.build) as a static site.

## Pages

Home, Projects, Experience, Skills, Resume, Contact, and Built With. Page content lives in `src/data/` (`projects.ts`, `experience.ts`, `skills.ts`).

## Develop

```sh
npm install
npm run dev      # local dev server
npm run build    # static build to dist/
npm run check    # astro type check
npm run format   # prettier
CHROME_PATH=/path/to/chromium npm test  # build and check desktop and mobile flows
```

## Résumés

The main Resume link downloads the recruiter edition. The résumé page also offers the portfolio edition. Both PDFs use the same content as `src/pages/resume.astro` and its print rules in `src/styles/resume.css`.

Run `CHROME_PATH=/path/to/chromium npm run resumes` after changing the résumé. It builds the site, prints both US Letter editions locally, and checks that each fits one page before writing `resume.pdf` and `resume-portfolio.pdf` to `public/` and `dist/`. Commit the two files in `public/` with the source changes. Ordinary builds use the checked-in PDFs.

## Artwork and tests

The homepage grows a WebGL 2 tree with a still image fallback. `src/components/tree-model.ts` builds its shape and `src/components/tree.ts` draws it. It holds still for visitors who prefer reduced motion. Keep the page scrolling plainly: an earlier version stacked the projects as you scrolled, which covered text and felt rough. The [EarnIn Card image](https://www.earnin.com/_next/static/media/earnin-card.075dcd28.png) comes from [EarnIn’s product page](https://www.earnin.com/get-live-pay-on-earnin-card). The Account Activity transactions and the interactive MobileAgenticWorkflow example are illustrative. They use no customer data or internal templates. The merchant and bank logos in the sample history are local SVGs from [Simple Icons](https://simpleicons.org/). The tool logos in `public/skills/` come from [Devicon](https://devicon.dev/), [Simple Icons](https://simpleicons.org/), [Lobe Icons](https://lobehub.com/icons) and the Optimizely and Amplitude websites. MVVM, Dagger, MockK, Espresso, device automation and local CI have no usable logo, so they use plain line icons. The smoke test uses Playwright route interception to serve built files in memory. It makes no external requests.

## Deploy

GitHub Actions workflows were removed (no paid Actions minutes), so the site is not auto-deployed. GitHub Pages serves the `gh-pages` branch. To publish, run `npm test`, then commit the contents of `dist/` to `gh-pages` and keep its `.nojekyll` file.
