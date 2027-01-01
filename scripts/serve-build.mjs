// Intercept requests for the static build in Chromium. No server or network needed.
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve('dist');
export const origin = 'https://portfolio.test';

export async function serveBuild(context, errors) {
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    let path = resolve(root, '.' + url.pathname);
    if (existsSync(path) && statSync(path).isDirectory()) path = resolve(path, 'index.html');
    if (!existsSync(path)) {
      if (url.pathname !== '/favicon.ico') errors.push(url.pathname);
      return route.fulfill({ status: 404 });
    }
    return route.fulfill({ path });
  });
}
