# alejmed.github.io

Personal portfolio site for Alejandro Blanco, built with [Astro](https://astro.build) as a static site.

## Pages

Home, Projects, Experience, Skills, Education, Resume, Contact, and Built With. Page content lives in `src/data/` (`projects.ts`, `experience.ts`, `skills.ts`).

## Develop

```sh
npm install
npm run dev      # local dev server
npm run build    # static build to dist/
npm run check    # astro type check
npm run format   # prettier
CHROME_PATH=/path/to/chromium npm test  # build and check desktop and mobile flows
```

All résumé downloads use the checked-in `public/resume.pdf`. The optional `scripts/generate-pdf.mjs` produces separate themed copies in `dist/`.

The homepage uses a WebGL 2 sculpture with a still image fallback. The [EarnIn Card image](https://www.earnin.com/_next/static/media/earnin-card.075dcd28.png) comes from [EarnIn’s product page](https://www.earnin.com/get-live-pay-on-earnin-card). The Account Activity transactions and the interactive MobileAgenticWorkflow example are illustrative. They use no customer data or internal templates. The merchant and bank logos in the sample history are local SVGs from [Simple Icons](https://simpleicons.org/). The smoke test uses Playwright route interception to serve built files in memory. It makes no external requests.

## Deploy

GitHub Actions workflows were removed (no paid Actions minutes), so the site is not auto-deployed. Build locally and publish `dist/` by hand when needed.
